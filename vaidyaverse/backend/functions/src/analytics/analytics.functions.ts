import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

const db = admin.firestore();

export const computeDailyStats = functions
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

