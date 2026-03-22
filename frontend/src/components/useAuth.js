import { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";

// Paste your Firebase config from:
// Firebase Console → Project Settings → Your apps → Web app
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

const app      = initializeApp(firebaseConfig);
const auth     = getAuth(app);
const provider = new GoogleAuthProvider();

export function useAuth() {
  const [user,    setUser]    = useState(null);   // Firebase user object
  const [token,   setToken]   = useState(null);   // ID token to send to backend
  const [loading, setLoading] = useState(true);

  // Listen for auth state changes (e.g. page refresh)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const idToken = await firebaseUser.getIdToken();
        setUser(firebaseUser);
        setToken(idToken);
      } else {
        setUser(null);
        setToken(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function loginWithGoogle() {
    const result  = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken();
    setUser(result.user);
    setToken(idToken);
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
    setToken(null);
  }

  // Always get a fresh token before calling the backend (auto-refreshes if expired)
  async function getFreshToken() {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }

  return { user, token, loading, loginWithGoogle, logout, getFreshToken };
}
