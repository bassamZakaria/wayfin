"use client";

import Image from "next/image";
import { useState } from "react";
import { searchActions, useAppDispatch } from "@wayfin/api";
import type { Destination } from "@wayfin/types";
import { useAuth } from "@/components/Providers";
import { SearchWizard } from "@/components/SearchWizard";

const flag = (cc: string) => String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)));

export const HomeHero = ({ destinations }: { destinations: Destination[] }) => {
  const { user } = useAuth();
  const dispatch = useAppDispatch();
  const [open, setOpen] = useState(false);
  const name = user && !user.isAnonymous ? user.displayName ?? "traveller" : "Guest";

  return (
    <>
      <p className="text-sm text-ink-muted">Welcome back</p>
      <p className="font-medium">{name}</p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight md:text-4xl">Where do you want to go?</h1>
      <button type="button" onClick={() => setOpen(true)} aria-label="Find a hotel or destination"
        className="mt-4 flex w-full items-center gap-2 rounded-2xl bg-surface px-4 py-3 text-left text-sm text-ink-muted shadow-sm">
        <span aria-hidden="true">⌕</span> Find a hotel or destination
      </button>

      <h2 className="mb-3 mt-8 font-semibold">Trending destinations</h2>
      <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {destinations.map((d, i) => (
          <li key={d.id} className="relative w-[78%] shrink-0 snap-center overflow-hidden rounded-[22px] md:w-[30%]">
            <Image src={d.imageUrl} alt={`${d.city}, ${d.country}`} width={450} height={600} priority={i < 2} className="aspect-[3/4] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            <span className="absolute left-3 top-3 rounded-full bg-ink/40 px-2 py-0.5 text-xs text-white backdrop-blur">{flag(d.countryCode)} {d.country}</span>
            <div className="absolute bottom-4 left-4">
              <p className="text-xl font-semibold text-white">{d.city}</p>
              <button type="button" onClick={() => { dispatch(searchActions.setWhere({ id: d.id, label: d.city })); setOpen(true); }}
                className="mt-2 rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">Explore →</button>
            </div>
          </li>
        ))}
      </ul>
      <SearchWizard open={open} onClose={() => setOpen(false)} />
    </>
  );
};
