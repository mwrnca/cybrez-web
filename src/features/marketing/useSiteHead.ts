import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { findSitePage, SITE } from "@/config/site";

function setTag(selector: string, tag: string, values: Record<string, string>) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement(tag);
    document.head.append(element);
  }
  for (const [key, value] of Object.entries(values)) {
    element.setAttribute(key, value);
  }
}

/** Keeps the browser title and search tags right when moving between pages. */
export function useSiteHead() {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = findSitePage(pathname);
    if (!page) return;
    document.title = page.title;
    setTag('meta[name="description"]', "meta", {
      name: "description",
      content: page.description,
    });
    setTag('link[rel="canonical"]', "link", {
      rel: "canonical",
      href: SITE.url + page.path,
    });
    if (page.draft) {
      setTag('meta[name="robots"]', "meta", {
        name: "robots",
        content: "noindex",
      });
    } else {
      document.head.querySelector('meta[name="robots"]')?.remove();
    }
    return () => {
      document.title = SITE.name;
    };
  }, [pathname]);
}
