const functions = require("firebase-functions");
const admin = require("firebase-admin");
const axios = require("axios");

admin.initializeApp();

const BOT_TOKEN = functions.config().telegram.bot_token;
const ADMIN_CHAT_ID = functions.config().telegram.chat_id;
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`;

exports.telegramTwoWay = functions.database
    .ref("/chatMessages/{sessionId}/{messageId}")
    .onCreate(async (snapshot, context) => {
        const message = snapshot.val();
        const sessionId = context.params.sessionId;

        // Visitor message → send Telegram notification
        if (message.sender === "user") {
            const alertText = "🔔 *New chat message*\n"
                + "*Session:* `" + sessionId + "`\n"
                + "*Message:* " + message.text + "\n\n"
                + "_Reply directly to this message._";
            await axios.post(TELEGRAM_API + "/sendMessage", {
                chat_id: ADMIN_CHAT_ID,
                text: alertText,
                parse_mode: "Markdown",
                reply_markup: JSON.stringify({ force_reply: true }),
            });
        }

        // Admin reply (coming from Telegram) → send back to website visitor
        if (message.sender === "admin") {
            const sessionRef = admin.database().ref("/chatMessages/" + sessionId);
            await sessionRef.push({
                text: message.text,
                timestamp: Date.now(),
                sender: "bot",
            });
        }
        return null;
    });

exports.telegramWebhook = functions.https.onRequest(async (req, res) => {
    const update = req.body;
    if (update.message && update.message.reply_to_message
        && update.message.from.id.toString() === ADMIN_CHAT_ID) {
        const originalText = update.message.reply_to_message.text;
        const sessionMatch = originalText.match(/Session:\s*`([^`]+)`/);
        if (sessionMatch) {
            const sessionId = sessionMatch[1];
            const adminReply = update.message.text;
            await admin.database().ref("/chatMessages/" + sessionId).push({
                text: adminReply,
                timestamp: Date.now(),
                sender: "admin",
            });
        }
    }
    res.sendStatus(200);
});