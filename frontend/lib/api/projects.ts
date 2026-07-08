import { apiRequest } from "./client";
import type { ProjectResponse } from "@/lib/types";

export interface CreateProjectData {
  name: string;
  description?: string;
  key: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string;
  status?: "ACTIVE" | "ARCHIVED";
}

export const projectsApi = {
  list: () => apiRequest<ProjectResponse[]>("/api/projects"),

  get: (id: number) => apiRequest<ProjectResponse>(`/api/projects/${id}`),

  create: (data: CreateProjectData) =>
    apiRequest<ProjectResponse>("/api/projects", { method: "POST", body: data }),

  update: (id: number, data: UpdateProjectData) =>
    apiRequest<ProjectResponse>(`/api/projects/${id}`, { method: "PUT", body: data }),

  archive: (id: number) =>
    apiRequest<void>(`/api/projects/${id}/archive`, { method: "PATCH" }),
};
