"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.deletePost = exports.togglePostSave = exports.togglePostLike = exports.getPostMediaUrls = exports.getExploreFeed = exports.getHomeFeed = exports.createPost = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
const storage = admin.storage();
// ============================================================
// CREATE POST
// ============================================================
const CreatePostSchema = zod_1.z.object({
    caseTitle: zod_1.z.string().min(5).max(200),
    category: utils_1.PostCategorySchema,
    language: utils_1.LanguageSchema,
    symptoms: zod_1.z.string().min(10).max(2000),
    possibleCause: zod_1.z.string().min(10).max(1000),
    ayurvedicExplanation: zod_1.z.string().min(20).max(5000),
    doshaInvolvement: zod_1.z.string().min(5).max(500),
    treatmentPrinciple: zod_1.z.string().min(10).max(2000),
    medicineCategory: zod_1.z.string().min(5).max(500),
    dietLifestyle: zod_1.z.string().min(10).max(2000),
    tags: zod_1.z.array(zod_1.z.string().min(1).max(50)).min(1).max(15),
    mediaPaths: zod_1.z.array(zod_1.z.string()).min(1).max(5),
    mediaTypes: zod_1.z.array(zod_1.z.enum(['photo', 'video'])).min(1).max(5),
    videoDurationSeconds: zod_1.z.number().nullable().optional(),
    // All consent flags must be true
    consentChecked: zod_1.z.literal(true),
    privacyChecked: zod_1.z.literal(true),
    patientConsentChecked: zod_1.z.literal(true),
    noPatientInfoChecked: zod_1.z.literal(true),
    responsibilityChecked: zod_1.z.literal(true),
    reviewableChecked: zod_1.z.literal(true),
});
exports.createPost = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    // Auth check
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
    }
    if (context.auth.token.role !== 'doctor') {
        throw new functions.https.HttpsError('permission-denied', 'Only doctors can create posts');
    }
    if (!context.auth.token.verified) {
        throw new functions.https.HttpsError('permission-denied', 'Doctor verification required');
    }
    // Emergency lock check
    const locked = await (0, utils_1.checkEmergencyLock)();
    if (locked) {
        throw new functions.https.HttpsError('unavailable', 'Platform is temporarily locked. Please try again later.');
    }
    // Validate input
    let validated;
    try {
        validated = CreatePostSchema.parse(data);
    }
    catch (err) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid post data');
    }
    const doctorId = context.auth.uid;
    const doctorRef = db.doc(`doctorProfiles/${doctorId}`);
    const userRef = db.doc(`users/${doctorId}`);
    const [doctorSnap, userSnap] = await Promise.all([doctorRef.get(), userRef.get()]);
    if (!doctorSnap.exists || !userSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Doctor profile not found');
    }
    const doctorData = doctorSnap.data();
    const userData = userSnap.data();
    const isPremium = userData.premiumStatus === 'active' || userData.premiumStatus === 'trial_active';
    // Check weekly post limit for free doctors
    if (!isPremium) {
        const now = new Date();
        const resetDate = doctorData.weeklyPostResetDate?.toDate();
        // Reset counter if past Monday
        if (!resetDate || now >= resetDate) {
            await doctorRef.update({
                weeklyPostCount: 0,
                weeklyPostResetDate: admin.firestore.Timestamp.fromDate((0, utils_1.getNextMondayIST)()),
            });
            doctorData.weeklyPostCount = 0;
        }
        if (doctorData.weeklyPostCount >= 5) {
            throw new functions.https.HttpsError('resource-exhausted', 'Weekly post limit reached (5 posts/week for free doctors). Upgrade to premium for unlimited posts.');
        }
        // Check video duration for free doctors
        if (validated.videoDurationSeconds && validated.videoDurationSeconds > 30) {
            throw new functions.https.HttpsError('invalid-argument', 'Free doctors can only upload videos up to 30 seconds. Upgrade to premium for 2-minute videos.');
        }
    }
    else {
        // Premium doctor video limit check
        if (validated.videoDurationSeconds && validated.videoDurationSeconds > 120) {
            throw new functions.https.HttpsError('invalid-argument', 'Videos must be under 2 minutes.');
        }
    }
    // Standard educational disclaimer
    const educationalDisclaimer = 'This post is for Ayurveda education and case discussion only. It is not a replacement for personal medical consultation, diagnosis, prescription, or emergency care.';
    // Create post document
    const postRef = db.collection('posts').doc();
    const postData = {
        id: postRef.id,
        authorId: doctorId,
        authorName: userData.displayName,
        authorProfilePhotoPath: doctorData.profilePhotoPath || '',
        authorIsVerified: doctorData.isVerified,
        language: validated.language,
        caseTitle: validated.caseTitle,
        category: validated.category,
        symptoms: validated.symptoms,
        possibleCause: validated.possibleCause,
        ayurvedicExplanation: validated.ayurvedicExplanation,
        doshaInvolvement: validated.doshaInvolvement,
        treatmentPrinciple: validated.treatmentPrinciple,
        medicineCategory: validated.medicineCategory,
        dietLifestyle: validated.dietLifestyle,
        educationalDisclaimer,
        tags: validated.tags,
        mediaPaths: validated.mediaPaths,
        mediaTypes: validated.mediaTypes,
        videoDurationSeconds: validated.videoDurationSeconds || null,
        consentChecked: true,
        privacyChecked: true,
        patientConsentChecked: true,
        noPatientInfoChecked: true,
        responsibilityChecked: true,
        reviewableChecked: true,
        likeCount: 0,
        commentCount: 0,
        saveCount: 0,
        viewCount: 0,
        reportCount: 0,
        isHidden: false,
        hiddenReason: null,
        hiddenAt: null,
        hiddenBy: null,
        isBoosted: false,
        boostId: null,
        boostExpiry: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: null,
        deletedAt: null,
    };
    // Atomic write: create post + increment weekly count + total count
    const batch = db.batch();
    batch.set(postRef, postData);
    batch.update(doctorRef, {
        weeklyPostCount: admin.firestore.FieldValue.increment(1),
        totalPostCount: admin.firestore.FieldValue.increment(1),
    });
    await batch.commit();
    // Notify followers (fan-out — handle in background)
    notifyFollowersOfNewPost(doctorId, postRef.id, userData.displayName, validated.caseTitle).catch(functions.logger.error);
    return { success: true, data: { postId: postRef.id } };
});
// Notify all followers of a new post (background task)
async function notifyFollowersOfNewPost(doctorId, postId, doctorName, caseTitle) {
    const follows = await db
        .collection('follows')
        .where('followingId', '==', doctorId)
        .limit(500) // Batch limit
        .get();
    const notifications = follows.docs.map((doc) => (0, utils_1.sendNotification)({
        userId: doc.data().followerId,
        type: 'new_post',
        title: `New post by Dr. ${doctorName}`,
        body: caseTitle,
        data: { postId, doctorId, type: 'new_post' },
    }));
    await Promise.allSettled(notifications);
}
// ============================================================
// GET HOME FEED
// ============================================================
exports.getHomeFeed = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified) {
        throw new functions.https.HttpsError('unauthenticated', 'Verified account required');
    }
    const { limit = 20, lastPostCreatedAt = null } = data || {};
    const userId = context.auth.uid;
    // Get followed doctor IDs
    const follows = await db
        .collection('follows')
        .where('followerId', '==', userId)
        .get();
    const followedDoctorIds = follows.docs.map((doc) => doc.data().followingId);
    if (followedDoctorIds.length === 0) {
        // Return explore feed if not following anyone
        return { posts: [], hasMore: false, isEmpty: true };
    }
    // Firestore 'in' query limit is 30
    const chunks = [];
    for (let i = 0; i < followedDoctorIds.length; i += 30) {
        chunks.push(followedDoctorIds.slice(i, i + 30));
    }
    const allPosts = [];
    for (const chunk of chunks) {
        let query = db
            .collection('posts')
            .where('authorId', 'in', chunk)
            .where('isHidden', '==', false)
            .where('deletedAt', '==', null)
            .orderBy('createdAt', 'desc')
            .limit(limit);
        if (lastPostCreatedAt) {
            query = query.startAfter(lastPostCreatedAt);
        }
        const snapshot = await query.get();
        allPosts.push(...snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    }
    // Also get boosted posts
    const boostedQuery = await db
        .collection('posts')
        .where('isBoosted', '==', true)
        .where('isHidden', '==', false)
        .where('deletedAt', '==', null)
        .where('boostExpiry', '>', admin.firestore.Timestamp.now())
        .limit(5)
        .get();
    const boostedPosts = boostedQuery.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        isBoostedRecommended: true,
    }));
    // Merge and sort
    const merged = [...allPosts, ...boostedPosts].sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
    // Remove media paths (return signed URLs separately)
    const safePosts = merged.map((post) => {
        const safePost = { ...post };
        delete safePost.mediaPaths;
        return safePost;
    });
    return {
        success: true,
        data: {
            posts: safePosts.slice(0, limit),
            hasMore: safePosts.length > limit,
        },
    };
});
// ============================================================
// GET EXPLORE FEED
// ============================================================
exports.getExploreFeed = functions
    .region('asia-south1')
    .https.onCall(async (data) => {
    const { limit = 20, lastPostCreatedAt = null, category = null } = data || {};
    let query = db
        .collection('posts')
        .where('isHidden', '==', false)
        .where('deletedAt', '==', null)
        .orderBy('createdAt', 'desc');
    if (category) {
        query = query.where('category', '==', category);
    }
    if (lastPostCreatedAt) {
        query = query.startAfter(lastPostCreatedAt);
    }
    const snapshot = await query.limit(limit + 1).get();
    const hasMore = snapshot.docs.length > limit;
    const posts = snapshot.docs.slice(0, limit).map((doc) => {
        const post = { id: doc.id, ...doc.data() };
        delete post.mediaPaths;
        return post;
    });
    return { success: true, data: { posts, hasMore } };
});
// ============================================================
// GET SIGNED MEDIA URLS FOR POST
// ============================================================
exports.getPostMediaUrls = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified) {
        throw new functions.https.HttpsError('unauthenticated', 'Verified account required');
    }
    const { postId } = zod_1.z.object({ postId: zod_1.z.string() }).parse(data);
    const postSnap = await db.doc(`posts/${postId}`).get();
    if (!postSnap.exists || postSnap.data()?.isHidden) {
        throw new functions.https.HttpsError('not-found', 'Post not found');
    }
    const mediaPaths = postSnap.data()?.mediaPaths || [];
    // Generate 1-hour signed URLs for each media path
    const bucket = storage.bucket();
    const urlPromises = mediaPaths.map(async (path) => {
        const [url] = await bucket.file(path).getSignedUrl({
            action: 'read',
            expires: Date.now() + 60 * 60 * 1000, // 1 hour
        });
        return url;
    });
    const urls = await Promise.all(urlPromises);
    return { success: true, data: { urls, expiresInSeconds: 3600 } };
});
// ============================================================
// LIKE / UNLIKE POST
// ============================================================
exports.togglePostLike = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified) {
        throw new functions.https.HttpsError('unauthenticated', 'Verified account required');
    }
    const { postId, liked } = zod_1.z
        .object({ postId: zod_1.z.string(), liked: zod_1.z.boolean() })
        .parse(data);
    const userId = context.auth.uid;
    const interactionRef = db.doc(`postInteractions/${userId}_${postId}`);
    const postRef = db.doc(`posts/${postId}`);
    await db.runTransaction(async (tx) => {
        const interactionSnap = await tx.get(interactionRef);
        const wasLiked = interactionSnap.exists && interactionSnap.data()?.liked;
        if (liked === wasLiked)
            return; // No change
        if (liked) {
            tx.set(interactionRef, { userId, postId, liked: true, likedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
            tx.update(postRef, { likeCount: admin.firestore.FieldValue.increment(1) });
        }
        else {
            tx.set(interactionRef, { liked: false, likedAt: null }, { merge: true });
            tx.update(postRef, { likeCount: admin.firestore.FieldValue.increment(-1) });
        }
    });
    return { success: true };
});
// ============================================================
// SAVE / UNSAVE POST
// ============================================================
exports.togglePostSave = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified) {
        throw new functions.https.HttpsError('unauthenticated', 'Verified account required');
    }
    if (context.auth.token.role !== 'student') {
        throw new functions.https.HttpsError('permission-denied', 'Only students can save posts');
    }
    const { postId, saved } = zod_1.z
        .object({ postId: zod_1.z.string(), saved: zod_1.z.boolean() })
        .parse(data);
    const userId = context.auth.uid;
    const interactionRef = db.doc(`postInteractions/${userId}_${postId}`);
    const postRef = db.doc(`posts/${postId}`);
    await db.runTransaction(async (tx) => {
        const interactionSnap = await tx.get(interactionRef);
        const wasSaved = interactionSnap.exists && interactionSnap.data()?.saved;
        if (saved === wasSaved)
            return;
        if (saved) {
            tx.set(interactionRef, { userId, postId, saved: true, savedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
            tx.update(postRef, { saveCount: admin.firestore.FieldValue.increment(1) });
        }
        else {
            tx.set(interactionRef, { saved: false, savedAt: null }, { merge: true });
            tx.update(postRef, { saveCount: admin.firestore.FieldValue.increment(-1) });
        }
    });
    return { success: true };
});
// ============================================================
// DELETE POST
// ============================================================
exports.deletePost = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'doctor') {
        throw new functions.https.HttpsError('permission-denied', 'Doctor access required');
    }
    const { postId } = zod_1.z.object({ postId: zod_1.z.string() }).parse(data);
    const postSnap = await db.doc(`posts/${postId}`).get();
    if (!postSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Post not found');
    }
    if (postSnap.data()?.authorId !== context.auth.uid) {
        throw new functions.https.HttpsError('permission-denied', 'You can only delete your own posts');
    }
    // Soft delete — does NOT restore weekly count
    await db.doc(`posts/${postId}`).update({
        deletedAt: admin.firestore.FieldValue.serverTimestamp(),
        isHidden: true,
    });
    // Note: weeklyPostCount is NOT decremented — deleting does not restore limit
    return { success: true };
});
//# sourceMappingURL=posts.functions.js.map