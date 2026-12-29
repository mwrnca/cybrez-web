import { SITE } from "@/config/site";

import { DraftNotice, PageIntro } from "../components/SiteParts";

export default function PrivacyPage() {
  return (
    <>
      <PageIntro title="Privacy">
        What {SITE.name} stores, and why, in plain words.
      </PageIntro>
      <div className="cybrez-site-text cybrez-site-wrap">
        <DraftNotice />
        <section>
          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>Accounts:</strong> your name, your email address and a
              hashed form of your password. You can also add a profile.
            </li>
            <li>
              <strong>Organization data:</strong> what members add, such as
              tasks, messages, comments, events, bookings and deliveries. This
              can include names and phone numbers of hotel guests and of people
              who receive a delivery.
            </li>
            <li>
              <strong>Guests without an account:</strong> what they order in a
              restaurant, and what they fill in to book a hotel room. The
              restaurant or hotel can see this. A guest&apos;s own page opens with
              a secret link, so whoever has that link can see it too.
            </li>
            <li>
              <strong>Student work:</strong> assignments that students hand in,
              what they say about using AI, feedback, grades and similarity
              reports.
            </li>
            <li>
              <strong>Uploads:</strong> files added to tasks and assignments,
              and photos that prove a delivery.
            </li>
            <li>
              <strong>Activity:</strong> a record of important changes and who
              made them.
            </li>
          </ul>
        </section>
        <section>
          <h2>Why we use it</h2>
          <p>
            To run {SITE.name}: to sign you in, to show each person what their
            role allows, and to keep a history of changes. The public website
            has no advertising and no visitor tracking.
          </p>
        </section>
        <section>
          <h2>Who can see it</h2>
          <p>
            Members of your organization, depending on their role. Other
            organizations cannot open your private data. A profile or service
            that you choose to list in the directory can be seen by other people
            who are signed in.
          </p>
          <p>
            A check that looks for AI writing is off unless the people who run
            the {SITE.name} server turn it on. If they do, student work would be
            sent to another company for that check.
          </p>
        </section>
        <section>
          <h2>What is kept on your device</h2>
          <p>
            Your browser keeps what is needed to stay signed in, your display
            choices, and copies of the app's own files so it opens faster.
          </p>
        </section>
        <section>
          <h2>How long we keep it</h2>
          <p>
            Nothing is removed automatically yet. A deleted organization is
            hidden, but its data is still stored. You cannot delete your own
            account in the app yet, so please write to us.{" "}
            <strong>To decide before launch:</strong> how long each kind of data
            is kept.
          </p>
        </section>
        <section>
          <h2>Your rights in Kenya</h2>
          <p>
            Kenya's Data Protection Act, 2019 applies to personal data handled in{" "}
            {SITE.name}. Among other things, it gives people the right to know
            how their data is used, to see it, to object to its use, and to ask
            for wrong data to be corrected or deleted. It also has special rules
            for children's data, which matters for schools.
          </p>
          <p>
            To ask about your data, write to{" "}
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>. You can also
            complain to the Office of the Data Protection Commissioner.
          </p>
        </section>
        <section>
          <h2>Still to be written with a lawyer</h2>
          <ul>
            <li>The legal name and address of the company</li>
            <li>The legal reason for using each kind of data</li>
            <li>Where the data is stored, and which other companies handle it</li>
            <li>What {SITE.name} and each organization are responsible for</li>
            <li>How parents give permission for children's data</li>
          </ul>
        </section>
      </div>
    </>
  );
}
