import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth } from './firebase';

/**
 * Auth Service
 * Encapsulates Firebase Authentication for Merchant Admin access.
 */

const CONFIGURED_ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase() || '';

export function isAuthorizedAdmin(user) {
  if (!user) return false;
  if (!CONFIGURED_ADMIN_EMAIL) return true;
  return user.email?.toLowerCase() === CONFIGURED_ADMIN_EMAIL;
}

export function subscribeToAuthState(callback) {
  return onAuthStateChanged(auth, (user) => {
    callback(user);
  });
}

export async function loginAdmin(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  if (!isAuthorizedAdmin(credential.user)) {
    await signOut(auth);
    const err = new Error('This account is not authorized for admin access.');
    err.code = 'auth/unauthorized-admin';
    throw err;
  }
  return credential.user;
}

export async function logoutAdmin() {
  await signOut(auth);
}

export async function sendAdminPasswordReset(email) {
  await sendPasswordResetEmail(auth, email.trim());
}
