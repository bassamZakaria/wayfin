import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["", "/search?dest=ist&in=2027-03-10&out=2027-03-14&a=2&c=0&r=1", "/hotels/galata-courtyard-suites?in=2027-03-10&out=2027-03-14&a=2&c=0&r=1", "/packages", "/info/faq", "/destinations/ist"];

for (const path of pages) {
  test(`no WCAG 2.2 AA violations on ${path || "/"}`, async ({ page }, info) => {
    await page.goto(`/${info.project.metadata.locale}${path}`);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude("nextjs-portal").analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(", ")}`)).toEqual([]);
  });
}
