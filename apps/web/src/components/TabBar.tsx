"use client";

import { radius } from "@wayfin/ui";
import { BottomNavigation, BottomNavigationAction, Paper } from "@mui/material";
import { HomeOutlined, LuggageOutlined, PersonOutlined } from "@mui/icons-material";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const TABS = [
  { href: "/profile", key: "profile", icon: <PersonOutlined /> },
  { href: "/trips", key: "trips", icon: <LuggageOutlined /> },
  { href: "/", key: "home", icon: <HomeOutlined /> },
] as const;
const ORDER = [...TABS].reverse();

export const TabBar = () => {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const active = TABS.find((tab) => tab.href === "/" ? pathname === "/" : pathname.startsWith(tab.href))?.href ?? false;
  return (
    <Paper
      component="nav"
      aria-label={t("mainNav")}
      elevation={6}
      sx={{ display: { md: "none" }, position: "fixed", bottom: 12, insetInline: 16, borderRadius: `${radius.pill}px`, overflow: "hidden", zIndex: 10 }}
    >
      <BottomNavigation showLabels value={active} sx={{ bgcolor: "background.paper" }}>
        {ORDER.map((tab) => (
          <BottomNavigationAction key={tab.href} value={tab.href} label={t(tab.key)} icon={tab.icon} component={Link} href={tab.href} aria-current={active === tab.href ? "page" : undefined} />
        ))}
      </BottomNavigation>
    </Paper>
  );
};
