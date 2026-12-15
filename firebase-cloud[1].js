import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAoq9MaX_hlWl4r5_jcHpV-j9231sSeecg",
  authDomain: "forma-400.firebaseapp.com",
  projectId: "forma-400",
  storageBucket: "forma-400.firebasestorage.app",
  messagingSenderId: "295829141279",
  appId: "1:295829141279:web:df331f498af3c28557222a"
};

const fbApp = initializeApp(firebaseConfig);
const fbAuth = getAuth(fbApp);
const fbDb = getFirestore(fbApp);

function toAuthEmail(username) {
  const clean = String(username || "").trim().toLowerCase();
  return clean.includes("@") ? clean : `${clean}@forma400.app`;
}

function toAuthSecret(pass) {
  const raw = String(pass || "");
  return raw.length >= 6 ? raw : raw + "_f400";
}

window.FormaCloud = {
  async registerAuth(username, pass) {
    const email = toAuthEmail(username);
    const secret = toAuthSecret(pass);
    const cred = await createUserWithEmailAndPassword(fbAuth, email, secret);
    return cred.user;
  },

  async loginAuth(username, pass) {
    const email = toAuthEmail(username);
    const secret = toAuthSecret(pass);
    const cred = await signInWithEmailAndPassword(fbAuth, email, secret);
    return cred.user;
  },

  async logoutAuth() {
    try {
      await signOut(fbAuth);
    } catch (err) {
      console.warn("Firebase signOut warning:", err);
    }
  },

  async saveUser(username, record) {
    const user = fbAuth.currentUser;
    if (!user || !username) return;
    try {
      await setDoc(doc(fbDb, "users", user.uid), {
        username: username,
        created: record.created || new Date().toISOString().slice(0, 10),
        data: record.data,
        updatedAt: serverTimestamp()
      }, { merge: true });
    } catch (err) {
      console.warn("Firebase save error:", err);
    }
  },

  async loadUser(username) {
    const user = fbAuth.currentUser;
    if (!user) return null;
    try {
      const snap = await getDoc(doc(fbDb, "users", user.uid));
      return snap.exists() ? snap.data() : null;
    } catch (err) {
      console.warn("Firebase load error:", err);
      return null;
    }
  }
};

onAuthStateChanged(fbAuth, (user) => {
  if (user && window.syncActiveUserFromCloud) {
    window.syncActiveUserFromCloud();
  }
});
