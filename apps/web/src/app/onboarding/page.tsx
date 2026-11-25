"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { sessionActions, useAppDispatch, useAppSelector } from "@wayfin/api";
import { SAVINGS_BY_STAY, formatMoney, personaFor } from "@wayfin/core";
import { reviews } from "@wayfin/seed";
import type { CurrencyCode, QuizAnswers } from "@wayfin/types";
import { Finn, FinnSays } from "@/components/Finn";

const COUNTRIES = ["Egypt", "Saudi Arabia", "United Arab Emirates", "Jordan", "Kuwait", "Qatar", "Morocco", "Lebanon", "Turkey", "United Kingdom", "Germany", "France", "United States"];
const CURRENCIES: { code: CurrencyCode; label: string }[] = [{ code: "USD", label: "US Dollar" }, { code: "EUR", label: "Euro" }, { code: "AED", label: "UAE Dirham" }, { code: "EGP", label: "Egyptian Pound" }];
const FREQ: [NonNullable<QuizAnswers["frequency"]>, string][] = [["yearly-or-less", "Once a year or less"], ["2-3", "2–3 times a year"], ["4-6", "4–6 times a year"], ["6-plus", "6+ times a year"], ["monthly", "Around once a month"], ["more-than-monthly", "More than once a month"]];
const AGE: [NonNullable<QuizAnswers["age"]>, string][] = [["18-28", "18–28"], ["29-44", "29–44"], ["45-60", "45–60"], ["61-plus", "61+"]];
const STYLE: [NonNullable<QuizAnswers["style"]>, string][] = [["five-star", "Five-star or boutique"], ["four-star", "Solid four-star"], ["three-star", "Three-star, clean and simple"], ["varies", "It varies"]];

const Choice = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button type="button" role="radio" aria-checked={on} onClick={onClick} className={`flex w-full items-center justify-between rounded-2xl border-2 bg-surface px-4 py-3 text-left text-sm ${on ? "border-brand" : "border-transparent"}`}>
    {children}<span aria-hidden="true">{on ? "●" : "○"}</span>
  </button>
);

export default function Onboarding() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const quiz = useAppSelector((s) => s.session.quiz);
  const [step, setStep] = useState(0);
  const [country, setCountry] = useState("");
  const answer = (a: Partial<QuizAnswers>) => dispatch(sessionActions.answerQuiz(a));
  const persona = useMemo(() => personaFor(quiz), [quiz]);
  const maxSave = SAVINGS_BY_STAY.at(-1)!.cents;

  const steps: { say: string; body: React.ReactNode; ready: boolean; cta?: string }[] = [
    { say: "Hi there, I'm Finn. Ready to find better hotel prices?", body: <div className="grid place-items-center py-10"><Finn size={160} /></div>, ready: true, cta: "Ready" },
    { say: "What's your nationality?", ready: !!quiz.nationality, body: (
      <div role="radiogroup" className="space-y-2">
        <input aria-label="Search countries" placeholder="Search countries" value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-xl border border-line px-3 py-2" />
        {COUNTRIES.filter((c) => c.toLowerCase().includes(country.toLowerCase())).map((c) => <Choice key={c} on={quiz.nationality === c} onClick={() => answer({ nationality: c })}>{c}</Choice>)}
      </div>) },
    { say: quiz.currency ? `${CURRENCIES.find((c) => c.code === quiz.currency)?.label} it is. That's what you'll see from here.` : "What currency do you use?", ready: !!quiz.currency, body: (
      <div role="radiogroup" className="space-y-2">{CURRENCIES.map((c) => <Choice key={c.code} on={quiz.currency === c.code} onClick={() => answer({ currency: c.code })}>{c.label}</Choice>)}</div>) },
    { say: "Here's what members save, depending on how they travel.", ready: true, cta: "Sounds good", body: (
      <ul className="space-y-3">{SAVINGS_BY_STAY.map((s) => (
        <li key={s.label} className="grid grid-cols-[110px_1fr_70px] items-center gap-3 text-sm">
          <span>{s.label}</span>
          <span className="h-2.5 rounded-full bg-line"><span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(6, Math.sqrt(s.cents / maxSave) * 100)}%` }} /></span>
          <span className="text-right font-semibold">{formatMoney(s.cents, quiz.currency)}{s.label.startsWith("Always") ? "+" : ""}</span>
        </li>))}</ul>) },
    { say: "How often do you travel?", ready: !!quiz.frequency, body: <div role="radiogroup" className="space-y-2">{FREQ.map(([k, l]) => <Choice key={k} on={quiz.frequency === k} onClick={() => answer({ frequency: k })}>{l}</Choice>)}</div> },
    { say: "How old are you?", ready: !!quiz.age, body: <div role="radiogroup" className="space-y-2">{AGE.map(([k, l]) => <Choice key={k} on={quiz.age === k} onClick={() => answer({ age: k })}>{l}</Choice>)}</div> },
    { say: persona ? `You travel more than ${persona.percentile}% of people your age.` : "Nice.", ready: true, cta: "Sounds good", body: persona && (
      <div className="space-y-4 text-center">
        <svg viewBox="0 0 200 80" className="mx-auto w-full max-w-xs" aria-hidden="true"><path d="M0 78 C60 78 70 4 100 4 S140 78 200 78" fill="none" stroke="currentColor" className="text-brand" strokeWidth="2" /><line x1={persona.percentile * 2} x2={persona.percentile * 2} y1="0" y2="80" stroke="#F4A259" strokeWidth="2" /></svg>
        <p className="text-4xl font-bold">{persona.percentile}%</p>
        <p className="text-sm text-ink-muted">That makes you</p>
        <p className="mx-auto w-fit rounded-2xl bg-brand px-5 py-2 text-lg font-semibold text-white">{persona.title}</p>
      </div>) },
    { say: "And what kind of hotel do you usually go for?", ready: !!quiz.style, body: <div role="radiogroup" className="space-y-2">{STYLE.map(([k, l]) => <Choice key={k} on={quiz.style === k} onClick={() => answer({ style: k })}>{l}</Choice>)}</div> },
    { say: "Loved by real people.", ready: true, body: (
      <ul className="space-y-3">{reviews.map((r) => <li key={r.name} className="rounded-2xl bg-surface p-4 text-sm"><p className="font-semibold">{r.name} <span className="text-star">{"★".repeat(r.stars)}</span></p><p className="mt-1 text-ink-muted">{r.text}</p></li>)}</ul>) },
  ];

  const s = steps[step]!;
  const last = step === steps.length - 1;
  const next = () => { if (last) { dispatch(sessionActions.finishOnboarding()); router.push("/"); } else setStep(step + 1); };

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-4 flex items-center gap-3">
        <button type="button" aria-label="Back" disabled={step === 0} onClick={() => setStep(step - 1)} className="disabled:opacity-30">‹</button>
        <div className="h-1.5 flex-1 rounded-full bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={step + 1}>
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <button type="button" onClick={() => { dispatch(sessionActions.finishOnboarding()); router.push("/"); }} className="text-xs text-ink-muted">Skip</button>
      </div>
      {step > 0 && <div className="mb-4"><FinnSays>{s.say}</FinnSays></div>}
      {step === 0 && <p className="mb-2 text-center text-lg">{s.say}</p>}
      {s.body}
      <button type="button" disabled={!s.ready} onClick={next} className="mt-6 w-full rounded-full bg-brand py-3 font-semibold text-white disabled:opacity-40">{s.cta ?? (last ? "Start exploring" : "Next")}</button>
    </div>
  );
}
