import type { Task, TaskListParams, TaskStatus } from "../types";
import { buildQueryString } from "@/shared/utils/queryBuilder";
import type { AxiosRequestConfig } from "axios";

export const useTasksRepository = () => {
  const { $api } = useNuxtApp();

  const getTasks = async (
    params?: TaskListParams,
    config?: AxiosRequestConfig,
  ): Promise<{ items: Task[]; total: number }> => {
    const query = params ? buildQueryString(params) : {};
    return $api.get("/tasks", { params: query, ...config });
  };

  const getTaskById = async (
    id: string,
    config?: AxiosRequestConfig,
  ): Promise<Task> => {
    return $api.get<Task>(`/tasks/${id}`, config);
  };

  const createTask = async (
    data: Partial<Task>,
    config?: AxiosRequestConfig,
  ): Promise<Task> => {
    return $api.post<Task>("/tasks", data, config);
  };

  const updateTask = async (
    id: string,
    data: Partial<Task>,
    config?: AxiosRequestConfig,
  ): Promise<Task> => {
    return $api.patch<Task>(`/tasks/${id}`, data, config);
  };

  const updateStatus = async (
    id: string,
    status: TaskStatus,
    config?: AxiosRequestConfig,
  ): Promise<Task> => {
    return $api.patch<Task>(`/tasks/${id}/status`, { status }, config);
  };

  const deleteTask = async (
    id: string,
    config?: AxiosRequestConfig,
  ): Promise<void> => {
    return $api.delete(`/tasks/${id}`, config);
  };

  return {
    getTasks,
    getTaskById,
    createTask,
    updateTask,
    updateStatus,
    deleteTask,
  };
};

// Export alias for backward compatibility
export const tasksRepository = useTasksRepository();
