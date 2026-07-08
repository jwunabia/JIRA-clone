"use client";

import { useState } from "react";
import type { IssueStatus, IssuePriority } from "@/lib/types";
import type { SearchIssuesParams } from "@/lib/api/issues";
import Button from "@/components/ui/Button";
import Select from "@/components/ui/Select";

interface IssueFiltersProps {
  projectId: number;
  onSearch: (params: SearchIssuesParams) => void;
  onReset: () => void;
}

/**
 * Search + filter bar for the issue list.
 * Filters: keyword, status, priority.
 */
export default function IssueFilters({ projectId, onSearch, onReset }: IssueFiltersProps) {
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<string>("");
  const [priority, setPriority] = useState<string>("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    onSearch({
      projectId,
      keyword: keyword || undefined,
      status:   status   ? (status   as IssueStatus)   : undefined,
      priority: priority ? (priority as IssuePriority) : undefined,
    });
  }

  function handleReset() {
    setKeyword("");
    setStatus("");
    setPriority("");
    onReset();
  }

  const statusOptions = [
    { value: "",           label: "All Statuses" },
    { value: "TO_DO",      label: "To Do" },
    { value: "IN_PROGRESS", label: "In Progress" },
    { value: "DONE",       label: "Done" },
  ];

  const priorityOptions = [
    { value: "",       label: "All Priorities" },
    { value: "LOW",    label: "Low" },
    { value: "MEDIUM", label: "Medium" },
    { value: "HIGH",   label: "High" },
  ];

  return (
    <form onSubmit={handleSearch} className="flex flex-wrap gap-3 mb-4">
      <input
        type="text"
        placeholder="Search by title..."
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        className="flex-1 min-w-[180px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      <Select
        options={statusOptions}
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="w-36"
      />

      <Select
        options={priorityOptions}
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        className="w-36"
      />

      <Button type="submit" variant="secondary" size="md">
        Search
      </Button>

      <Button type="button" variant="ghost" size="md" onClick={handleReset}>
        Reset
      </Button>
    </form>
  );
}
