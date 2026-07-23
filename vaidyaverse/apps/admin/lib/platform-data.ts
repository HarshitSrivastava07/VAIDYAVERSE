import { createHash, randomUUID } from 'crypto';
import { mkdir, readFile, rename, writeFile } from 'fs/promises';
import path from 'path';
import { getAdminAuth, getAdminDb } from './firebase-admin';
import { WORKSPACE_DEFINITIONS } from './workspace-config';

export type PlatformRecord = Record<string, unknown> & { id: string };

interface LocalStore {
  collections: Record<string, PlatformRecord[]>;
}

interface AdminActor {
  uid: string;
  sessionId: string;
  email: string;
}

const localStorePath = path.join(process.cwd(), '.data', 'local-store.json');
let localMutationQueue: Promise<unknown> = Promise.resolve();

export function usesLocalDataStore() {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.ENABLE_LOCAL_ADMIN_AUTH === 'true'
  );
}

async function readLocalStore(): Promise<LocalStore> {
  try {
    return JSON.parse(await readFile(localStorePath, 'utf8')) as LocalStore;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return { collections: {} };
    }
    throw error;
  }
}

async function writeLocalStore(store: LocalStore) {
  await mkdir(path.dirname(localStorePath), { recursive: true });
  const temporaryPath = `${localStorePath}.${process.pid}.tmp`;
  await writeFile(temporaryPath, `${JSON.stringify(store, null, 2)}\n`, 'utf8');
  await rename(temporaryPath, localStorePath);
}

function mutateLocalStore<T>(mutator: (store: LocalStore) => T | Promise<T>) {
  const operation = localMutationQueue.then(async () => {
    const store = await readLocalStore();
    const result = await mutator(store);
    await writeLocalStore(store);
    return result;
  });
  localMutationQueue = operation.catch(() => undefined);
  return operation;
}

function normalizeValue(value: unknown): unknown {
  if (value && typeof value === 'object') {
    if ('toDate' in value && typeof value.toDate === 'function') {
      return value.toDate().toISOString();
    }
    if (Array.isArray(value)) {
      return value.map(normalizeValue);
    }
    return Object.fromEntries(
      Object.entries(value).map(([key, nested]) => [key, normalizeValue(nested)]),
    );
  }
  return value;
}

async function listCollection(collection: string): Promise<PlatformRecord[]> {
  if (usesLocalDataStore()) {
    const store = await readLocalStore();
    return [...(store.collections[collection] ?? [])];
  }

  const snapshot = await getAdminDb().collection(collection).limit(100).get();
  return snapshot.docs.map((document) => ({
    id: document.id,
    ...(normalizeValue(document.data()) as Record<string, unknown>),
  }));
}

async function getRecord(collection: string, id: string) {
  if (usesLocalDataStore()) {
    const store = await readLocalStore();
    return (store.collections[collection] ?? []).find((record) => record.id === id) ?? null;
  }

  const snapshot = await getAdminDb().collection(collection).doc(id).get();
  return snapshot.exists
    ? ({ id: snapshot.id, ...(normalizeValue(snapshot.data()) as Record<string, unknown>) } as PlatformRecord)
    : null;
}

async function setRecord(collection: string, record: PlatformRecord) {
  if (usesLocalDataStore()) {
    return mutateLocalStore((store) => {
      const records = store.collections[collection] ?? [];
      const index = records.findIndex((candidate) => candidate.id === record.id);
      if (index === -1) records.push(record);
      else records[index] = record;
      store.collections[collection] = records;
      return record;
    });
  }

  const { id, ...data } = record;
  await getAdminDb().collection(collection).doc(id).set(data, { merge: true });
  return record;
}

async function updateRecord(collection: string, id: string, changes: Record<string, unknown>) {
  const existing = await getRecord(collection, id);
  if (!existing) throw new Error('Record not found.');
  return setRecord(collection, { ...existing, ...changes, id });
}

function recordStatus(record: PlatformRecord) {
  if (typeof record.status === 'string') return record.status;
  if (typeof record.verificationStatus === 'string') return record.verificationStatus;
  if (record.isBanned === true) return 'banned';
  if (record.isSuspended === true) return 'suspended';
  if (record.isHidden === true) return 'hidden';
  if (record.isVerified === true || record.isApproved === true) return 'approved';
  return 'active';
}

function calculateMetrics(records: PlatformRecord[]) {
  const pending = records.filter((record) =>
    ['pending', 'requested', 'in_review', 'review'].includes(recordStatus(record)),
  ).length;
  const attention = records.filter(
    (record) => record.isPriority === true || record.isHidden === true || recordStatus(record) === 'rejected',
  ).length;
  return [
    { label: 'Total', value: records.length },
    { label: 'Pending', value: pending },
    { label: 'Needs attention', value: attention },
  ];
}

export async function getWorkspace(section: string) {
  const definition = WORKSPACE_DEFINITIONS[section];
  if (!definition) throw new Error('Unknown admin section.');

  if (section === 'emergency-lock') {
    const config =
      (await getRecord('appConfig', 'global')) ??
      ({
        id: 'global',
        emergencyLockMode: false,
        newPostsAllowed: true,
        newMessagesAllowed: true,
        boostActivationAllowed: true,
        paymentsAllowed: true,
      } as PlatformRecord);
    return { records: [config], metrics: calculateMetrics([config]) };
  }

  const records = await listCollection(definition.collection!);
  records.sort((left, right) => {
    const leftTime = String(left.createdAt ?? left.submittedAt ?? left.timestamp ?? '');
    const rightTime = String(right.createdAt ?? right.submittedAt ?? right.timestamp ?? '');
    return rightTime.localeCompare(leftTime);
  });
  return { records, metrics: calculateMetrics(records) };
}

async function addAuditLog(
  actor: AdminActor,
  action: string,
  targetType: string,
  targetId: string,
  reason: string | null,
) {
  const auditRecord: PlatformRecord = {
    id: randomUUID(),
    adminId: actor.uid,
    adminEmail: actor.email,
    sessionId: actor.sessionId,
    action,
    targetType,
    targetId,
    reason,
    timestamp: new Date().toISOString(),
  };
  await setRecord('auditLogs', auditRecord);
}

function requireReason(reason: string | null) {
  if (!reason?.trim()) throw new Error('A reason is required for this action.');
  return reason.trim();
}

export async function applyWorkspaceAction(
  section: string,
  recordId: string,
  action: string,
  reason: string | null,
  actor: AdminActor,
) {
  const definition = WORKSPACE_DEFINITIONS[section];
  if (!definition || !definition.actions.some((candidate) => candidate.id === action)) {
    throw new Error('This action is not allowed for the selected section.');
  }
  const actionDefinition = definition.actions.find((candidate) => candidate.id === action)!;
  const actionReason = actionDefinition.requiresReason ? requireReason(reason) : reason?.trim() || null;
  const now = new Date().toISOString();

  if (section === 'emergency-lock') {
    const active = action === 'activate';
    const config =
      (await getRecord('appConfig', 'global')) ?? ({ id: 'global' } as PlatformRecord);
    await setRecord('appConfig', {
      ...config,
      id: 'global',
      emergencyLockMode: active,
      emergencyLockReason: active ? actionReason : null,
      emergencyLockActivatedAt: active ? now : null,
      emergencyLockActivatedBy: active ? actor.uid : null,
      newPostsAllowed: !active,
      newMessagesAllowed: !active,
      boostActivationAllowed: !active,
      paymentsAllowed: !active,
      updatedAt: now,
    });
    await addAuditLog(actor, `emergency_lock_${action}`, 'system', 'global', actionReason);
    return;
  }

  const collection = definition.collection!;
  const changes: Record<string, unknown> = { updatedAt: now };

  if (section.startsWith('verifications/')) {
    Object.assign(changes, {
      verificationStatus: action === 'approve' ? 'approved' : 'rejected',
      isVerified: action === 'approve',
      verifiedBadge: section.endsWith('doctors') && action === 'approve',
      reviewedAt: now,
      reviewedBy: actor.uid,
      rejectionReason: action === 'reject' ? actionReason : null,
    });
  } else if (section === 'posts') {
    if (action === 'delete') Object.assign(changes, { deletedAt: now, isHidden: true });
    else Object.assign(changes, { isHidden: action === 'hide', hiddenReason: actionReason });
  } else if (section === 'reports') {
    if (action === 'hide_target' || action === 'restore_target') {
      const report = await getRecord('reports', recordId);
      if (!report) throw new Error('Report not found.');
      const targetCollection = report.targetType === 'post' ? 'posts' : `${String(report.targetType)}s`;
      const target = await getRecord(targetCollection, String(report.targetId));
      if (target) {
        await updateRecord(targetCollection, target.id, {
          isHidden: action === 'hide_target',
          hiddenReason: action === 'hide_target' ? actionReason : null,
          updatedAt: now,
        });
      }
    }
    Object.assign(changes, {
      status: action === 'dismiss' ? 'dismissed' : 'resolved',
      adminAction: action,
      adminNote: actionReason,
      resolvedBy: actor.uid,
      resolvedAt: now,
    });
  } else if (section === 'messages') {
    Object.assign(changes, {
      isReviewedByAdmin: true,
      adminReviewReason: actionReason,
      reviewedAt: now,
      isBlocked: action === 'block',
    });
  } else if (section === 'quiz') {
    Object.assign(changes, {
      isApproved: action === 'approve',
      status: action === 'approve' ? 'approved' : 'rejected',
      approvedBy: action === 'approve' ? actor.uid : null,
      approvedAt: action === 'approve' ? now : null,
      rejectionReason: action === 'reject' ? actionReason : null,
    });
  } else if (section === 'boosts') {
    Object.assign(changes, {
      status: action === 'approve' ? 'approved' : 'rejected',
      approvedBy: action === 'approve' ? actor.uid : null,
      approvedAt: action === 'approve' ? now : null,
      rejectedAt: action === 'reject' ? now : null,
      rejectionReason: action === 'reject' ? actionReason : null,
    });
  } else if (section === 'users') {
    Object.assign(changes, {
      isSuspended: action === 'suspend',
      isBanned: action === 'ban',
      isBlocked: action === 'suspend' || action === 'ban',
      moderationReason: actionReason,
    });
    if (action === 'warn') {
      changes.warningCount = Number((await getRecord(collection, recordId))?.warningCount ?? 0) + 1;
    }
    if (action === 'restore') Object.assign(changes, { isSuspended: false, isBanned: false, isBlocked: false });
  } else if (section === 'deletions') {
    Object.assign(changes, {
      status: action === 'complete' ? 'completed' : action === 'approve' ? 'approved' : 'rejected',
      reviewedBy: actor.uid,
      reviewedAt: now,
      completedAt: action === 'complete' ? now : null,
      adminNote: actionReason,
    });
  }

  await updateRecord(collection, recordId, changes);
  await addAuditLog(actor, `${section.split('/').join('_')}_${action}`, section, recordId, actionReason);
}

export async function getDashboardData() {
  const [students, doctors, posts, reports, boosts, users, auditLogs, appConfig] = await Promise.all([
    listCollection('studentProfiles'),
    listCollection('doctorProfiles'),
    listCollection('posts'),
    listCollection('reports'),
    listCollection('boosts'),
    listCollection('users'),
    listCollection('auditLogs'),
    getRecord('appConfig', 'global'),
  ]);

  return {
    counts: {
      pendingStudents: students.filter((record) => recordStatus(record) === 'pending').length,
      pendingDoctors: doctors.filter((record) => recordStatus(record) === 'pending').length,
      posts: posts.filter((record) => record.deletedAt == null).length,
      activeReports: reports.filter((record) => ['pending', 'reviewed'].includes(recordStatus(record))).length,
      pendingBoosts: boosts.filter((record) => recordStatus(record) === 'requested').length,
      users: users.filter((record) => record.isDeleted !== true).length,
    },
    emergencyLockActive: appConfig?.emergencyLockMode === true,
    recentActivity: auditLogs
      .sort((left, right) => String(right.timestamp ?? '').localeCompare(String(left.timestamp ?? '')))
      .slice(0, 10),
  };
}

export async function createReport(input: {
  reportedByUserId: string;
  targetType: 'post' | 'comment' | 'message' | 'profile';
  targetId: string;
  targetOwnerId?: string | null;
  reason: string;
  description?: string | null;
}) {
  const id = createHash('sha256')
    .update(`${input.reportedByUserId}:${input.targetType}:${input.targetId}`)
    .digest('hex');
  if (await getRecord('reports', id)) throw new Error('You already reported this item.');

  const report: PlatformRecord = {
    id,
    ...input,
    targetOwnerId: input.targetOwnerId ?? null,
    description: input.description?.trim() || null,
    isPriority: ['patient_identity', 'prescription_misuse'].includes(input.reason),
    status: 'pending',
    adminNote: null,
    adminAction: null,
    createdAt: new Date().toISOString(),
  };
  await setRecord('reports', report);

  const reports = await listCollection('reports');
  const targetReportCount = reports.filter(
    (candidate) => candidate.targetType === input.targetType && candidate.targetId === input.targetId,
  ).length;
  if (input.targetType === 'post') {
    const post = await getRecord('posts', input.targetId);
    if (post) {
      await updateRecord('posts', input.targetId, {
        reportCount: targetReportCount,
        isHidden: targetReportCount >= 5 || post.isHidden === true,
        hiddenReason: targetReportCount >= 5 ? 'Automatically hidden after five reports.' : post.hiddenReason ?? null,
      });
    }
  }
  return report;
}

export async function verifyMobileUser(authorization: string | null, localUserId: string | null) {
  if (usesLocalDataStore()) return localUserId?.trim() || 'local-mobile-user';
  if (!authorization?.startsWith('Bearer ')) throw new Error('Authentication required.');
  const token = await getAdminAuth().verifyIdToken(authorization.substring(7));
  return token.uid;
}

export async function listVisiblePosts() {
  const posts = await listCollection('posts');
  return posts
    .filter((post) => post.isHidden !== true && post.deletedAt == null)
    .sort((left, right) => String(right.createdAt ?? '').localeCompare(String(left.createdAt ?? '')));
}

export async function getVisiblePost(postId: string) {
  const post = await getRecord('posts', postId);
  if (!post || post.isHidden === true || post.deletedAt != null) return null;
  return post;
}
