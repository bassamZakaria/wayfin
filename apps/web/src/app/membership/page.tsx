"use client";

import { useAppSelector } from "@wayfin/api";
import { PlanPicker } from "@/components/Paywall";

export default function MembershipPage() {
  const plan = useAppSelector((s) => s.session.plan);
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-semibold">Membership</h1>
      <p className="mt-6 text-center font-semibold">{plan === "free" ? "You're on the Free plan" : `You're a ${plan} member 🎉`}</p>
      <p className="mb-6 text-center text-sm text-ink-muted">{plan === "free" ? "Subscribe to unlock member prices and savings on every booking." : "Member prices are unlocked on every hotel."}</p>
      {plan === "free" && <><h2 className="mb-1 font-semibold">Become a member</h2><p className="mb-4 text-sm text-ink-muted">Get access to member deals on every stay.</p><PlanPicker /></>}
    </div>
  );
}
