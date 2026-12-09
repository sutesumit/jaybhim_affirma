import type { LikeNotificationPayload } from "../types";

export interface LikeNotificationPort {
  notifyLike(like: LikeNotificationPayload): Promise<void>;
}
