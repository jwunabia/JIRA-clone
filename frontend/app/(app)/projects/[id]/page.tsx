"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { projectsApi } from "@/lib/api/projects";
import { issuesApi } from "@/lib/api/issues";
import type { ProjectResponse, IssueResponse } from "@/lib/types";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_COLORS } from "@/lib/types";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import CreateIssueForm from "@/components/issues/CreateIssueForm";
import IssueFilters from "@/components/issues/IssueFilters";
import type { SearchIssuesParams } from "@/lib/api/issues";

/**
 * Project detail page showing the list of issues.
 * Includes issue creation modal and filter bar.
 */
export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = Number(params.id);

  const [project, setProject] = useState<ProjectResponse | null>(null);
  const [issues, setIssues] = useState<IssueResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function loadData() {
    setIsLoading(true);
    try {
      const [projectData, issueData] = await Promise.all([
        projectsApi.get(projectId),
        issuesApi.listByProject(projectId),
      ]);
      setProject(projectData);
      setIssues(issueData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => { loadData(); }, [projectId]);

  async function handleSearch(params: SearchIssuesParams) {
    try {
      const results = await issuesApi.search(params);
      setIssues(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    }
  }

  function handleIssueCreated(issue: IssueResponse) {
    setIssues((prev) => [issue, ...prev]);
    setShowCreateModal(false);
  }

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3">{error}</div>
  );

  if (!project) return null;

  return (
    <div>
      <div className="mb-1">
        <Link href="/projects" className="text-sm text-blue-600 hover:underline">
          ← Projects
        </Link>
      </div>

      <PageHeader
        title={project.name}
        description={`${project.key} · ${project.issueCount} issues`}
        action={
          project.status === "ACTIVE" ? (
            <Button onClick={() => setShowCreateModal(true)}>+ New Issue</Button>
          ) : (
            <span className="text-sm text-gray-400 bg-gray-100 px-3 py-2 rounded">Archived</span>
          )
        }
      />

      {/* Search + filter bar */}
      <IssueFilters
        projectId={projectId}
        onSearch={handleSearch}
        onReset={loadData}
      />

      {/* Issue list */}
      {issues.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border">
          <p className="text-gray-500 mb-4">No issues found</p>
          {project.status === "ACTIVE" && (
            <Button onClick={() => setShowCreateModal(true)}>Create first issue</Button>
          )}
        </div>
      ) : (
        <div className="bg-white border rounded-lg overflow-hidden">
          <ul className="divide-y divide-gray-100">
            {issues.map((issue) => (
              <IssueRow key={issue.id} issue={issue} />
            ))}
          </ul>
        </div>
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Issue"
      >
        <CreateIssueForm projectId={projectId} onSuccess={handleIssueCreated} />
      </Modal>
    </div>
  );
}

function IssueRow({ issue }: { issue: IssueResponse }) {
  return (
    <li>
      <Link
        href={`/issues/${issue.id}`}
        className="flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50 transition-colors"
      >
        <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[issue.priority]}`}>
          {issue.priority}
        </span>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-900 truncate">{issue.title}</p>
          <p className="text-xs text-gray-500">
            {issue.assignee?.name ?? "Unassigned"} ·{" "}
            {new Date(issue.createdAt).toLocaleDateString()}
          </p>
        </div>

        <span className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[issue.status]}`}>
          {STATUS_LABELS[issue.status]}
        </span>

        {issue.commentCount > 0 && (
          <span className="shrink-0 text-xs text-gray-400 flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3v-3z" />
            </svg>
            {issue.commentCount}
          </span>
        )}
      </Link>
    </li>
  );
}
