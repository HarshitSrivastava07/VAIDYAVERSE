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
exports.setAdminClaim = void 0;
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const zod_1 = require("zod");
const db = admin.firestore();
exports.setAdminClaim = functions
    .region('asia-south1')
    .https.onCall(async (data, context) => {
    const configuredAdminUid = process.env.ADMIN_USER_ID || functions.config().admin?.uid;
    if (!configuredAdminUid) {
        throw new functions.https.HttpsError('failed-precondition', 'ADMIN_USER_ID is not configured');
    }
    if (!context.auth || context.auth.uid !== configuredAdminUid) {
        throw new functions.https.HttpsError('permission-denied', 'Super Admin seed user required');
    }
    const { uid } = zod_1.z.object({ uid: zod_1.z.string().min(5) }).parse(data);
    await admin.auth().setCustomUserClaims(uid, {
        role: 'admin',
        verified: true,
        premium: false,
    });
    await db.collection('auditLogs').add({
        adminId: context.auth.uid,
        action: 'admin_claim_seeded',
        targetType: 'user',
        targetId: uid,
        targetUserId: uid,
        reason: 'Manual Super Admin seeding',
        ipAddress: context.rawRequest?.ip || 'unknown',
        deviceInfo: context.rawRequest?.headers?.['user-agent'] || 'unknown',
        sessionId: 'callable',
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
    return { success: true };
});
//# sourceMappingURL=auth.functions.js.map