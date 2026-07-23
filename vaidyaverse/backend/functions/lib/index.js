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
var __exportStar = (this && this.__exportStar) || function(m, exports) {
    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
};
Object.defineProperty(exports, "__esModule", { value: true });
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
// Initialize Firebase Admin
admin.initializeApp();
// Export all function domains
__exportStar(require("./auth/auth.functions"), exports);
__exportStar(require("./users/users.functions"), exports);
__exportStar(require("./posts/posts.functions"), exports);
__exportStar(require("./comments/comments.functions"), exports);
__exportStar(require("./follows/follows.functions"), exports);
__exportStar(require("./quiz/quiz.functions"), exports);
__exportStar(require("./payments/payments.functions"), exports);
__exportStar(require("./boosts/boosts.functions"), exports);
__exportStar(require("./messages/messages.functions"), exports);
__exportStar(require("./reports/reports.functions"), exports);
__exportStar(require("./notifications/notifications.functions"), exports);
__exportStar(require("./admin/admin.functions"), exports);
__exportStar(require("./analytics/analytics.functions"), exports);
__exportStar(require("./deletion/deletion.functions"), exports);
__exportStar(require("./moderation/moderation.functions"), exports);
// Global error handler
functions.logger.info('VaidyaVerse Cloud Functions initialized');
//# sourceMappingURL=index.js.map