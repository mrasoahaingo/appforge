import { Fill, Section } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";

/**
 * Terms of use, English. Written for 1.0: free, guest mode, no purchase. Have
 * them reviewed before going live; rewrite them (with `content-fr.tsx`) before
 * accounts or a paid offer launch.
 */
export function TermsEn() {
  return (
    <>
      <Section id="publisher" title="Who publishes __APP_NAME__">
        <p>
          The __APP_NAME__ app and this website are published by <Fill locale="en" value={LEGAL.publisher} />
          {LEGAL.address ? <>, <Fill locale="en" value={LEGAL.address} /></> : null}.
          {LEGAL.registration ? <> <Fill locale="en" value={LEGAL.registration} /></> : null}
        </p>
        <p>
          Contact: <Fill locale="en" value={LEGAL.contactEmail} email />. The website is hosted by Vercel Inc., 440 N
          Barranca Ave #4133, Covina, CA 91723, United States.
        </p>
      </Section>

      <Section id="purpose" title="What __APP_NAME__ does">
        <p>{"__TAGLINE_EN__"}</p>
        <p>
          By using __APP_NAME__, you accept these terms. If you don’t agree, don’t use the app: you can delete it at
          any time.
        </p>
        <p>
          In this version, __APP_NAME__ is free, has no account and no in-app purchases. If that changes in a future
          version, these terms will be updated before it launches.
        </p>
      </Section>

      <Section id="data" title="Your data">
        <p>
          Everything you record stays on your phone. Deleting the app deletes it. See the privacy page for details.
        </p>
      </Section>

      <Section id="liability" title="Availability and liability">
        <p>
          __APP_NAME__ is provided as is. We do our best to keep it working and to fix what breaks, without
          guaranteeing that it will always be available or free of errors. Keep your own judgment for anything that
          matters to you.
        </p>
      </Section>

      <Section id="changes" title="If these terms change">
        <p>
          The date at the top of this page shows the latest version. Significant changes will be announced in the app
          before they apply.
        </p>
      </Section>
    </>
  );
}
