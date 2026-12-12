/* REDEEM STORE - Firebase public web configuration.
 * Firebase web config is not an admin secret. Never put service-account keys here.
 */
(function () {
  'use strict';
  const firebaseConfig = {
    apiKey: "AIzaSyDdOwNDmi93QWjuFlZcqmwYtgGEdO60B8c",
    authDomain: "redeem-store.firebaseapp.com",
    databaseURL: "https://redeem-store-default-rtdb.firebaseio.com",
    projectId: "redeem-store",
    storageBucket: "redeem-store.firebasestorage.app",
    messagingSenderId: "363501578569",
    appId: "1:363501578569:web:873ba8ec61b1900b619298",
    measurementId: "G-KY2P0GHH4N"
  };
  if (!window.firebase) throw new Error('Firebase SDK لم يتم تحميله');
  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
  window.redeemFirebaseApp = firebase.app();
  window.redeemFirebaseAuth = firebase.auth();
  window.redeemFirebaseDb = firebase.firestore();
})();
