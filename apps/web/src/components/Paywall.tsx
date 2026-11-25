"use client";

import { useState } from "react";
import { PLANS, annualSavingCents, formatMoney } from "@wayfin/core";
import { sessionActions, useAppDispatch } from "@wayfin/api";
import { Finn } from "./Finn";
import { Sheet } from "./Sheet";

export const PlanPicker = ({ onSubscribed }: { onSubscribed?: () => void }) => {
  const dispatch = useAppDispatch();
  const [plan, setPlan] = useState<"annual" | "monthly">("annual");
  const [busy, setBusy] = useState(false);
  const subscribe = async () => {
    setBusy(true);
    // Demo: mocked checkout. Production: Stripe Checkout session from a server action / Cloud Function.
    await new Promise((r) => setTimeout(r, 700));
    dispatch(sessionActions.setPlan(plan));
    setBusy(false);
    onSubscribed?.();
  };
  return (
    <div className="space-y-3">
      <fieldset className="space-y-3">
        <legend className="sr-only">Choose a plan</legend>
        {(["annual", "monthly"] as const).map((id) => (
          <label key={id} className={`relative flex cursor-pointer items-center justify-between rounded-2xl border-2 bg-surface px-4 py-4 ${plan === id ? "border-brand" : "border-line"}`}>
            <span className="flex items-center gap-3">
              <input type="radio" name="plan" checked={plan === id} onChange={() => setPlan(id)} className="accent-brand" />
              <span><span className="block font-semibold">{PLANS[id].label}</span>{id === "annual" && <span className="text-xs text-ink-muted">Only {formatMoney(Math.round(PLANS.annual.priceCents / 12) * 1)}/month</span>}</span>
            </span>
            <span className="font-semibold">{formatMoney(PLANS[id].priceCents)}<span className="text-xs font-normal text-ink-muted">/{id === "annual" ? "year" : "month"}</span></span>
            {id === "annual" && <span className="absolute -top-2.5 right-4 rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-ink">SAVE {formatMoney(annualSavingCents())}</span>}
          </label>
        ))}
      </fieldset>
      <button type="button" disabled={busy} onClick={subscribe} className="w-full rounded-full bg-brand py-3 font-semibold text-white disabled:opacity-60">{busy ? "Processing…" : "Subscribe now"}</button>
      <p className="text-center text-[11px] text-ink-muted">Demo checkout. No card is charged.</p>
    </div>
  );
};

export const Paywall = ({ open, onClose, savingCents, onSubscribed }: { open: boolean; onClose: () => void; savingCents: number; onSubscribed: () => void }) => (
  <Sheet open={open} onClose={onClose} label={`Save ${formatMoney(savingCents)} on this booking. Join and unlock member rates.`}>
    <div className="space-y-4 text-center">
      <div className="flex justify-end"><button type="button" onClick={onClose} aria-label="Close" className="text-xl text-ink-muted">×</button></div>
      <div className="mx-auto w-fit"><Finn size={72} /></div>
      <h2 className="text-xl font-semibold">Save {formatMoney(savingCents)} on this booking! Join and unlock member rates.</h2>
      <PlanPicker onSubscribed={onSubscribed} />
    </div>
  </Sheet>
);
