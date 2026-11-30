"use client";

import { useAdminMembersQuery } from "@wayfin/api";
import { Plan } from "@wayfin/types";
import { QueryState } from "@/components/QueryState";

const PLAN_LABEL: Record<Plan, string> = { [Plan.enum.free]: "Free", [Plan.enum.monthly]: "Monthly", [Plan.enum.annual]: "Annual" };

export default function Members() {
  const { data = [], isLoading, error, refetch } = useAdminMembersQuery();
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Members</h1>
      <QueryState isLoading={isLoading} error={error} onRetry={refetch} isEmpty={data.length === 0} empty="No members yet. People appear here after they sign in on the web app.">
        <table className="w-full rounded-2xl bg-surface text-left text-sm shadow-sm">
          <thead className="bg-canvas text-xs uppercase text-ink-muted"><tr><th className="p-3">Name</th><th>Email</th><th>Plan</th><th>Renews</th><th>Currency</th><th>Admin</th></tr></thead>
          <tbody className="divide-y divide-line">{data.map((m) => (
            <tr key={m.uid}>
              <td className="p-3 font-medium">{m.fullName}</td><td>{m.email ?? "—"}</td><td>{PLAN_LABEL[m.plan]}</td>
              <td>{m.planRenewsAt?.slice(0, 10) ?? "—"}</td><td>{m.currency}</td><td>{m.isAdmin ? "Yes" : "No"}</td>
            </tr>
          ))}</tbody>
        </table>
      </QueryState>
    </>
  );
}
