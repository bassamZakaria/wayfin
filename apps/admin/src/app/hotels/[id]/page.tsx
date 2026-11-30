"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAdminHotelQuery, useAdminSaveHotelMutation } from "@wayfin/api";
import { Hotel, type Room } from "@wayfin/types";
import { QueryState } from "@/components/QueryState";
import { errorMessage } from "@/lib/errorMessage";

const input = "mt-1 w-full rounded-xl border border-line px-3 py-2";

export default function EditHotel() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading, error: loadError, refetch } = useAdminHotelQuery(id);
  const [save, { isLoading: saving }] = useAdminSaveHotelMutation();
  const [draft, setDraft] = useState<Hotel | null>(null);
  const [error, setError] = useState<string>();
  const alertRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (data) setDraft(structuredClone(data)); }, [data]);
  useEffect(() => { if (error) alertRef.current?.focus(); }, [error]);

  const setRoom = (i: number, patch: Partial<Room>) => setDraft((d) => d && { ...d, rooms: d.rooms.map((r, j) => (j === i ? { ...r, ...patch } : r)) });

  const onSave = async () => {
    const parsed = Hotel.safeParse(draft);
    if (!parsed.success) return setError(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    setError(undefined);
    try {
      await save(parsed.data).unwrap();
      router.push("/hotels");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <QueryState isLoading={isLoading || (!!data && !draft)} error={loadError} onRetry={refetch}>
      {draft && (
        <form className="max-w-2xl space-y-4" onSubmit={(e) => { e.preventDefault(); void onSave(); }} noValidate>
          <h1 className="text-2xl font-semibold">Edit {data?.name}</h1>
          <label className="block text-sm">Name<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={input} /></label>
          <label className="block text-sm">Stars<input type="number" min={1} max={5} value={draft.stars} onChange={(e) => setDraft({ ...draft, stars: Number(e.target.value) })} className="mt-1 w-24 rounded-xl border border-line px-3 py-2" /></label>
          <label className="block text-sm">Address<input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} className={input} /></label>
          <label className="block text-sm">About<textarea rows={4} value={draft.about} onChange={(e) => setDraft({ ...draft, about: e.target.value })} className={input} /></label>
          <fieldset className="space-y-2"><legend className="text-sm font-semibold">Rooms and rates (USD cents per night)</legend>
            {draft.rooms.map((r, i) => (
              <fieldset key={r.id} className="grid grid-cols-4 gap-2 rounded-xl bg-surface p-3 text-sm">
                <legend className="sr-only">{r.name}</legend>
                <span aria-hidden className="col-span-4 font-medium">{r.name}</span>
                <label>Public<input type="number" min={1} value={r.publicNightly} onChange={(e) => setRoom(i, { publicNightly: Number(e.target.value) })} className="w-full rounded border border-line px-2 py-1" /></label>
                <label>Member<input type="number" min={1} value={r.memberNightly} onChange={(e) => setRoom(i, { memberNightly: Number(e.target.value) })} className="w-full rounded border border-line px-2 py-1" /></label>
                <label className="flex items-end gap-2"><input type="checkbox" checked={r.refundable} onChange={(e) => setRoom(i, { refundable: e.target.checked })} />Refundable</label>
              </fieldset>
            ))}
          </fieldset>
          {error && <p ref={alertRef} tabIndex={-1} role="alert" className="text-sm text-danger">{error}</p>}
          <button type="submit" disabled={saving} className="rounded-full bg-brand px-6 py-2 font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
        </form>
      )}
    </QueryState>
  );
}
