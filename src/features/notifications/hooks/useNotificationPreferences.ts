import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../api/notificationsApi";
import type { NotificationPreferencesUpdate } from "../types/notification";

const queryKey = ["notification-preferences"];

export function useNotificationPreferences() {
  return useQuery({
    queryKey,
    queryFn: getNotificationPreferences,
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updates: NotificationPreferencesUpdate) =>
      updateNotificationPreferences(updates),
    onSuccess: (preferences) => {
      queryClient.setQueryData(queryKey, preferences);
    },
  });
}
