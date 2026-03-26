export type TaskPriority = "Low" | "Medium" | "High" | "Urgent";
export type TaskStatus = "Todo" | "InProgress" | "Done" | "Cancelled";

export interface Task {
  id: string;
  clientId?: string;
  clientName?: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate?: string;
  createdAt: string;
  assignedTo?: string;
}

export interface TaskListParams {
  clientId?: string;
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  page?: number;
  limit?: number;
}
