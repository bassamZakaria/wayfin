"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home", icon: "⌂" },
  { href: "/trips", label: "My Trips", icon: "✈" },
  { href: "/profile", label: "Profile", icon: "◉" },
];

/** Floating bottom tab bar on small screens, top nav on desktop. */
export const Nav = () => {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-4 z-30 mx-auto w-fit rounded-full bg-surface/90 px-2 py-1 shadow-lg backdrop-blur md:static md:mx-0 md:mb-0 md:w-auto md:rounded-none md:bg-transparent md:shadow-none">
      <ul className="flex gap-1">
        {TABS.map((t) => {
          const active = t.href === "/" ? path === "/" : path.startsWith(t.href);
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center rounded-full px-5 py-1.5 text-xs md:flex-row md:gap-2 md:text-sm ${active ? "bg-brand-soft text-brand-dark font-semibold" : "text-ink-muted hover:text-ink"}`}>
                <span aria-hidden="true" className="text-lg leading-none">{t.icon}</span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
