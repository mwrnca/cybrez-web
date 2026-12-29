import { SITE, SITE_PAGES, type SitePage } from "./site.ts";

const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

/** Title, description and sharing tags for the top of one page. */
export function headTags(page: SitePage): string {
  const url = SITE.url + page.path;
  const meta = (key: "name" | "property", name: string, content: string) =>
    `<meta ${key}="${name}" content="${escape(content)}" />`;
  return [
    `<title>${escape(page.title)}</title>`,
    meta("name", "description", page.description),
    ...(page.draft ? [meta("name", "robots", "noindex")] : []),
    `<link rel="canonical" href="${escape(url)}" />`,
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", SITE.name),
    meta("property", "og:title", page.title),
    meta("property", "og:description", page.description),
    meta("property", "og:url", url),
    meta("property", "og:image", `${SITE.url}/og-image.png`),
    meta("property", "og:image:width", "1200"),
    meta("property", "og:image:height", "630"),
    meta("property", "og:image:alt", "CYBREZ. One login to run your organization."),
    meta("name", "twitter:card", "summary_large_image"),
  ].join("\n    ");
}

export function sitemapXml(): string {
  const urls = SITE_PAGES.filter((page) => !page.draft)
    .map((page) => `  <url><loc>${escape(SITE.url + page.path)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function robotsTxt(): string {
  return `User-agent: *
Disallow: /dashboard
Disallow: /invitations/
Disallow: /t/
Disallow: /o/
Disallow: /stay/
Disallow: /h/

Sitemap: ${SITE.url}/sitemap.xml
`;
}
