/**
 * Everything on the public website that you will want to change is here.
 *
 * Change a value, save, and build again. The page titles, sitemap.xml and
 * robots.txt all use these values.
 */
export const SITE = {
  name: "CYBREZ",

  /** PLACEHOLDER: your real web address, without a "/" at the end. */
  url: "https://cybrez.example",

  /** PLACEHOLDER: the address people can write to. */
  email: "hello@cybrez.example",

  founder: {
    /** PLACEHOLDER: for example "Amina Otieno". Empty shows a clear marker. */
    name: "",
    /**
     * PLACEHOLDER: put a square photo in the "public" folder and write its
     * name here, for example "/founder.webp". Empty shows a clear marker.
     */
    photo: "",
  },
};

export interface SitePage {
  path: string;
  title: string;
  description: string;
  /** Drafts can be opened, but search engines are asked not to list them. */
  draft?: boolean;
}

/** Every public page. Titles and descriptions are what search engines show. */
export const SITE_PAGES: SitePage[] = [
  {
    path: "/",
    title: "CYBREZ | One login to run your organization",
    description:
      "Run a school, a hotel, a restaurant, a logistics company or a team with one login. Tasks, calendar, messages and the tools your kind of work needs.",
  },
  {
    path: "/features",
    title: "Features | CYBREZ",
    description:
      "What CYBREZ does for schools, hotels, restaurants, logistics companies and teams, and the tools every organization gets.",
  },
  {
    path: "/about",
    title: "About us | CYBREZ",
    description:
      "Why we are building one affordable system for organizations in Kenya and beyond, and where it is going next.",
  },
  {
    path: "/contact",
    title: "Contact | CYBREZ",
    description: "Ask a question about CYBREZ, or tell us what your organization needs.",
  },
  {
    path: "/privacy",
    title: "Privacy (draft) | CYBREZ",
    description: "Draft privacy page: what CYBREZ stores and why. Not final.",
    draft: true,
  },
  {
    path: "/terms",
    title: "Terms (draft) | CYBREZ",
    description: "Draft terms for using CYBREZ. Not final.",
    draft: true,
  },
];

/** The public page at this address, if there is one. "/about/" also counts. */
export function findSitePage(pathname: string): SitePage | undefined {
  const path = pathname.replace(/\/+$/, "") || "/";
  return SITE_PAGES.find((page) => page.path === path);
}
