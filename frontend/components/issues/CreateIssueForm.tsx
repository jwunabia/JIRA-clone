"use client";

import { useEffect, useState } from "react";
import { issuesApi } from "@/lib/api/issues";
import { usersApi } from "@/lib/api/users";
import type { IssueResponse, UserResponse, IssuePriority } from "@/lib/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Select from "@/components/ui/Select";

interface CreateIssueFormProps {
  projectId: number;
  onSuccess: (issue: IssueResponse) => void;
}

export default function CreateIssueForm({ projectId, onSuccess }: CreateIssueFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<IssuePriority>("MEDIUM");
  const [assigneeId, setAssigneeId] = useState<string>("");
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    usersApi.list().then(setUsers).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const issue = await issuesApi.create({
        title,
        description,
        priority,
        projectId,
        assigneeId: assigneeId ? Number(assigneeId) : undefined,
      });
      onSuccess(issue);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create issue");
    } finally {
      setIsLoading(false);
    }
  }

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
        placeholder="Brief description of the issue"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <Textarea
        id="description"
        label="Description (optional)"
        placeholder="More details..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />

      <div className="grid grid-cols-2 gap-3">
        <Select
          id="priority"
          label="Priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as IssuePriority)}
          options={priorityOptions}
        />

        <Select
          id="assignee"
          label="Assignee"
          value={assigneeId}
          onChange={(e) => setAssigneeId(e.target.value)}
          options={assigneeOptions}
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button type="submit" isLoading={isLoading}>
          Create Issue
        </Button>
      </div>
    </form>
  );
}
