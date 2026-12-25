import api from "@/lib/axios";
import ENDPOINTS from "@/api/endpoints";

import type {
  Notification,
  NotificationPreferences,
  NotificationPreferencesUpdate,
} from "../types/notification";

export async function getNotificationPreferences() {
  const response = await api.get<NotificationPreferences>(
    "/notifications/preferences",
  );
  return response.data;
}

export async function updateNotificationPreferences(
  updates: NotificationPreferencesUpdate,
) {
  const response = await api.patch<NotificationPreferences>(
    "/notifications/preferences",
    updates,
  );
  return response.data;
}

export async function getNotifications() {
  const response = await api.get<Notification[]>(ENDPOINTS.notifications.list);
  return response.data;
}

export async function markNotificationRead(notificationId: string) {
  const response = await api.post<Notification>(ENDPOINTS.notifications.read(notificationId));
  return response.data;
}

export async function markAllNotificationsRead() {
  const response = await api.post<Notification[]>(ENDPOINTS.notifications.readAll);
  return response.data;
}

export async function deleteNotification(notificationId: string) {
  await api.delete(ENDPOINTS.notifications.delete(notificationId));
}
