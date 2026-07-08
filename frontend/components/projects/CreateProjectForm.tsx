"use client";

import { useState } from "react";
import { projectsApi } from "@/lib/api/projects";
import type { ProjectResponse } from "@/lib/types";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";

interface CreateProjectFormProps {
  onSuccess: (project: ProjectResponse) => void;
}

export default function CreateProjectForm({ onSuccess }: CreateProjectFormProps) {
  const [name, setName] = useState("");
  const [key, setKey] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const project = await projectsApi.create({ name, key: key.toUpperCase(), description });
      onSuccess(project);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="name"
        label="Project Name"
        placeholder="Website Redesign"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <Input
        id="key"
        label="Project Key"
        placeholder="WEB (2-10 uppercase letters)"
        value={key}
        onChange={(e) => setKey(e.target.value.toUpperCase())}
        pattern="[A-Z]{2,10}"
        maxLength={10}
        required
      />

      <Textarea
        id="description"
        label="Description (optional)"
        placeholder="What is this project about?"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={3}
      />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-2 justify-end pt-2">
        <Button type="submit" isLoading={isLoading}>
          Create Project
        </Button>
      </div>
    </form>
  );
}
