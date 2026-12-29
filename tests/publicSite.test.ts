import assert from "node:assert/strict";
import { after, before, test } from "node:test";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ComponentType } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router-dom";
import { createServer, type ViteDevServer } from "vite";

import { headTags, robotsTxt, sitemapXml } from "../src/config/seo.ts";
import { findSitePage, SITE, SITE_PAGES } from "../src/config/site.ts";

// Vite turns the real pages into something Node can run. Nothing is sent to
// the backend, and no browser is needed.
let server: ViteDevServer;
let open: (path: string, signedIn?: boolean) => Promise<string>;

before(async () => {
  // The app remembers its layout in the browser. Node has no browser storage.
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: () => null, setItem() {}, removeItem() {} },
  });
  server = await createServer({
    appType: "custom",
    logLevel: "error",
    optimizeDeps: { noDiscovery: true },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  });
  const { default: AppRoutes } = (await server.ssrLoadModule(
    "/src/routes/AppRoutes.tsx",
  )) as { default: ComponentType };
  const { AuthContext } = await server.ssrLoadModule(
    "/src/contexts/AuthContext.tsx",
  );
  open = async (path, signedIn = false) => {
    const auth = { authenticated: signedIn, loading: false, user: null };
    const { prelude } = await prerender(
      createElement(
        AuthContext.Provider,
        { value: auth },
        createElement(
          QueryClientProvider,
          { client: new QueryClient() },
          createElement(StaticRouter, { location: path }, createElement(AppRoutes)),
        ),
      ),
    );
    return new Response(prelude).text();
  };
});

after(() => server.close());

for (const page of SITE_PAGES) {
  test(`${page.path} opens for a visitor who is not signed in`, async () => {
    const html = await open(page.path);
    assert.equal(html.match(/<h1/g)?.length, 1);
    assert.match(html, /href="\/register"[^>]*>Get started</);
    assert.match(html, /href="\/login"[^>]*>Sign in</);
    assert.doesNotMatch(html, /Go to dashboard/);
    assert.doesNotMatch(html, /<img(?![^>]*alt="[^"]+")/, "a picture has no alt text");
  });

  test(`${page.path} shows the dashboard button when signed in`, async () => {
    const html = await open(page.path, true);
    assert.match(html, /href="\/dashboard"[^>]*>Go to dashboard</);
    assert.doesNotMatch(html, />Get started<|>Sign in</);
  });
}

test("login and register keep where the person was going", async () => {
  const target = "?redirect=%2Finvitations%2Faccept%2Fabc";
  const login = await open(`/login${target}`);
  assert.match(login, /type="password"/);
  assert.ok(login.includes(`href="/register${target}"`));
  const register = await open(`/register${target}`);
  assert.ok(register.includes(`href="/login${target}"`));
});

test("an invitation link offers to sign up or sign in, and comes back", async () => {
  const html = await open("/invitations/accept/abc");
  const target = "?redirect=%2Finvitations%2Faccept%2Fabc";
  assert.ok(html.includes(`href="/register${target}"`));
  assert.ok(html.includes(`href="/login${target}"`));
});

test("app pages stay closed for visitors", async () => {
  assert.doesNotMatch(await open("/dashboard"), /My Day/);
});

test("a guest with a code does not have to sign in", async () => {
  for (const path of ["/t/abc", "/o/abc", "/stay/abc", "/h/abc"]) {
    for (const signedIn of [false, true]) {
      const html = await open(path, signedIn);
      assert.ok(html.includes("cybrez-guest"), path);
    }
    assert.ok(robotsTxt().includes(`Disallow: ${path.replace("abc", "")}`), path);
  }
});

test("search engines get a title for every page, and no drafts", () => {
  assert.equal(findSitePage("/about/")?.path, "/about");
  assert.equal(findSitePage("/dashboard"), undefined);
  assert.equal(new Set(SITE_PAGES.map((page) => page.title)).size, SITE_PAGES.length);
  assert.doesNotMatch(SITE.url, /\/$/);
  const sitemap = sitemapXml();
  for (const page of SITE_PAGES) {
    const head = headTags(page);
    assert.match(head, /<title>.+<\/title>/);
    assert.match(head, /og:image/);
    assert.equal(head.includes("noindex"), Boolean(page.draft));
    assert.equal(sitemap.includes(`${SITE.url}${page.path}</loc>`), !page.draft);
  }
  assert.ok(robotsTxt().includes(`${SITE.url}/sitemap.xml`));
});
