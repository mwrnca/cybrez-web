import { Link } from "react-router-dom";

import { SITE } from "@/config/site";

import { DraftNotice, PageIntro } from "../components/SiteParts";

export default function TermsPage() {
  return (
    <>
      <PageIntro title="Terms">
        What we expect to agree on when you use {SITE.name}.
      </PageIntro>
      <div className="cybrez-site-text cybrez-site-wrap">
        <DraftNotice />
        <section>
          <h2>Your account</h2>
          <p>
            Use your own name and email address, keep your password to yourself,
            and tell us if you think someone else has used your account.
          </p>
        </section>
        <section>
          <h2>Your organization</h2>
          <p>
            The owner decides who joins and which role each person has. The
            organization is responsible for having permission to add other
            people's data, such as guests, students and people who receive
            deliveries.
          </p>
        </section>
        <section>
          <h2>Your data</h2>
          <p>
            What you add stays yours: accounts, organization data, student work
            and uploads. We use it to run {SITE.name}. The{" "}
            <Link to="/privacy">draft privacy page</Link> says what is stored.
            Kenya's Data Protection Act, 2019 applies to personal data.
          </p>
        </section>
        <section>
          <h2>Fair use</h2>
          <p>
            Do not use {SITE.name} to break the law, harm other people, upload
            harmful files, or try to open data that is not yours.
          </p>
        </section>
        <section>
          <h2>Student work</h2>
          <p>
            A similarity report shows matching text. It is not proof that
            someone cheated. A person at the school must look at the work before
            deciding anything.
          </p>
        </section>
        <section>
          <h2>Prices</h2>
          <p>
            Prices are not set yet. They will be written here before anyone is
            asked to pay.
          </p>
        </section>
        <section>
          <h2>Still to be written with a lawyer</h2>
          <ul>
            <li>The legal name and address of the company</li>
            <li>What happens if the service stops working or data is lost</li>
            <li>How either side can end the agreement</li>
            <li>The lowest age for an account, and permission from parents</li>
            <li>Which country's law and courts apply</li>
          </ul>
        </section>
      </div>
    </>
  );
}
