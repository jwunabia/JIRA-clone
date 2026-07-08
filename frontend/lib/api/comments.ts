import { apiRequest } from "./client";
import type { CommentResponse } from "@/lib/types";

export interface CreateCommentData {
  body: string;
  issueId: number;
}

export interface UpdateCommentData {
  body: string;
}

export const commentsApi = {
  listByIssue: (issueId: number) =>
    apiRequest<CommentResponse[]>(`/api/comments?issueId=${issueId}`),

  create: (data: CreateCommentData) =>
    apiRequest<CommentResponse>("/api/comments", { method: "POST", body: data }),

  update: (id: number, data: UpdateCommentData) =>
    apiRequest<CommentResponse>(`/api/comments/${id}`, { method: "PUT", body: data }),

  delete: (id: number) =>
    apiRequest<void>(`/api/comments/${id}`, { method: "DELETE" }),
};
