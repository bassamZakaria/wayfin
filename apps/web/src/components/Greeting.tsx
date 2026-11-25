"use client";

import { Typography } from "@mui/material";
import { useTranslations } from "next-intl";
import { useAuth } from "./Providers";

export const Greeting = () => {
  const t = useTranslations("home");
  const { user } = useAuth();
  return <Typography color="text.secondary">{user?.displayName ? t("hello", { name: user.displayName }) : t("helloGuest")}</Typography>;
};
