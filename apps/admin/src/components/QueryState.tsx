import type { ReactNode } from "react";
import { errorMessage } from "@/lib/errorMessage";

type Props = {
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  isEmpty?: boolean;
  empty?: ReactNode;
  children: ReactNode;
};

export const QueryState = ({ isLoading, error, onRetry, isEmpty = false, empty, children }: Props) => {
  if (isLoading) return <p role="status" className="text-ink-muted">Loading…</p>;
  if (error) return (
    <div role="alert" className="rounded-2xl bg-danger-soft p-4 text-sm text-danger-ink">
      <p>{errorMessage(error)}</p>
      <button type="button" onClick={onRetry} className="mt-2 rounded-full border border-danger-ink px-4 py-1 font-semibold">Try again</button>
    </div>
  );
  if (isEmpty) return <p className="text-ink-muted">{empty}</p>;
  return children;
};
