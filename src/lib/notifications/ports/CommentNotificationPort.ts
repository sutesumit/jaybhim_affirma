import type { CommentNotificationPayload, CommentEditNotificationPayload } from "../types";

export interface CommentNotificationPort {
  notifyComment(comment: CommentNotificationPayload): Promise<void>;
  notifyCommentEdit(comment: CommentEditNotificationPayload): Promise<void>;
}
