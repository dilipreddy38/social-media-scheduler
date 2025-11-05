// src/services/authService.ts
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "../services/firebaseClient"; // adjust path
import type { User } from "firebase/auth";

/**
 * authService: centralizes Google sign-in (with calendar scope),
 * token storage and token validation.
 *
 * NOTE: access tokens from Google expire (usually ~3600s). In a frontend-only app
 * we cannot obtain refresh tokens safely without a backend (server-side OAuth).
 * This service stores the access token and an estimated expiry timestamp (now + 55 minutes).
 */

const STORAGE_KEY = "googleAccessToken";
const STORAGE_EXPIRY_KEY = "googleAccessTokenExpiry";

/**
 * Save token + expiry (ms since epoch)
 */
const saveToken = (token: string, expiresInSeconds = 3500) => {
  try {
    localStorage.setItem(STORAGE_KEY, token);
    const expiry = Date.now() + expiresInSeconds * 1000;
    localStorage.setItem(STORAGE_EXPIRY_KEY, String(expiry));
  } catch (err) {
    console.warn("Failed to save token to localStorage", err);
  }
};

const clearToken = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_EXPIRY_KEY);
  } catch (err) {
    console.warn("Failed to clear token from localStorage", err);
  }
};

export const authService = {
  /**
   * Sign in with Google (requests calendar scope) and persist the returned access token.
   * Returns { user, accessToken } or throws.
   */
  async loginWithGoogleAndSaveToken(): Promise<{ user: User; accessToken: string | null }> {
    const provider = new GoogleAuthProvider();
    // request calendar scope up front to avoid asking twice later
    provider.addScope("https://www.googleapis.com/auth/calendar.events");

    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // credentialFromResult may be null in some setups; we cast to any safely
      const credential = GoogleAuthProvider.credentialFromResult(result) as any | null;
      const accessToken = credential?.accessToken ?? null;

      if (accessToken) {
        // We don't have a reliable expiry value from credential in all envs,
        // so store an estimated expiry (eg 3500s = ~58 minutes). Frontend-only
        // cannot get refresh tokens safely; server-side recommended for long-lived tokens.
        saveToken(accessToken, 3500);
      } else {
        // If no access token, clear stored token just in case
        clearToken();
      }

      return { user, accessToken };
    } catch (err) {
      // bubble the error (caller can decide how to show to user)
      clearToken();
      throw err;
    }
  },

  /**
   * Check token validity and return token if valid. If expired, returns null.
   */
  getStoredToken(): string | null {
    try {
      const token = localStorage.getItem(STORAGE_KEY);
      const expiryStr = localStorage.getItem(STORAGE_EXPIRY_KEY);
      if (!token || !expiryStr) return null;
      const expiry = Number(expiryStr);
      if (Number.isNaN(expiry)) return null;
      if (Date.now() > expiry) {
        // expired
        clearToken();
        return null;
      }
      return token;
    } catch (err) {
      console.warn("Failed to read stored token:", err);
      return null;
    }
  },

  /**
   * Force clear token (e.g. sign out).
   */
  clearStoredToken: clearToken,

  /**
   * Sign out from Firebase and clear saved token.
   */
  async signOutAll() {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn("Error signing out:", err);
    } finally {
      clearToken();
    }
  },

  /**
   * Try to ensure there is a valid token:
   * - if stored token exists and valid -> return it
   * - otherwise, returns null (caller may call loginWithGoogleAndSaveToken to request consent)
   *
   * IMPORTANT: We DO NOT automatically open popups here. That should only happen
   * when triggered by a user gesture (button click).
   */
  ensureToken(): string | null {
    return this.getStoredToken();
  },
};
