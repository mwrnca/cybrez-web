import { SITE } from "@/config/site";

import { ClosingCall, ComingSoon, PageIntro } from "../components/SiteParts";

export default function AboutPage() {
  const { name, photo } = SITE.founder;
  return (
    <>
      <PageIntro title="We want running an organization to feel simpler">
        {SITE.name} is one affordable system for organizations in Kenya and
        beyond.
      </PageIntro>
      <div className="cybrez-site-text cybrez-site-wrap">
        <section>
          <h2>Why we are building it</h2>
          <p>
            A school, a hotel and a delivery company look very different. But
            each of them has to answer the same questions every morning: who is
            doing what, what is late, and who needs to know?
          </p>
          <p>
            The answers can easily end up spread over notebooks, spreadsheets
            and chat groups. We think they belong in one place that everyone in
            the organization can open.
          </p>
        </section>

        <section>
          <h2>Our mission</h2>
          <p>
            We want to give organizations of every size one system that they can
            afford and understand. We are starting in Kenya, and we are building
            it so that it can be useful in other countries too.
          </p>
        </section>

        <section>
          <h2>What makes it different</h2>
          <ul>
            <li>
              <strong>One system, not one app for each problem.</strong> Tasks,
              messages and the calendar work the same way everywhere. The tools
              for your type of organization are added on top.
            </li>
            <li>
              <strong>Made for phones too.</strong> A driver or a housekeeper
              can do their work from the phone in their pocket.
            </li>
            <li>
              <strong>People decide.</strong> When a school compares student
              work, our report shows matching text and never a verdict.
            </li>
            <li>
              <strong>Plain words.</strong> We try to write every screen so that
              nobody needs a training course.
            </li>
          </ul>
        </section>

        <section>
          <h2>Where we are going next</h2>
          <ComingSoon>
            A mobile app. Today, {SITE.name} works in the browser on your phone,
            and you can add it to your home screen.
          </ComingSoon>
          <ComingSoon>More types of business.</ComingSoon>
        </section>

        <section>
          <h2>Who is behind {SITE.name}</h2>
          <div className="cybrez-site-founder">
            {photo ? (
              <img src={photo} alt={name || "The founder"} width={120} height={120} />
            ) : (
              <div className="cybrez-site-photo">Placeholder: founder's photo</div>
            )}
            <div>
              <h3>{name || "[Placeholder: founder's name]"}</h3>
              <p>Founder of {SITE.name}</p>
            </div>
          </div>
        </section>
      </div>
      <ClosingCall />
    </>
  );
}
