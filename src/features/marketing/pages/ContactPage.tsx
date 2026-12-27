import { SITE } from "@/config/site";

import { PageIntro } from "../components/SiteParts";

export default function ContactPage() {
  return (
    <>
      <PageIntro title="Talk to us">
        Ask a question, tell us what your organization needs, or ask about
        prices. Email is the best way to reach us.
      </PageIntro>
      <div className="cybrez-site-text cybrez-site-wrap">
        <section>
          <h2>Email</h2>
          <p className="cybrez-site-email">
            <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Question about ${SITE.name}`)}`}>
              {SITE.email}
            </a>
          </p>
          <p>This link opens your own email app.</p>
        </section>
        <section>
          <h2>What helps us answer</h2>
          <ul>
            <li>What kind of organization you run</li>
            <li>About how many people would use {SITE.name}</li>
            <li>What takes too much of your time today</li>
          </ul>
          <p>Please never send us your password.</p>
        </section>
        <section>
          <h2>Already using {SITE.name}?</h2>
          <p>
            If you cannot see something in your organization, ask its owner
            first. They decide who has which role.
          </p>
        </section>
      </div>
    </>
  );
}
