import api from "@/lib/axios";
import ENDPOINTS from "@/api/endpoints";
import type { TaskWorkspace } from "../types/taskWorkspace";
import type {
  Task,
  CreateTaskRequest,
  UpdateTaskRequest,
} from "../types/task";

export async function getTasks(projectId: string) {
  const response = await api.get<Task[]>(
    ENDPOINTS.tasks.list(projectId)
  );

  return response.data;
}

export async function getTask(taskId: string) {
  const response = await api.get<Task>(
    ENDPOINTS.tasks.detail(taskId)
  );

  return response.data;
}

export async function createTask(
  projectId: string,
  data: CreateTaskRequest
) {
  const response = await api.post<Task>(
    ENDPOINTS.tasks.create(projectId),
    data
  );

  return response.data;
}

export async function updateTask(
  taskId: string,
  data: UpdateTaskRequest
) {
  const response = await api.put<Task>(
    ENDPOINTS.tasks.update(taskId),
    data
  );

  return response.data;
}

export async function deleteTask(
  projectId: string,
  taskId: string
) {
  await api.delete(
    ENDPOINTS.tasks.delete(projectId, taskId)
  );
}

export async function restoreTask(taskId: string) {
  const response = await api.post<Task>(
    ENDPOINTS.tasks.restore(taskId)
  );

  return response.data;
}

export async function archiveTask(taskId: string) {
  const response = await api.post<Task>(
    ENDPOINTS.tasks.archive(taskId)
  );

  return response.data;
}

export async function unarchiveTask(taskId: string) {
  const response = await api.post<Task>(
    ENDPOINTS.tasks.unarchive(taskId)
  );

  return response.data;
}

export async function getTaskWorkspace(taskId: string) {
  const response = await api.get<TaskWorkspace>(
    ENDPOINTS.tasks.workspace(taskId)
  );

  return response.data;
}

export async function getMyTasks() {
  const response = await api.get<Task[]>(
    ENDPOINTS.tasks.me()
  );

  return response.data;
}

export type TaskStep = "start" | "submit" | "approve" | "return";

export async function moveTask(taskId: string, step: TaskStep, text: string) {
  const body =
    step === "submit"
      ? { result: text }
      : step === "return"
        ? { feedback: text }
        : undefined;
  return (await api.post<Task>(`/tasks/${taskId}/${step}`, body)).data;
}
