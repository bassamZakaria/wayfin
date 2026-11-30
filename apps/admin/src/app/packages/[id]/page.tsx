"use client";

import { useParams } from "next/navigation";
import { useAdminPackageQuery } from "@wayfin/api";
import { PackageForm } from "@/components/PackageForm";
import { QueryState } from "@/components/QueryState";

export default function EditPackage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error, refetch } = useAdminPackageQuery(id);
  return (
    <QueryState isLoading={isLoading} error={error} onRetry={refetch}>
      {data && <PackageForm key={data.id} initial={data} />}
    </QueryState>
  );
}
