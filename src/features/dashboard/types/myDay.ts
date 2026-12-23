import type { Notification } from "@/features/notifications/types/notification";

export interface MyDayTask {
  public_id: string;
  title: string;
  status: string;
  due_date: string | null;
  project_public_id: string;
}

export interface MyDayClass {
  public_id: string;
  course_name: string;
  room_name: string;
  start_time: string;
  end_time: string;
}

export interface MyDayData {
  today: string;
  overdue_tasks: MyDayTask[];
  tasks_due_today: MyDayTask[];
  classes_today: MyDayClass[];
  unread_notifications: Notification[];
}
