import { Accordion, AccordionDetails, AccordionSummary, Stack, Typography } from "@mui/material";
import { ExpandMore } from "@mui/icons-material";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { getContent } from "@wayfin/backend";
import { PageSlug } from "@wayfin/types";
import { asLocale, routing } from "@/i18n/routing";

type Props = { params: Promise<{ locale: string; slug: string }> };
export const revalidate = 3600;

const asSlug = (s: string) => Object.values(PageSlug).find((v) => v === s);

export const generateStaticParams = () => routing.locales.flatMap((locale) => Object.values(PageSlug).map((slug) => ({ locale, slug })));

export const generateMetadata = async ({ params }: Props) => {
  const { locale, slug } = await params;
  const s = asSlug(slug);
  const page = s ? await getContent().getPage(s, asLocale(locale)) : null;
  return page ? { title: page.title, description: page.intro, alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `/${l}/info/${slug}`])) } } : {};
};

export default async function InfoPage({ params }: Props) {
  const { locale: raw, slug } = await params;
  const locale = asLocale(raw);
  setRequestLocale(locale);
  const s = asSlug(slug);
  const page = s ? await getContent().getPage(s, locale) : null;
  if (!page) notFound();
  const faq = s === PageSlug.Faq;
  const jsonLd = faq ? { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: page.sections.map((q) => ({ "@type": "Question", name: q.heading, acceptedAnswer: { "@type": "Answer", text: q.body } })) } : null;
  return (
    <Stack spacing={3} sx={{ maxWidth: 760 }}>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />}
      <Typography variant="h1" sx={{ fontSize: 32 }}>{page.title}</Typography>
      <Typography color="text.secondary" sx={{ fontSize: 18 }}>{page.intro}</Typography>
      {faq ? (
        <div>
          {page.sections.map((q) => (
            <Accordion key={q.heading} disableGutters variant="outlined" sx={{ "&:not(:last-of-type)": { borderBottom: 0 } }}>
              <AccordionSummary expandIcon={<ExpandMore />}><Typography component="h2" sx={{ fontWeight: 600 }}>{q.heading}</Typography></AccordionSummary>
              <AccordionDetails><Typography color="text.secondary">{q.body}</Typography></AccordionDetails>
            </Accordion>
          ))}
        </div>
      ) : (
        page.sections.map((sec) => (
          <section key={sec.heading}>
            <Typography variant="h2" sx={{ mb: 1 }}>{sec.heading}</Typography>
            <Typography color="text.secondary">{sec.body}</Typography>
          </section>
        ))
      )}
    </Stack>
  );
}
