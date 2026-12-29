const env = import.meta.env;

export const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
  appId: env.VITE_FIREBASE_APP_ID ?? '',
};

export const authEmulatorUrl = env.VITE_AUTH_EMULATOR_URL || null;

export const configuredDriverUid = env.VITE_DRIVER_UID || null;

export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);
