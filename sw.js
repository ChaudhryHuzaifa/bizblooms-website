importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyDSruMdz78WfZW0lrEGx1koy4IzhP8z3DQ",
  authDomain: "bizblooms-chat.firebaseapp.com",
  databaseURL: "https://bizblooms-chat-default-rtdb.firebaseio.com",
  projectId: "bizblooms-chat",
  storageBucket: "bizblooms-chat.firebasestorage.app",
  messagingSenderId: "252646417654",
  appId: "1:252646417654:web:29b4e8b97474ae72b478d7"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification.title;
  const options = {
    body: payload.notification.body,
    icon: "/icon.png",
    data: payload.data
  };

  self.registration.showNotification(title, options);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow("/admin/chat")
  );
});