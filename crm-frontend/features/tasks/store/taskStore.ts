import { defineStore } from "pinia";
import { tasksRepository } from "../api/tasksRepository";
import type { Task, TaskListParams, TaskStatus } from "../types";

export const useTaskStore = defineStore("tasks", () => {
  // ── State ────────────────────────────────────────
  const tasks = ref<Task[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const total = ref(0);

  // AbortController for request cancellation
  let fetchController: AbortController | null = null;
  
  // ── Getters ──────────────────────────────────────
  const pendingTasks = computed(() => tasks.value.filter(t => t.status !== 'Done' && t.status !== 'Cancelled'));
  const completedTasks = computed(() => tasks.value.filter(t => t.status === 'Done'));

  // ── Actions ──────────────────────────────────────
  async function fetchTasks(params?: TaskListParams) {
    fetchController?.abort();
    fetchController = new AbortController();

    loading.value = true;
    error.value = null;
    try {
      const response = await tasksRepository.getTasks(params, { signal: fetchController.signal });
      tasks.value = response.items;
      total.value = response.total;
    } catch (err: any) {
      if (err.name === 'AbortError' || err.message === 'canceled') return;
      error.value = err.message || "Failed to fetch tasks";
    } finally {
      if (fetchController?.signal.aborted === false) {
        loading.value = false;
      }
    }
  }

  async function createTask(data: Partial<Task>) {
    loading.value = true;
    try {
      const newTask = await tasksRepository.createTask(data);
      tasks.value.unshift(newTask);
      return newTask;
    } catch (err: any) {
      error.value = err.message || "Failed to create task";
      throw err;
    } finally {
      loading.value = false;
    }
  }

  async function updateTaskStatus(id: string, status: TaskStatus) {
    try {
      const updatedTask = await tasksRepository.updateStatus(id, status);
      const index = tasks.value.findIndex(t => t.id === id);
      if (index !== -1) {
        tasks.value[index] = updatedTask;
      }
    } catch (err: any) {
      error.value = err.message || "Failed to update task status";
      throw err;
    }
  }

  async function deleteTask(id: string) {
    try {
      await tasksRepository.deleteTask(id);
      tasks.value = tasks.value.filter(t => t.id !== id);
    } catch (err: any) {
      error.value = err.message || "Failed to delete task";
      throw err;
    }
  }

  return {
    tasks,
    loading,
    error,
    total,
    pendingTasks,
    completedTasks,
    fetchTasks,
    createTask,
    updateTaskStatus,
    deleteTask,
  };
});
