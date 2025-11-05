// src/hooks/useGoogleCalendarFirebase.ts
import { useCallback } from "react";
import { authService } from "../services/authService";

/**
 * Hook to add events using a stored Google OAuth access token.
 * It does not perform sign-in popups itself; caller should call authService.loginWithGoogleAndSaveToken()
 * when user clicks "Sign in with Google".
 */
export const useGoogleCalendarFirebase = () => {
  const getGoogleAccessToken = useCallback((): string | null => {
    return authService.ensureToken();
  }, []);

  const addEventWithFirebaseToken = useCallback(
    async (
      accessToken: string,
      event: {
        summary: string;
        description?: string;
        start: { dateTime: string; timeZone: string };
        end: { dateTime: string; timeZone: string };
      }
    ) => {
      const endpoint = "https://www.googleapis.com/calendar/v3/calendars/primary/events";

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event), //  directly pass event
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Google Calendar API error: ${res.status} ${text}`);
      }

      return res.json();
    },
    []
  );


  return { getGoogleAccessToken, addEventWithFirebaseToken };
};
