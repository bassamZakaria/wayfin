import { Alert, Button } from "@mui/material";
import { useTranslations } from "next-intl";

export const ErrorRetry = ({ onRetry, message, disabled }: { onRetry: () => void; message?: string; disabled?: boolean }) => {
  const t = useTranslations("common");
  return <Alert severity="error" action={<Button color="inherit" size="small" onClick={onRetry} disabled={disabled}>{t("retry")}</Button>}>{message ?? t("error")}</Alert>;
};
