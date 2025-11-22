const CACHE_NAME = 'employee-portal-v5';
const DATA_CACHE_NAME = 'employee-portal-data-v5';

const urlsToCache = [
  '/', 
  '/index.html', 
  '/style.css', 
  '/app.js', 
  '/auth.js', 
  '/attendance.js', 
  '/salary.js', 
  '/manifest.json',
  '/icons/LDL_logo (2).png',
  '/icons/LDL_logo (1).png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      for (const url of urlsToCache) {
        try {
          const response = await fetch(url);
          if (response.ok) await cache.put(url, response);
        } catch (err) {
        }
      }
      self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME && key !== DATA_CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

 
  if (request.url.includes('/Attendance') || request.url.includes('/Payslip')) {
    event.respondWith(
      fetch(request)
        .then(networkResponse => {
          if (networkResponse.ok) {
            const cloned = networkResponse.clone();
            caches.open(DATA_CACHE_NAME).then(cache => cache.put(request, cloned));
          }
          return networkResponse;
        })
        .catch(async () => {
          // Fallback to cache
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;
          return new Response(JSON.stringify({ error: 'Offline data not available' }), {
            headers: { 'Content-Type': 'application/json' }
          });
        })
    );
    return;
  }


  event.respondWith(
    caches.match(request)
      .then(cachedResponse => cachedResponse || fetch(request)
        .then(networkResponse => {
          if (networkResponse && networkResponse.status === 200) {
            const cloned = networkResponse.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, cloned));
          }
          return networkResponse;
        })
        .catch(() => caches.match('/index.html'))
      )
  );
});

// firebase-messaging-sw.js
// ----------------------------------------------
// ✅ Firebase Service Worker for Push Notifications
// ----------------------------------------------

// Import Firebase scripts (compat version for non-modular setup)
importScripts("https://www.gstatic.com/firebasejs/10.8.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.8.1/firebase-messaging-compat.js");

// ✅ Initialize Firebase (same config as index.html)
firebase.initializeApp({
  apiKey: "AIzaSyDt4mOvMltx0V7Ujs98t8jHgvu8pyzNyH4",
  authDomain: "empportal-c733f.firebaseapp.com",
  projectId: "empportal-c733f",
  storageBucket: "empportal-c733f.firebasestorage.app",
  messagingSenderId: "702851978485",
  appId: "1:702851978485:web:e360d3ef51cbeeb2e761bc",
  measurementId: "G-GMCJFHR60D"
});

// ✅ Initialize messaging
const messaging = firebase.messaging();

// ✅ Handle background push messages
messaging.onBackgroundMessage((payload) => {
  console.log("📩 Received background message: ", payload);
  const notificationTitle = payload.notification?.title || "Employee Portal";
  const notificationOptions = {
    body: payload.notification?.body || "You have a new update!",
    icon: "/icons/LDL_logo.png",
    badge: "/icons/LDL_logo.png"
  };

  // Show the notification
  self.registration.showNotification(notificationTitle, notificationOptions);
});

// ✅ Optional: Handle notification click
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow("/")
  );
});

