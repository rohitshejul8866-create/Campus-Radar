import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

export async function robustGoogleSignIn() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (e: any) {
    console.warn('Popup sign in blocked or failed, falling back to anonymous session:', e);
    const anonResult = await signInAnonymously(auth);
    return anonResult.user;
  }
}

export async function testFirestoreConnection() {
  try {
    const testRef = doc(db, 'test', 'connection');
    await getDoc(testRef);
    return true;
  } catch (e) {
    console.warn('Firestore test connection warning:', e);
    return false;
  }
}
