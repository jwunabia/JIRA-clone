"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { issuesApi } from "@/lib/api/issues";
import { commentsApi } from "@/lib/api/comments";
import { usersApi } from "@/lib/api/users";
import type { IssueResponse, CommentResponse, UserResponse, IssueStatus, IssuePriority } from "@/lib/types";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_LABELS, PRIORITY_COLORS } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Modal from "@/components/ui/Modal";
import EditIssueForm from "@/components/issues/EditIssueForm";

/**
 * Issue detail page.
 * Features:
 * - Full issue details
 * - Status workflow buttons (To Do → In Progress → Done)
 * - Edit issue (title, description, priority, assignee)
 * - Delete issue
 * - Comments section (add, edit own, delete own)
 */
export default function IssueDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const issueId = Number(params.id);

  const [issue, setIssue] = useState<IssueResponse | null>(null);
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showEditModal, setShowEditModal] = useState(false);

  async function loadData() {
    setIsLoading(true);
    try {
      const [issueData, commentsData, usersData] = await Promise.all([
        issuesApi.get(issueId),
        commentsApi.listByIssue(issueId),
        usersApi.list(),
      ]);
      setIssue(issueData);
      setComments(commentsData);
      setUsers(usersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadData(); }, [issueId]);

  async function handleStatusChange(newStatus: IssueStatus) {
    if (!issue) return;
    try {
      const updated = await issuesApi.updateStatus(issueId, newStatus);
      setIssue(updated);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this issue? This cannot be undone.")) return;
    try {
      await issuesApi.delete(issueId);
      router.push(`/projects/${issue?.projectId}`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete issue");
    }
  }

  function handleIssueUpdated(updated: IssueResponse) {
    setIssue(updated);
    setShowEditModal(false);
  }

  function handleCommentAdded(comment: CommentResponse) {
    setComments((prev) => [...prev, comment]);
  }

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3">{error}</div>
  );

  if (!issue) return null;

  return (
    <div>
      {/* Back link */}
      <div className="mb-2">
        <Link href={`/projects/${issue.projectId}`} className="text-sm text-blue-600 hover:underline">
          ← Back to {issue.projectKey}
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Issue header */}
          <div className="bg-white border rounded-lg p-6">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[issue.priority]}`}>
                  {PRIORITY_LABELS[issue.priority]}
                </span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[issue.status]}`}>
                  {STATUS_LABELS[issue.status]}
                </span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setShowEditModal(true)}>
                  Edit
                </Button>
                <Button size="sm" variant="danger" onClick={handleDelete}>
                  Delete
                </Button>
              </div>
            </div>

            <h1 className="text-2xl font-bold text-gray-900 mb-4">{issue.title}</h1>

            {issue.description ? (
              <p className="text-gray-700 whitespace-pre-wrap">{issue.description}</p>
            ) : (
              <p className="text-gray-400 italic">No description provided</p>
            )}
          </div>

          {/* Status workflow */}
          <div className="bg-white border rounded-lg p-6">
            <h2 className="font-semibold text-gray-900 mb-3">Change Status</h2>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={issue.status === "TO_DO" ? "primary" : "secondary"}
                onClick={() => handleStatusChange("TO_DO")}
                disabled={issue.status === "TO_DO"}
              >
                To Do
              </Button>
              <Button
                size="sm"
                variant={issue.status === "IN_PROGRESS" ? "primary" : "secondary"}
                onClick={() => handleStatusChange("IN_PROGRESS")}
                disabled={issue.status === "IN_PROGRESS"}
              >
                In Progress
              </Button>
              <Button
                size="sm"
                variant={issue.status === "DONE" ? "primary" : "secondary"}
                onClick={() => handleStatusChange("DONE")}
                disabled={issue.status === "DONE"}
              >
                Done
              </Button>
            </div>
          </div>

          {/* Comments */}
          <CommentsSection
            issueId={issueId}
            comments={comments}
            currentUser={currentUser}
            onCommentAdded={handleCommentAdded}
            onCommentDeleted={(id) => setComments((prev) => prev.filter((c) => c.id !== id))}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="bg-white border rounded-lg p-5 space-y-3">
            <div>
              <p className="text-xs text-gray-500 mb-1">Reporter</p>
              <p className="text-sm font-medium text-gray-900">{issue.reporter.name}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Assignee</p>
              <p className="text-sm font-medium text-gray-900">
                {issue.assignee?.name ?? "Unassigned"}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Created</p>
              <p className="text-sm text-gray-700">
                {new Date(issue.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Updated</p>
              <p className="text-sm text-gray-700">
                {new Date(issue.updatedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Issue">
        <EditIssueForm
          issue={issue}
          users={users}
          onSuccess={handleIssueUpdated}
          onCancel={() => setShowEditModal(false)}
        />
      </Modal>
    </div>
  );
}

// --- Comments Section Component ---

interface CommentsSectionProps {
  issueId: number;
  comments: CommentResponse[];
  currentUser: any;
  onCommentAdded: (comment: CommentResponse) => void;
  onCommentDeleted: (id: number) => void;
}

function CommentsSection({
  issueId,
  comments,
  currentUser,
  onCommentAdded,
  onCommentDeleted,
}: CommentsSectionProps) {
  const [body, setBody] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editBody, setEditBody] = useState("");

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;

    setIsPosting(true);
    try {
      const comment = await commentsApi.create({ issueId, body });
      onCommentAdded(comment);
      setBody("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to add comment");
    } finally {
      setIsPosting(false);
    }
  }

  async function handleEditComment(commentId: number) {
    if (!editBody.trim()) return;
    try {
      await commentsApi.update(commentId, { body: editBody });
      // Refresh the page to show updated comment
      window.location.reload();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update comment");
    }
  }

  async function handleDeleteComment(commentId: number) {
    if (!confirm("Delete this comment?")) return;
    try {
      await commentsApi.delete(commentId);
      onCommentDeleted(commentId);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete comment");
    }
  }

  return (
    <div className="bg-white border rounded-lg p-6">
      <h2 className="font-semibold text-gray-900 mb-4">
        Comments ({comments.length})
      </h2>

      {/* Comment list */}
      <div className="space-y-4 mb-6">
        {comments.map((comment) => {
          const isAuthor = currentUser?.id === comment.author.id;
          const isEditing = editingId === comment.id;

          return (
            <div key={comment.id} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-semibold shrink-0">
                {comment.author.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900">{comment.author.name}</span>
                  <span className="text-xs text-gray-500">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {isEditing ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      rows={2}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => handleEditComment(comment.id)}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.body}</p>
                    {isAuthor && (
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => {
                            setEditingId(comment.id);
                            setEditBody(comment.body);
                          }}
                          className="text-xs text-blue-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add comment form */}
      <form onSubmit={handleAddComment} className="space-y-3">
        <Textarea
          placeholder="Add a comment..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={3}
        />
        <Button type="submit" isLoading={isPosting} disabled={!body.trim()}>
          Add Comment
        </Button>
      </form>
    </div>
  );
}
