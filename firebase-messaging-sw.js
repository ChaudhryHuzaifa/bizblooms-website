importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const firebaseConfig = {
  apiKey: "AIzaSyDSruMdz78WfZW0lrEGx1koy4IzhP8z3DQ",
  authDomain: "bizblooms-chat.firebaseapp.com",
  databaseURL: "https://bizblooms-chat-default-rtdb.firebaseio.com",
  projectId: "bizblooms-chat",
  storageBucket: "bizblooms-chat.firebasestorage.app",
  messagingSenderId: "252646417654",
  appId: "1:252646417654:web:29b4e8b97474ae72b478d7"
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    console.log('Background message received:', payload);
    const notificationTitle = payload.notification.title;
    const notificationOptions = {
        body: payload.notification.body,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        vibrate: [200, 100, 200]
    };
    self.registration.showNotification(notificationTitle, notificationOptions);
});