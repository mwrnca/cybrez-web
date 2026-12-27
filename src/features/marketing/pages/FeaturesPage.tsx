import {
  ClosingCall,
  ComingSoon,
  PageIntro,
  Screen,
} from "../components/SiteParts";
import { BUSINESS_TYPES, SHARED_FEATURES } from "../content";

export default function FeaturesPage() {
  return (
    <>
      <PageIntro title="What you can do with CYBREZ">
        Every organization gets the same basics. Then the type you choose adds
        its own tools.
      </PageIntro>
      <nav
        className="cybrez-site-jump cybrez-site-wrap"
        aria-label="On this page"
      >
        {BUSINESS_TYPES.map((type) => (
          <a key={type.id} href={`#${type.id}`}>
            {type.name}
          </a>
        ))}
        <a href="#basics">The basics</a>
      </nav>

      {BUSINESS_TYPES.map((type) => (
        <section key={type.id} id={type.id} className="cybrez-site-feature">
          <div className="cybrez-site-wrap">
            <div>
              <h2>{type.name}</h2>
              <p className="cybrez-site-lead">{type.promise}</p>
              <dl>
                {type.details.map((detail) => (
                  <div key={detail.title}>
                    <dt>{detail.title}</dt>
                    <dd>{detail.text}</dd>
                  </div>
                ))}
              </dl>
              {type.comingSoon && (
                <ComingSoon>
                  {type.comingSoon[0].toUpperCase() + type.comingSoon.slice(1)}.
                </ComingSoon>
              )}
            </div>
            <figure>
              <Screen screen={type.screen} />
              <figcaption>A real screen, with made-up demo data.</figcaption>
            </figure>
          </div>
        </section>
      ))}

      <section className="cybrez-site-section is-raised" id="basics">
        <div className="cybrez-site-wrap">
          <h2>The basics, for everyone</h2>
          <dl className="cybrez-site-basics">
            {SHARED_FEATURES.map((feature) => (
              <div key={feature.title}>
                <dt>{feature.title}</dt>
                <dd>{feature.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
      <ClosingCall />
    </>
  );
}
