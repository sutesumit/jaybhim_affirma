import type { StoryNotificationPayload, StoryEditNotificationPayload, StoryDeleteNotificationPayload } from "../types";

export interface StoryNotificationPort {
  notifyStory(story: StoryNotificationPayload): Promise<void>;
  notifyStoryEdit(story: StoryEditNotificationPayload): Promise<void>;
  notifyStoryDelete(story: StoryDeleteNotificationPayload): Promise<void>;
}
