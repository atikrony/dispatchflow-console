import { FirebaseError, initializeApp } from 'firebase/app';
import {
  browserSessionPersistence,
  connectAuthEmulator,
  inMemoryPersistence,
  initializeAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type Auth,
} from 'firebase/auth';
import { resolveRole } from '../../config/accounts';
import { authEmulatorUrl, firebaseConfig, isFirebaseConfigured } from '../../config/env';
import type { SessionUser } from './authSlice';

/**
 * Sessions are kept per tab (sessionStorage), not per browser. A session survives a reload,
 * and the admin and driver accounts can be open side by side in two tabs of one browser.
 */
function createAuth(): Auth | null {
  if (!isFirebaseConfigured) return null;
  const auth = initializeAuth(initializeApp(firebaseConfig), {
    persistence: [browserSessionPersistence, inMemoryPersistence],
  });
  if (authEmulatorUrl) {
    connectAuthEmulator(auth, authEmulatorUrl, { disableWarnings: true });
  }
  return auth;
}

const auth = createAuth();

const NO_ROLE_MESSAGE =
  'This account has no role in DispatchFlow. Sign in with the admin or driver account.';

/** Reports every session change, starting with the restored one. Returns the unsubscribe function. */
export function observeSession(onChange: (user: SessionUser | null) => void): () => void {
  if (!auth) {
    onChange(null);
    return () => undefined;
  }
  return onAuthStateChanged(
    auth,
    (firebaseUser) => {
      const role = resolveRole(firebaseUser?.email ?? null);
      if (firebaseUser?.email && role) {
        onChange({ uid: firebaseUser.uid, email: firebaseUser.email, role });
        return;
      }
      onChange(null);
      if (firebaseUser) void firebaseSignOut(auth);
    },
    () => {
      onChange(null);
    },
  );
}

export async function signIn(email: string, password: string): Promise<void> {
  if (!auth) {
    throw new Error('Firebase is not configured. Add your project keys to .env and restart.');
  }
  let signedInEmail: string | null;
  try {
    const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
    signedInEmail = credential.user.email;
  } catch (error) {
    throw new Error(describeAuthError(error), { cause: error });
  }
  if (!resolveRole(signedInEmail)) {
    await firebaseSignOut(auth);
    throw new Error(NO_ROLE_MESSAGE);
  }
}

export async function signOut(): Promise<void> {
  if (auth) await firebaseSignOut(auth);
}

function describeAuthError(error: unknown): string {
  const code = error instanceof FirebaseError ? error.code : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-email':
      return 'That email and password don’t match an account. Check both and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled in Firebase.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Wait a few minutes, then try again.';
    case 'auth/network-request-failed':
      return 'Firebase could not be reached. Check your connection and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/password sign-in is turned off in this Firebase project.';
    default:
      return code.startsWith('auth/api-key') || code === 'auth/invalid-api-key'
        ? 'The Firebase API key is not valid. Check VITE_FIREBASE_API_KEY.'
        : 'Sign-in failed. Try again in a moment.';
  }
}
