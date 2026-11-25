"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Bottom sheet on mobile, centred dialog on desktop. Native <dialog> gives focus trap + Esc. */
export const Sheet = ({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) => {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-label={label} onClose={onClose} onCancel={onClose}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-[28px] bg-canvas p-5 backdrop:bg-ink/40 backdrop:backdrop-blur-sm md:m-auto md:max-w-lg md:rounded-[28px]">
      {children}
    </dialog>
  );
};
