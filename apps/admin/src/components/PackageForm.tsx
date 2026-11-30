"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useAdminHotelsQuery, useAdminSavePackageMutation } from "@wayfin/api";
import { CurrencyCode, PackageExtra, TravelPackageRecord } from "@wayfin/types";
import { errorMessage } from "@/lib/errorMessage";

const EXTRA_LABEL: Record<PackageExtra, string> = {
  [PackageExtra.AirportTransfer]: "Airport transfer",
  [PackageExtra.Breakfast]: "Breakfast",
  [PackageExtra.VisaHelp]: "Visa help",
  [PackageExtra.CityTour]: "City tour",
};
const URL_SAFE_ID = /^[a-z0-9-]+$/;
const input = "mt-1 w-full rounded-xl border border-line px-3 py-2 aria-invalid:border-danger";

const blank = (): TravelPackageRecord => ({
  id: "", destinationId: "", hotelId: "", title: { en: "", ar: "" }, summary: { en: "", ar: "" }, nights: 3, extras: [],
  priceTotal: 0, publicTotal: 0, currency: CurrencyCode.enum.USD, image: "", validFrom: new Date().toISOString().slice(0, 10), validTo: "",
});

type Errors = Record<string, string>;

const Field = ({ name, label, error, children }: { name: string; label: string; error?: string; children: ReactNode }) => (
  <div className="text-sm">
    <label htmlFor={name}>{label}</label>
    {children}
    {error && <p id={`${name}-error`} className="mt-1 text-danger">{error}</p>}
  </div>
);

const validate = (draft: TravelPackageRecord, isNew: boolean, takenIds: string[]): { errors: Errors; record?: TravelPackageRecord } => {
  const errors: Errors = {};
  const parsed = TravelPackageRecord.safeParse(draft);
  if (!parsed.success) for (const issue of parsed.error.issues) errors[issue.path[0] === "destinationId" ? "hotelId" : issue.path.join(".")] ??= issue.message;
  if (errors.hotelId) errors.hotelId = "Choose a hotel";
  if (isNew && !URL_SAFE_ID.test(draft.id)) errors.id ??= "Use lowercase letters, numbers and dashes only";
  if (isNew && takenIds.includes(draft.id)) errors.id = "A package with this id already exists";
  return parsed.success && Object.keys(errors).length === 0 ? { errors, record: parsed.data } : { errors };
};

export const PackageForm = ({ initial, takenIds = [] }: { initial?: TravelPackageRecord; takenIds?: string[] }) => {
  const router = useRouter();
  const isNew = !initial;
  const hotels = useAdminHotelsQuery();
  const [save, { isLoading: saving }] = useAdminSavePackageMutation();
  const [draft, setDraft] = useState<TravelPackageRecord>(() => structuredClone(initial ?? blank()));
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string>();

  const field = (name: string) => ({
    id: name, name, "aria-invalid": name in errors, "aria-describedby": name in errors ? `${name}-error` : undefined,
  });

  const onSubmit = async () => {
    const { errors: next, record } = validate(draft, isNew, takenIds);
    setErrors(next);
    setFailure(undefined);
    if (!record) {
      const first = Object.keys(next)[0];
      if (first) document.getElementById(first)?.focus();
      return;
    }
    try {
      await save(record).unwrap();
      router.push("/packages");
    } catch (e) {
      setFailure(errorMessage(e));
    }
  };

  const errorCount = Object.keys(errors).length;
  return (
    <form className="max-w-2xl space-y-4" noValidate onSubmit={(e) => { e.preventDefault(); void onSubmit(); }}>
      <h1 className="text-2xl font-semibold">{isNew ? "New package" : `Edit ${initial.title.en}`}</h1>
      <div role="alert" className="text-sm text-danger empty:hidden">
        {errorCount > 0 && `Fix ${errorCount} ${errorCount === 1 ? "field" : "fields"} below.`}
        {failure && `Not saved. ${failure}`}
      </div>
      <Field name="id" error={errors["id"]} label="Package id (used in the URL)">
        <input {...field("id")} value={draft.id} readOnly={!isNew} onChange={(e) => setDraft({ ...draft, id: e.target.value.trim() })} className={`${input} read-only:bg-canvas`} />
      </Field>
      <Field name="hotelId" error={errors["hotelId"]} label="Hotel">
        <select {...field("hotelId")} value={draft.hotelId} onChange={(e) => {
          const hotel = hotels.data?.find((h) => h.id === e.target.value);
          setDraft({ ...draft, hotelId: e.target.value, destinationId: hotel?.destinationId ?? "" });
        }} className={input}>
          <option value="">{hotels.isLoading ? "Loading hotels…" : "Choose a hotel"}</option>
          {hotels.data?.map((h) => <option key={h.id} value={h.id}>{h.name} ({h.destinationId})</option>)}
        </select>
      </Field>
      {hotels.error && <p className="text-sm text-danger">Hotels could not load. {errorMessage(hotels.error)}</p>}
      <div className="grid gap-4 md:grid-cols-2">
        <Field name="title.en" error={errors["title.en"]} label="Title (English)"><input {...field("title.en")} value={draft.title.en} onChange={(e) => setDraft({ ...draft, title: { ...draft.title, en: e.target.value } })} className={input} /></Field>
        <Field name="title.ar" error={errors["title.ar"]} label="Title (Arabic)"><input {...field("title.ar")} lang="ar" dir="rtl" value={draft.title.ar} onChange={(e) => setDraft({ ...draft, title: { ...draft.title, ar: e.target.value } })} className={input} /></Field>
        <Field name="summary.en" error={errors["summary.en"]} label="Summary (English)"><textarea {...field("summary.en")} rows={3} value={draft.summary.en} onChange={(e) => setDraft({ ...draft, summary: { ...draft.summary, en: e.target.value } })} className={input} /></Field>
        <Field name="summary.ar" error={errors["summary.ar"]} label="Summary (Arabic)"><textarea {...field("summary.ar")} lang="ar" dir="rtl" rows={3} value={draft.summary.ar} onChange={(e) => setDraft({ ...draft, summary: { ...draft.summary, ar: e.target.value } })} className={input} /></Field>
        <Field name="nights" error={errors["nights"]} label="Nights"><input {...field("nights")} type="number" min={1} value={draft.nights} onChange={(e) => setDraft({ ...draft, nights: Number(e.target.value) })} className={input} /></Field>
        <Field name="currency" error={errors["currency"]} label="Currency">
          <select {...field("currency")} value={draft.currency} onChange={(e) => { const c = CurrencyCode.safeParse(e.target.value); if (c.success) setDraft({ ...draft, currency: c.data }); }} className={input}>
            {CurrencyCode.options.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field name="priceTotal" error={errors["priceTotal"]} label="Member total (cents)"><input {...field("priceTotal")} type="number" min={1} value={draft.priceTotal} onChange={(e) => setDraft({ ...draft, priceTotal: Number(e.target.value) })} className={input} /></Field>
        <Field name="publicTotal" error={errors["publicTotal"]} label="Public total (cents)"><input {...field("publicTotal")} type="number" min={1} value={draft.publicTotal} onChange={(e) => setDraft({ ...draft, publicTotal: Number(e.target.value) })} className={input} /></Field>
        <Field name="validFrom" error={errors["validFrom"]} label="Valid from"><input {...field("validFrom")} type="date" value={draft.validFrom} onChange={(e) => setDraft({ ...draft, validFrom: e.target.value })} className={input} /></Field>
        <Field name="validTo" error={errors["validTo"]} label="Valid to"><input {...field("validTo")} type="date" value={draft.validTo} onChange={(e) => setDraft({ ...draft, validTo: e.target.value })} className={input} /></Field>
      </div>
      <Field name="image" error={errors["image"]} label="Image URL"><input {...field("image")} type="url" value={draft.image} onChange={(e) => setDraft({ ...draft, image: e.target.value })} className={input} /></Field>
      <fieldset className="text-sm"><legend className="font-semibold">Extras</legend>
        <div className="mt-2 flex flex-wrap gap-4">{Object.values(PackageExtra).map((x) => (
          <label key={x} className="flex items-center gap-2"><input type="checkbox" checked={draft.extras.includes(x)} onChange={(e) => setDraft({ ...draft, extras: e.target.checked ? [...draft.extras, x] : draft.extras.filter((y) => y !== x) })} />{EXTRA_LABEL[x]}</label>
        ))}</div>
      </fieldset>
      <div className="flex gap-3">
        <button type="submit" disabled={saving} className="rounded-full bg-brand px-6 py-2 font-semibold text-white disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
        <button type="button" onClick={() => router.push("/packages")} className="rounded-full border border-line px-6 py-2">Cancel</button>
      </div>
    </form>
  );
};
