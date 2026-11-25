"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useHotelQuery, useUpsertHotelMutation } from "@wayfin/api";
import { Hotel } from "@wayfin/types";

export default function EditHotel() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data } = useHotelQuery(id);
  const [save, { isLoading }] = useUpsertHotelMutation();
  const [draft, setDraft] = useState<Hotel | null>(null);
  const [error, setError] = useState<string>();
  useEffect(() => { if (data) setDraft(structuredClone(data)); }, [data]);
  if (!draft) return <p>Loading…</p>;

  const onSave = async () => {
    const parsed = Hotel.safeParse(draft);
    if (!parsed.success) return setError(parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    await save(parsed.data).unwrap();
    router.push("/hotels");
  };

  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold">Edit {data?.name}</h1>
      <label className="block text-sm">Name<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" /></label>
      <label className="block text-sm">Stars<input type="number" min={1} max={5} value={draft.stars} onChange={(e) => setDraft({ ...draft, stars: Number(e.target.value) })} className="mt-1 w-24 rounded-xl border border-line px-3 py-2" /></label>
      <label className="block text-sm">Address<input value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" /></label>
      <label className="block text-sm">About<textarea rows={4} value={draft.about} onChange={(e) => setDraft({ ...draft, about: e.target.value })} className="mt-1 w-full rounded-xl border border-line px-3 py-2" /></label>
      <fieldset className="space-y-2"><legend className="text-sm font-semibold">Rooms and rates (USD cents per night)</legend>
        {draft.rooms.map((r, i) => (
          <div key={r.id} className="grid grid-cols-4 gap-2 rounded-xl bg-surface p-3 text-sm">
            <span className="col-span-4 font-medium">{r.name}</span>
            <label>Public<input type="number" value={r.publicNightly} onChange={(e) => { const rooms = [...draft.rooms]; rooms[i] = { ...r, publicNightly: Number(e.target.value) }; setDraft({ ...draft, rooms }); }} className="w-full rounded border border-line px-2 py-1" /></label>
            <label>Member<input type="number" value={r.memberNightly} onChange={(e) => { const rooms = [...draft.rooms]; rooms[i] = { ...r, memberNightly: Number(e.target.value) }; setDraft({ ...draft, rooms }); }} className="w-full rounded border border-line px-2 py-1" /></label>
            <label className="flex items-end gap-2"><input type="checkbox" checked={r.refundable} onChange={(e) => { const rooms = [...draft.rooms]; rooms[i] = { ...r, refundable: e.target.checked }; setDraft({ ...draft, rooms }); }} />Refundable</label>
          </div>
        ))}
      </fieldset>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button disabled={isLoading} onClick={onSave} className="rounded-full bg-brand px-6 py-2 font-semibold text-white disabled:opacity-50">{isLoading ? "Saving…" : "Save"}</button>
    </div>
  );
}
