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
exports.computeDailyStats = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const db = admin.firestore();
exports.computeDailyStats = functions
    .region('asia-south1')
    .pubsub.schedule('35 18 * * *')
    .timeZone('UTC')
    .onRun(async () => {
    const dateIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];
    const since = admin.firestore.Timestamp.fromDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
    const [posts, reports, quizzes] = await Promise.all([
        db.collection('posts').where('createdAt', '>=', since).count().get(),
        db.collection('reports').where('createdAt', '>=', since).count().get(),
        db.collection('dailyQuizSessions').where('completed', '==', true).where('completedAt', '>=', since).count().get(),
    ]);
    await db.doc(`appAnalytics/daily_${dateIST}`).set({
        date: dateIST,
        postsCreated: posts.data().count,
        reportsCreated: reports.data().count,
        quizSessionsCompleted: quizzes.data().count,
        calculatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    return null;
});
//# sourceMappingURL=analytics.functions.js.map