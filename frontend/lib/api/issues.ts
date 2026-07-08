import { apiRequest } from "./client";
import type { IssueResponse, IssueStatus, IssuePriority } from "@/lib/types";

export interface CreateIssueData {
  title: string;
  description?: string;
  projectId: number;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: number;
}

export interface UpdateIssueData {
  title?: string;
  description?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: number;
}

export interface SearchIssuesParams {
  projectId: number;
  keyword?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assigneeId?: number;
}

export const issuesApi = {
  listByProject: (projectId: number) =>
    apiRequest<IssueResponse[]>(`/api/issues?projectId=${projectId}`),

  get: (id: number) => apiRequest<IssueResponse>(`/api/issues/${id}`),

  create: (data: CreateIssueData) =>
    apiRequest<IssueResponse>("/api/issues", { method: "POST", body: data }),

  update: (id: number, data: UpdateIssueData) =>
    apiRequest<IssueResponse>(`/api/issues/${id}`, { method: "PUT", body: data }),

  updateStatus: (id: number, status: IssueStatus) =>
    apiRequest<IssueResponse>(`/api/issues/${id}/status`, {
      method: "PATCH",
      body: { status },
    }),

  delete: (id: number) =>
    apiRequest<void>(`/api/issues/${id}`, { method: "DELETE" }),

  search: (params: SearchIssuesParams) => {
    const query = new URLSearchParams({ projectId: String(params.projectId) });
    if (params.keyword)   query.set("keyword",    params.keyword);
    if (params.status)    query.set("status",     params.status);
    if (params.priority)  query.set("priority",   params.priority);
    if (params.assigneeId) query.set("assigneeId", String(params.assigneeId));
    return apiRequest<IssueResponse[]>(`/api/issues/search?${query.toString()}`);
  },
};
