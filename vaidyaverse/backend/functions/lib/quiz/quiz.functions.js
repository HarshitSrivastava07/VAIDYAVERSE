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
exports.sendStreakReminders = exports.contributeQuizQuestion = exports.submitQuizAnswers = exports.getDailyQuizQuestions = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const utils_1 = require("../shared/utils");
const db = admin.firestore();
// ============================================================
// GET DAILY QUESTIONS
// ============================================================
exports.getDailyQuizQuestions = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified) {
        throw new functions.https.HttpsError('unauthenticated', 'Verified student account required');
    }
    if (context.auth.token.role !== 'student') {
        throw new functions.https.HttpsError('permission-denied', 'Students only');
    }
    const userId = context.auth.uid;
    const todayIST = (0, utils_1.getTodayIST)();
    const sessionId = `${userId}_${todayIST}`;
    // Check if quiz already completed today
    const sessionSnap = await db.doc(`dailyQuizSessions/${sessionId}`).get();
    if (sessionSnap.exists && sessionSnap.data()?.completed) {
        return {
            success: false,
            error: { code: 'QUIZ_ALREADY_COMPLETED', message: 'You have already completed today\'s quiz.' },
        };
    }
    // Get student's year level
    const studentProfile = await db.doc(`studentProfiles/${userId}`).get();
    const yearLevel = studentProfile.data()?.selectedYear;
    if (!yearLevel) {
        // CRITICAL: Year not set must ask student first
        return {
            success: false,
            error: {
                code: 'YEAR_NOT_SET',
                message: 'Please select your year level before starting the quiz.',
            },
        };
    }
    // Fetch 5 random approved questions for the year level
    // Firestore doesn't support true random, so we use a rotation approach
    const questionsSnapshot = await db
        .collection('quizQuestions')
        .where('yearLevel', '==', yearLevel)
        .where('isApproved', '==', true)
        .limit(50) // Get pool, then randomize
        .get();
    if (questionsSnapshot.empty) {
        throw new functions.https.HttpsError('not-found', 'No quiz questions available for your year level yet.');
    }
    // Shuffle and pick 5
    const allQuestions = questionsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
    }));
    const shuffled = allQuestions.sort(() => Math.random() - 0.5).slice(0, 5);
    // Remove correct answer from response (security: never send answers to client)
    const questionsForClient = shuffled.map((question) => {
        const safeQuestion = { ...question };
        delete safeQuestion.correctAnswerIndex;
        return safeQuestion;
    });
    // Create session record
    await db.doc(`dailyQuizSessions/${sessionId}`).set({
        userId,
        dateIST: todayIST,
        yearLevel,
        questionIds: shuffled.map((q) => q.id),
        answers: [],
        score: 0,
        totalQuestions: 5,
        completed: false,
        completedAt: null,
        streakCounted: false,
        startedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    return {
        success: true,
        data: {
            questions: questionsForClient,
            sessionId,
            yearLevel,
            totalQuestions: 5,
        },
    };
});
// ============================================================
// SUBMIT QUIZ ANSWERS
// ============================================================
exports.submitQuizAnswers = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || !context.auth.token.verified || context.auth.token.role !== 'student') {
        throw new functions.https.HttpsError('unauthenticated', 'Verified student required');
    }
    const { sessionId, answers } = zod_1.z
        .object({
        sessionId: zod_1.z.string(),
        answers: zod_1.z.array(zod_1.z.object({
            questionId: zod_1.z.string(),
            selectedIndex: zod_1.z.number().min(0).max(3),
        })).length(5),
    })
        .parse(data);
    const userId = context.auth.uid;
    const sessionSnap = await db.doc(`dailyQuizSessions/${sessionId}`).get();
    if (!sessionSnap.exists) {
        throw new functions.https.HttpsError('not-found', 'Quiz session not found');
    }
    const session = sessionSnap.data();
    if (session.userId !== userId) {
        throw new functions.https.HttpsError('permission-denied', 'Not your session');
    }
    if (session.completed) {
        throw new functions.https.HttpsError('already-exists', 'Quiz already completed');
    }
    // Verify answers server-side
    const isPremium = context.auth.token.premium === true;
    const results = await Promise.all(answers.map(async (answer) => {
        const questionSnap = await db.doc(`quizQuestions/${answer.questionId}`).get();
        if (!questionSnap.exists) {
            return { questionId: answer.questionId, correct: false, explanation: '' };
        }
        const question = questionSnap.data();
        const isCorrect = answer.selectedIndex === question.correctAnswerIndex;
        // Premium gets full explanation, free gets preview
        const explanation = isPremium
            ? question.explanation
            : question.explanationPreview || question.explanation.substring(0, 150) + '...';
        return {
            questionId: answer.questionId,
            correct: isCorrect,
            correctAnswerIndex: question.correctAnswerIndex,
            explanation,
            isPremiumExplanation: isPremium,
        };
    }));
    const score = results.filter((r) => r.correct).length;
    // Update session
    await db.doc(`dailyQuizSessions/${sessionId}`).update({
        answers: answers.map((a, i) => ({
            questionId: a.questionId,
            selectedIndex: a.selectedIndex,
            isCorrect: results[i].correct,
        })),
        score,
        completed: true,
        completedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    // Update streak
    await updateStreak(userId, sessionId);
    return {
        success: true,
        data: {
            score,
            totalQuestions: 5,
            results,
            premiumRequired: !isPremium,
        },
    };
});
// ============================================================
// UPDATE STREAK (internal)
// ============================================================
async function updateStreak(userId, sessionId) {
    const todayIST = (0, utils_1.getTodayIST)();
    const streakRef = db.doc(`streaks/${userId}`);
    const sessionRef = db.doc(`dailyQuizSessions/${sessionId}`);
    await db.runTransaction(async (tx) => {
        const streakSnap = await tx.get(streakRef);
        const sessionSnap = await tx.get(sessionRef);
        if (sessionSnap.data()?.streakCounted)
            return; // Already counted
        const todayDate = new Date(todayIST + 'T00:00:00+05:30');
        const yesterdayDate = new Date(todayDate.getTime() - 24 * 60 * 60 * 1000);
        const yesterdayIST = yesterdayDate.toISOString().split('T')[0];
        if (!streakSnap.exists) {
            // First streak
            tx.set(streakRef, {
                userId,
                currentStreak: 1,
                longestStreak: 1,
                lastActivityDate: todayIST,
                totalDaysActive: 1,
                badges: [],
                milestoneRewards: [],
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
        }
        else {
            const streak = streakSnap.data();
            const lastActivity = streak.lastActivityDate;
            let newStreak;
            if (lastActivity === todayIST) {
                // Already recorded today (shouldn't happen, but guard)
                return;
            }
            else if (lastActivity === yesterdayIST) {
                // Consecutive day
                newStreak = streak.currentStreak + 1;
            }
            else {
                // Streak broken
                newStreak = 1;
            }
            const newLongest = Math.max(newStreak, streak.longestStreak);
            const newBadges = [...(streak.badges || [])];
            const newRewards = [...(streak.milestoneRewards || [])];
            // Milestone badges
            const milestones = [3, 7, 15, 30, 60, 100];
            for (const milestone of milestones) {
                if (newStreak === milestone && !newBadges.includes(`${milestone}day`)) {
                    newBadges.push(`${milestone}day`);
                    newRewards.push({
                        milestone,
                        reward: milestone === 7 ? 'free_premium_case_unlock' :
                            milestone === 60 ? 'premium_discount' :
                                'achievement_badge',
                        grantedAt: admin.firestore.Timestamp.now(),
                    });
                    // Send milestone notification
                    (0, utils_1.sendNotification)({
                        userId,
                        type: 'streak_milestone',
                        title: `${milestone}-Day Streak!`,
                        body: milestone === 7
                            ? 'You\'ve earned a free premium case unlock!'
                            : `Amazing! You've reached a ${milestone}-day streak!`,
                        data: { milestone: String(milestone) },
                    }).catch(functions.logger.error);
                }
            }
            tx.update(streakRef, {
                currentStreak: newStreak,
                longestStreak: newLongest,
                lastActivityDate: todayIST,
                totalDaysActive: admin.firestore.FieldValue.increment(1),
                badges: newBadges,
                milestoneRewards: newRewards,
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            });
        }
        tx.update(sessionRef, { streakCounted: true });
    });
}
// ============================================================
// CONTRIBUTE QUIZ QUESTION (Doctor)
// ============================================================
exports.contributeQuizQuestion = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    if (!context.auth || context.auth.token.role !== 'doctor' || !context.auth.token.verified) {
        throw new functions.https.HttpsError('permission-denied', 'Verified doctor required');
    }
    const schema = zod_1.z.object({
        question: zod_1.z.string().min(10).max(500),
        options: zod_1.z.array(zod_1.z.string().min(1).max(200)).length(4),
        correctAnswerIndex: zod_1.z.number().min(0).max(3),
        explanation: zod_1.z.string().min(20).max(2000),
        explanationPreview: zod_1.z.string().min(10).max(300),
        type: zod_1.z.enum(['MCQ', 'TrueFalse', 'DiseaseIdentification', 'Dosha', 'Herb', 'CaseBased']),
        category: zod_1.z.string().min(2).max(100),
        yearLevel: utils_1.YearLevelSchema,
        subject: zod_1.z.string().min(2).max(100),
        language: zod_1.z.enum(['en', 'hi']),
    });
    const validated = schema.parse(data);
    const questionRef = db.collection('quizQuestions').doc();
    await questionRef.set({
        id: questionRef.id,
        ...validated,
        contributorDoctorId: context.auth.uid,
        isApproved: false,
        approvedBy: null,
        approvedAt: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: null,
    });
    // Notify admin
    (0, utils_1.notifyAdmin)({
        type: 'quiz_contribution',
        title: 'New Quiz Question Contribution',
        body: 'A doctor has contributed a new quiz question for review.',
        data: { questionId: questionRef.id },
    }).catch(functions.logger.error);
    return { success: true, data: { questionId: questionRef.id, status: 'pending_review' } };
});
// ============================================================
// STREAK REMINDER (Scheduled daily at 20:00 IST)
// ============================================================
exports.sendStreakReminders = functions
    .region('asia-south1')
    .pubsub.schedule('30 14 * * *') // 14:30 UTC = 20:00 IST
    .timeZone('UTC')
    .onRun(async () => {
    const todayIST = (0, utils_1.getTodayIST)();
    // Find students who have a streak > 0 but haven't done today's quiz
    const streaksSnap = await db
        .collection('streaks')
        .where('currentStreak', '>', 0)
        .get();
    const reminderPromises = streaksSnap.docs
        .filter((doc) => doc.data().lastActivityDate !== todayIST)
        .map((doc) => (0, utils_1.sendNotification)({
        userId: doc.id,
        type: 'streak_warning',
        title: 'Do not break your streak!',
        body: `Complete today's quiz to maintain your ${doc.data().currentStreak}-day streak!`,
        data: { type: 'streak_reminder' },
    }));
    await Promise.allSettled(reminderPromises);
    functions.logger.info(`Sent streak reminders to ${reminderPromises.length} users`);
    return null;
});
//# sourceMappingURL=quiz.functions.js.map