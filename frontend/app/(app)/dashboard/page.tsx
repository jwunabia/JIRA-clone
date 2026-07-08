"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { dashboardApi } from "@/lib/api/dashboard";
import type { DashboardResponse } from "@/lib/types";
import { STATUS_LABELS, STATUS_COLORS, PRIORITY_COLORS } from "@/lib/types";
import PageHeader from "@/components/layout/PageHeader";

/**
 * Dashboard page — shows issue counts by status and the 10 most recent issues.
 */
export default function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    dashboardApi.get()
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingState />;
  if (error)     return <ErrorState message={error} />;
  if (!data)     return null;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Overview of all issues across your projects"
      />

      {/* Status summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="To Do"       value={data.todoCount}       color="bg-gray-500" />
        <StatCard label="In Progress" value={data.inProgressCount} color="bg-blue-500" />
        <StatCard label="Done"        value={data.doneCount}       color="bg-green-500" />
        <StatCard label="Total"       value={data.totalIssues}     color="bg-purple-500" />
      </div>

      {/* Recent issues */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Recent Issues</h2>
        </div>

        {data.recentIssues.length === 0 ? (
          <p className="px-6 py-8 text-sm text-gray-500 text-center">
            No issues yet. Create a project and add your first issue!
          </p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {data.recentIssues.map((issue) => (
              <li key={issue.id}>
                <Link
                  href={`/issues/${issue.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  {/* Priority dot */}
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${PRIORITY_COLORS[issue.priority]}`}>
                    {issue.priority}
                  </span>

                  {/* Title + project */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{issue.title}</p>
                    <p className="text-xs text-gray-500">
                      {issue.projectKey} · {issue.assignee?.name ?? "Unassigned"}
                    </p>
                  </div>

                  {/* Status badge */}
                  <span className={`hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[issue.status]}`}>
                    {STATUS_LABELS[issue.status]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

// --- Sub-components ---

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border p-6">
      <div className={`w-10 h-10 rounded-full ${color} flex items-center justify-center mb-3`}>
        <span className="text-white text-lg font-bold">{value}</span>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-600">{label}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-6 py-4">
      Error: {message}
    </div>
  );
}
