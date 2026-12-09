import type { AuthOtpVerifiedPayload, AuthLogoutPayload } from "../types";

export interface AuthNotificationPort {
  notifyOtpVerified(auth: AuthOtpVerifiedPayload): Promise<void>;
  notifyLogout(auth: AuthLogoutPayload): Promise<void>;
}
