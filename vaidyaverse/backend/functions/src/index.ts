import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

// Initialize Firebase Admin
admin.initializeApp();

// Export all function domains
export * from './auth/auth.functions';
export * from './users/users.functions';
export * from './posts/posts.functions';
export * from './comments/comments.functions';
export * from './follows/follows.functions';
export * from './quiz/quiz.functions';
export * from './payments/payments.functions';
export * from './boosts/boosts.functions';
export * from './messages/messages.functions';
export * from './reports/reports.functions';
export * from './notifications/notifications.functions';
export * from './admin/admin.functions';
export * from './analytics/analytics.functions';
export * from './deletion/deletion.functions';
export * from './moderation/moderation.functions';

// Global error handler
functions.logger.info('VaidyaVerse Cloud Functions initialized');
