"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { projectsApi } from "@/lib/api/projects";
import type { ProjectResponse } from "@/lib/types";
import PageHeader from "@/components/layout/PageHeader";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import CreateProjectForm from "@/components/projects/CreateProjectForm";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<ProjectResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  function loadProjects() {
    setIsLoading(true);
    projectsApi.list()
      .then(setProjects)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }

  useEffect(() => { loadProjects(); }, []);

  function handleProjectCreated(project: ProjectResponse) {
    setProjects((prev) => [project, ...prev]);
    setShowCreateModal(false);
  }

  if (isLoading) return (
    <div className="flex items-center justify-center h-64">
      <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Projects"
        description="All projects in your workspace"
        action={
          <Button onClick={() => setShowCreateModal(true)}>
            + New Project
          </Button>
        }
      />

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {projects.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-lg border">
          <p className="text-gray-500 mb-4">No projects yet</p>
          <Button onClick={() => setShowCreateModal(true)}>Create your first project</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create Project"
      >
        <CreateProjectForm onSuccess={handleProjectCreated} />
      </Modal>
    </div>
  );
}

function ProjectCard({ project }: { project: ProjectResponse }) {
  const isArchived = project.status === "ARCHIVED";

  return (
    <Link
      href={`/projects/${project.id}`}
      className="block bg-white border rounded-lg p-5 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-2">
        <span className="inline-block px-2 py-0.5 text-xs font-bold text-blue-700 bg-blue-100 rounded">
          {project.key}
        </span>
        {isArchived && (
          <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">Archived</span>
        )}
      </div>

      <h3 className="font-semibold text-gray-900 text-base mb-1">{project.name}</h3>

      {project.description && (
        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{project.description}</p>
      )}

      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>{project.issueCount} issue{project.issueCount !== 1 ? "s" : ""}</span>
        <span>by {project.owner.name}</span>
      </div>
    </Link>
  );
}
