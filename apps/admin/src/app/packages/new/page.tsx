"use client";

import { useAdminPackagesQuery } from "@wayfin/api";
import { PackageForm } from "@/components/PackageForm";
import { QueryState } from "@/components/QueryState";

export default function NewPackage() {
  const { data = [], isLoading, error, refetch } = useAdminPackagesQuery();
  return (
    <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
      <PackageForm takenIds={data.map((p) => p.id)} />
    </QueryState>
  );
}
