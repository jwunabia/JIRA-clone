/**
 * TypeScript types that mirror the backend DTOs.
 * Always update these when you change the backend response shapes.
 */

// --- Auth ---

export interface UserResponse {
  id: number;
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

// --- Projects ---

export type ProjectStatus = "ACTIVE" | "ARCHIVED";

export interface ProjectResponse {
  id: number;
  name: string;
  description?: string;
  key: string;
  status: ProjectStatus;
  owner: UserResponse;
  issueCount: number;
  createdAt: string;
  updatedAt: string;
}

// --- Issues ---

export type IssueStatus = "TO_DO" | "IN_PROGRESS" | "DONE";
export type IssuePriority = "LOW" | "MEDIUM" | "HIGH";

export interface IssueResponse {
  id: number;
  title: string;
  description?: string;
  status: IssueStatus;
  priority: IssuePriority;
  projectId: number;
  projectName: string;
  projectKey: string;
  reporter: UserResponse;
  assignee?: UserResponse;
  commentCount: number;
  createdAt: string;
  updatedAt: string;
}

// --- Comments ---

export interface CommentResponse {
  id: number;
  body: string;
  issueId: number;
  author: UserResponse;
  createdAt: string;
  updatedAt: string;
}

// --- Dashboard ---

export interface DashboardResponse {
  todoCount: number;
  inProgressCount: number;
  doneCount: number;
  totalIssues: number;
  recentIssues: IssueResponse[];
}

// --- Generic API Response wrapper ---
// Matches the backend ApiResponse<T> shape

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// --- Display helpers ---

export const STATUS_LABELS: Record<IssueStatus, string> = {
  TO_DO: "To Do",
  IN_PROGRESS: "In Progress",
  DONE: "Done",
};

export const PRIORITY_LABELS: Record<IssuePriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

export const STATUS_COLORS: Record<IssueStatus, string> = {
  TO_DO: "bg-gray-100 text-gray-700",
  IN_PROGRESS: "bg-blue-100 text-blue-700",
  DONE: "bg-green-100 text-green-700",
};

export const PRIORITY_COLORS: Record<IssuePriority, string> = {
  LOW: "bg-gray-100 text-gray-600",
  MEDIUM: "bg-yellow-100 text-yellow-700",
  HIGH: "bg-red-100 text-red-700",
};
