import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, User } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// Request Google Sheets read/write and Google Drive read-only scopes
provider.addScope('https://www.googleapis.com/auth/spreadsheets');
provider.addScope('https://www.googleapis.com/auth/drive.readonly');
provider.setCustomParameters({ prompt: 'select_account' });

let activeSignInPromise: Promise<{ user: User; accessToken: string } | null> | null = null;
// In-memory only cache for Google OAuth access token (per security guidelines)
let cachedAccessToken: string | null = null;
let cachedUser: User | null = null;
const tokenListeners = new Set<(token: string | null) => void>();

function notifyTokenListeners(token: string | null) {
  tokenListeners.forEach((listener) => {
    try {
      listener(token);
    } catch {
      // Ignore listener errors
    }
  });
}

export function subscribeAccessToken(listener: (token: string | null) => void): () => void {
  tokenListeners.add(listener);
  return () => {
    tokenListeners.delete(listener);
  };
}

export function isPopupCancelledError(error: any): boolean {
  const code = String(error?.code || '');
  return (
    code === 'auth/popup-closed-by-user' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/user-cancelled'
  );
}

export function getGoogleAuthErrorMessage(error: any): string {
  const code = String(error?.code || '');
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
    case 'auth/user-cancelled':
      return 'Jendela login Google ditutup sebelum selesai. Silakan klik "Sign in with Google" kembali untuk melanjutkan.';
    case 'auth/popup-blocked':
      return 'Pop-up login Google diblokir oleh browser. Mohon izinkan pop-up untuk halaman ini lalu coba lagi.';
    case 'auth/unauthorized-domain':
      return 'Domain aplikasi belum diizinkan di konfigurasi Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Koneksi jaringan bermasalah saat menghubungi Google Sign-In. Periksa internet Anda lalu coba lagi.';
    default:
      return error?.message || 'Gagal masuk dengan akun Google. Silakan coba lagi.';
  }
}

// Initialize auth state listener. Call this on app load.
export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    cachedUser = user;
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!activeSignInPromise) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      notifyTokenListeners(null);
      if (onAuthFailure) onAuthFailure();
    }
  });
};

// Must be called from a button click or user interaction
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  if (activeSignInPromise) {
    return activeSignInPromise;
  }

  activeSignInPromise = (async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error('Token akses Google tidak diterima. Silakan coba login ulang.');
      }

      cachedAccessToken = credential.accessToken;
      cachedUser = result.user;
      notifyTokenListeners(cachedAccessToken);
      return { user: result.user, accessToken: cachedAccessToken };
    } catch (error: any) {
      if (isPopupCancelledError(error)) {
        // User closed/cancelled popup — handle gracefully without throwing console.error
        return null;
      }
      console.warn('Google sign-in warning:', error?.code || error?.message || error);
      throw new Error(getGoogleAuthErrorMessage(error));
    } finally {
      activeSignInPromise = null;
    }
  })();

  return activeSignInPromise;
};

export const setCachedAccessToken = (token: string | null) => {
  cachedAccessToken = token;
  notifyTokenListeners(token);
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const getCurrentGoogleUser = (): User | null => {
  return cachedUser ?? auth.currentUser;
};

export const logout = async () => {
  await auth.signOut();
  cachedAccessToken = null;
  cachedUser = null;
  notifyTokenListeners(null);
};
