"use client";

import { Alert, Box, Button, Checkbox, Collapse, FormControlLabel, Stack, TextField, Typography } from "@mui/material";
import { Apple, Google, MailOutlined } from "@mui/icons-material";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { BackendMode, backendMode } from "@/lib/backend";
import { Finn } from "../Finn";
import { useAuth } from "../Providers";

const safeNext = (next: string | null) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/");

export const Welcome = () => {
  const t = useTranslations("welcome");
  const tc = useTranslations("common");
  const { client } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [agree, setAgree] = useState(false);
  const [tried, setTried] = useState(false);
  const [email, setEmail] = useState("");
  const [showEmail, setShowEmail] = useState(false);
  const [failed, setFailed] = useState(false);
  const blocked = tried && !agree;

  const go = async (signIn: () => Promise<unknown>) => {
    setTried(true);
    if (!agree) return;
    try {
      await signIn();
      router.push(next);
    } catch {
      setFailed(true);
    }
  };

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 420, mx: "auto", textAlign: "center", alignItems: "stretch", py: 4 }}>
      <Box sx={{ mx: "auto" }}><Finn size={110} /></Box>
      <Typography variant="h1" sx={{ fontSize: 28 }}>{t("title")}</Typography>
      <Button variant="contained" size="large" startIcon={<Apple />} onClick={() => go(() => client.signInWithApple())}>{t("apple")}</Button>
      <Button variant="outlined" size="large" startIcon={<Google />} onClick={() => go(() => client.signInWithGoogle())}>{t("google")}</Button>
      {backendMode === BackendMode.Mock && (
        <>
          <Button variant="outlined" size="large" startIcon={<MailOutlined />} onClick={() => setShowEmail(!showEmail)} aria-expanded={showEmail}>{t("email")}</Button>
          <Collapse in={showEmail}>
            {/* shortcut: mock-only email sign-in with no password field, add a password step before enabling email in Firebase mode */}
            <Stack component="form" spacing={1.5} onSubmit={(e) => { e.preventDefault(); void go(() => client.signInWithEmail(email, "demo")); }}>
              <TextField type="email" label={t("emailLabel")} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
              <Button type="submit" variant="contained">{t("submit")}</Button>
            </Stack>
          </Collapse>
        </>
      )}
      <FormControlLabel
        control={<Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} slotProps={{ input: { "aria-describedby": blocked ? "agree-error" : undefined } }} />}
        label={<Typography variant="body2">{t("agree")}</Typography>}
        sx={{ textAlign: "start" }}
      />
      {blocked && <Typography id="agree-error" role="alert" color="error" variant="body2">{t("agreeRequired")}</Typography>}
      {failed && <Alert severity="error">{tc("error")}</Alert>}
      <Button onClick={() => { setFailed(false); void client.continueAsGuest().then(() => router.push(next)).catch(() => setFailed(true)); }}>{t("guest")}</Button>
    </Stack>
  );
};
