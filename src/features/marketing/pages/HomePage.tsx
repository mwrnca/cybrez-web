import { Link } from "react-router-dom";

import { StartButton } from "../components/SiteButtons";
import { ClosingCall, ComingSoon, Screen } from "../components/SiteParts";
import { BUSINESS_TYPES, SHARED_FEATURES } from "../content";

const STEPS = [
  {
    title: "Create your organization",
    text: "Sign up, give it a name and choose its type. The type decides which extra tools you get.",
  },
  {
    title: "Invite your people",
    text: "Send invitations and give each person a role. They see what their role allows, and no more.",
  },
  {
    title: "Run your day",
    text: "Open the dashboard to see what is planned, what is late and what needs you now.",
  },
];

const ROLES = [
  { name: "Owner", text: "Everything, and invites people" },
  { name: "Admin", text: "Settings and announcements" },
  { name: "Manager", text: "Plans and assigns the work" },
  { name: "Employee", text: "Does their own work" },
  { name: "Viewer", text: "Can look, not change" },
];

const SECURITY = [
  {
    title: "Organizations are kept apart",
    text: "Members of one organization cannot open the private data of another. Our automatic tests check this.",
  },
  {
    title: "The server checks every role",
    text: "Permissions are not just hidden buttons. The server checks them again on every request.",
  },
  {
    title: "An audit log",
    text: "The owner and admins can look back at important changes, and who made them.",
  },
  {
    title: "Passwords are hashed",
    text: "We keep a scrambled form (bcrypt), never the password itself.",
  },
];

export default function HomePage() {
  const hotel = BUSINESS_TYPES.find((type) => type.id === "hotel")!;
  const logistics = BUSINESS_TYPES.find((type) => type.id === "logistics")!;
  return (
    <>
      <section className="cybrez-site-hero">
        <div className="cybrez-site-wrap">
          <div>
            <h1>
              One login to run your <span>whole organization</span>
            </h1>
            <p className="cybrez-site-lead">
              Run a school, a hotel, a restaurant, a logistics company or a team
              from one place. Each person signs in once and sees what their role allows.
            </p>
            <div className="cybrez-site-actions">
              <StartButton />
              <Link
                to="/#how-it-works"
                className="cybrez-button cybrez-button-secondary"
              >
                See how it works
              </Link>
            </div>
          </div>
          <figure>
            <Screen screen={hotel.screen} first />
            <Screen screen={logistics.screen} first />
            <figcaption>Real screens, with made-up demo data.</figcaption>
          </figure>
        </div>
      </section>

      <section className="cybrez-site-section">
        <div className="cybrez-site-wrap">
          <h2>Made for the way you work</h2>
          <p className="cybrez-site-lead">
            Choose your type of organization, and the right tools appear.
          </p>
          {BUSINESS_TYPES.map((type) => (
            <article key={type.id} className="cybrez-site-type">
              <div>
                <h3>{type.name}</h3>
                <p>{type.promise}</p>
                <ul>
                  {type.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
                <Link to={`/features#${type.id}`}>
                  More for {type.name.toLowerCase()}
                </Link>
              </div>
              <Screen screen={type.screen} />
            </article>
          ))}
          <ComingSoon>More types of business.</ComingSoon>
        </div>
      </section>

      <section className="cybrez-site-section is-raised">
        <div className="cybrez-site-wrap">
          <h2>Every organization gets the basics</h2>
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

      <section className="cybrez-site-section" id="how-it-works">
        <div className="cybrez-site-wrap">
          <h2>How it works</h2>
          <ol className="cybrez-site-steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="cybrez-site-section is-raised">
        <div className="cybrez-site-wrap cybrez-site-security">
          <div>
            <h2>Security and privacy</h2>
            <p>Five roles, each with a little less access than the one above.</p>
            <ol className="cybrez-site-roles">
              {ROLES.map((role) => (
                <li key={role.name}>
                  <strong>{role.name}</strong> <span>{role.text}</span>
                </li>
              ))}
            </ol>
            <p>Schools also have a student role.</p>
          </div>
          <dl>
            {SECURITY.map((item) => (
              <div key={item.title}>
                <dt>{item.title}</dt>
                <dd>{item.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="cybrez-site-section">
        <div className="cybrez-site-wrap cybrez-site-pricing">
          <div>
            <h2>Pricing coming soon</h2>
            <p>
              We have not set prices yet. Tell us about your organization, and we
              will talk about what would be fair.
            </p>
          </div>
          <Link to="/contact" className="cybrez-button cybrez-button-secondary">
            Contact us
          </Link>
        </div>
      </section>

      <ClosingCall />
    </>
  );
}
