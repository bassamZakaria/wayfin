import { Link as MuiLink, type LinkProps } from "@mui/material";
import { useTranslations } from "next-intl";
import { supportWhatsApp } from "@/lib/backend";

export const SupportLink = ({ message, ...props }: { message: string } & Omit<LinkProps, "href" | "children">) => {
  const t = useTranslations("hotel");
  return <MuiLink href={supportWhatsApp(message)} target="_blank" rel="noopener" {...props}>{t("whatsapp")}</MuiLink>;
};
