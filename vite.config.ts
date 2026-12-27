import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

import { headTags, robotsTxt, sitemapXml } from "./src/config/seo.ts";
import { findSitePage, SITE_PAGES } from "./src/config/site.ts";

const HEAD = "<!-- page-head -->";

/**
 * Apps that show a link preview, such as WhatsApp, do not run our code. So the
 * build makes one small HTML file per public page, each with its own title.
 */
function publicPages(): Plugin {
  const home = findSitePage("/")!;
  return {
    name: "cybrez-public-pages",
    transformIndexHtml: {
      order: "pre",
      // While developing there is only one HTML file, for every address.
      handler: (html, context) =>
        context.server ? html.replace(HEAD, headTags(home)) : html,
    },
    generateBundle: {
      order: "post",
      handler(_options, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset") return;
        const template = String(index.source);
        if (!template.includes(HEAD)) this.error(`index.html needs ${HEAD}`);
        for (const page of SITE_PAGES) {
          const source = template.replace(HEAD, headTags(page));
          if (page.path === "/") index.source = source;
          else {
            this.emitFile({
              type: "asset",
              fileName: `${page.path.slice(1)}/index.html`,
              source,
            });
          }
        }
        this.emitFile({
          type: "asset",
          fileName: "sitemap.xml",
          source: sitemapXml(),
        });
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source: robotsTxt(),
        });
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), publicPages()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
