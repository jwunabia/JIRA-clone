"use client";

import { useState } from "react";
import { issuesApi } from "@/lib/api/issues";
import type { IssueResponse, UserResponse, IssuePriority, IssueStatus } from "@/lib/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";

interface EditIssueFormProps {
  issue: IssueResponse;
  users: UserResponse[];
  onSuccess: (issue: IssueResponse) => void;
  onCancel: () => void;
}

/**
 * Edit form for updating an existing issue.
 * Pre-fills all fields with current values.
 */
export default function EditIssueForm({ issue, users, onSuccess, onCancel }: EditIssueFormProps) {
  const [title, setTitle] = useState(issue.title);
  const [description, setDescription] = useState(issue.description ?? "");
  const [status, setStatus] = useState<IssueStatus>(issue.status);
  const [priority, setPriority] = useState<IssuePriority>(issue.priority);
  const [assigneeId, setAssigneeId] = useState(issue.assignee ? String(issue.assignee.id) : "");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const updated = await issuesApi.update(issue.id, {
        title,
        description,
        status,
        priority,
        assigneeId: assigneeId ? Number(assigneeId) : undefined,
      });
      onSuccess(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update issue");
    } finally {
      setIsLoading(false);
    }
  }

  const statusOptions = [
    { value: "TO_DO",       label: "To Do" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "DONE",        label: "Done" },
  ];

  const priorityOptions = [
    { value: "LOW",    label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH",   label: "High" },
  ];

  const assigneeOptions = [
    { value: "", label: "Unassigned" },
    ...users.map((u) => ({ value: String(u.id), label: u.name })),
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="title"
        label="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <Textarea
        id="description"
        label="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={4}
      />

      <div className="grid grid-cols-2 gap-3">
        <Select
          id="status"
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as IssueStatus)}
          options={statusOptions}
        />
        <Select
          id="priority"
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as IssuePriority)}
          options={priorityOptions}
        />
      </div>

      <Select
        id="assignee"
        label="Assignee"
        value={assigneeId}
        onChange={(e) => setAssigneeId(e.target.value)}
        options={assigneeOptions}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isLoading}>
          Save Changes
        </Button>
      </div>
    </form>
  );
}
