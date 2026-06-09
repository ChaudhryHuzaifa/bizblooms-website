const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

const db = admin.database();

/**
 * Trigger when a new message is added under /messages/{chatId}
 */
exports.onNewMessage = functions.database
    .ref('/messages/{chatId}/{messageId}')
    .onCreate(async (snapshot, context) => {
        const message = snapshot.val();
        // Only send notification for user messages, not admin replies
        if (message.sender !== 'user') return null;

        const chatId = context.params.chatId;

        // Get visitor name from the chat record
        let visitorName = 'A visitor';
        try {
            const chatSnap = await db.ref(`chats/${chatId}`).once('value');
            const chat = chatSnap.val();
            if (chat && chat.visitorName) visitorName = chat.visitorName;
        } catch (err) {
            functions.logger.warn('Could not fetch visitor name:', err);
        }

        // Get admin FCM token (stored at admins/admin1/token)
        let adminToken = null;
        try {
            const tokenSnap = await db.ref('admins/admin1/token').once('value');
            adminToken = tokenSnap.val();
        } catch (err) {
            functions.logger.warn('Could not fetch admin token:', err);
        }

        if (!adminToken) {
            functions.logger.log('No admin token found');
            return null;
        }

        const payload = {
            notification: {
                title: `New message from ${visitorName}`,
                body: message.text.length > 100 ? message.text.slice(0, 97) + '...' : message.text,
                click_action: '/admin/chat'
            },
            data: {
                chatId: chatId,
                visitorName: visitorName
            }
        };

        try {
            await admin.messaging().send({ token: adminToken, ...payload });
            functions.logger.log('Notification sent to admin');
        } catch (err) {
            functions.logger.error('FCM send error:', err);
            // If token is invalid, remove it from database
            if (err.code === 'messaging/invalid-registration-token') {
                await db.ref('admins/admin1/token').remove();
            }
        }
        return null;
    });