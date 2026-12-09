import type { VisitorNotificationPayload } from "../types";

export interface VisitorNotificationPort {
  notifyVisitor(visitor: VisitorNotificationPayload, referrer?: string): Promise<void>;
}
