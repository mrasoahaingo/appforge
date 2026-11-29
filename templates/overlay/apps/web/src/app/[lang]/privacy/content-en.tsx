import { Fill, List, Section } from "@/components/legal-page";
import { LEGAL } from "@/lib/legal";

/**
 * Privacy policy, English. Written for 1.0 in guest mode: no account, no
 * server, no purchase. Have it reviewed before going live, and rewrite it
 * (with `content-fr.tsx`) before a release that sends data anywhere.
 */
export function PrivacyEn() {
  return (
    <>
      <Section id="controller" title="Who is responsible">
        <p>
          <Fill locale="en" value={LEGAL.publisher} />
          {LEGAL.address ? <>, <Fill locale="en" value={LEGAL.address} /></> : null}, publishes __APP_NAME__. For any
          question: <Fill locale="en" value={LEGAL.contactEmail} email />.
        </p>
      </Section>

      <Section id="principle" title="The principle">
        <List>
          <li>
            <strong>Everything stays on your phone.</strong> What you record in __APP_NAME__ and your settings are
            stored only on your device. The app has no account and no server: we don’t collect, receive or store any
            of your data.
          </li>
          <li>
            <strong>No ads, no analytics, no tracking, no resale.</strong> The app contains no advertising, no
            audience measurement and no tracker.
          </li>
        </List>
        <p>If accounts or paid features become available in a future version, this policy will be updated before they launch.</p>
      </Section>

      <Section id="device" title="On your phone">
        <p>
          The app stores its data in its own storage on your device. Deleting the app erases it. If you back up your
          iPhone (to iCloud or a computer), it may be included in that backup, which Apple handles, not us.
        </p>
      </Section>

      <Section id="website" title="On this website">
        <p>
          The website uses no cookies, no advertising and no audience measurement. It is hosted by Vercel Inc.
          (United States), which keeps technical logs (IP address, pages requested) for a short time, for the
          security of the service.
        </p>
      </Section>

      <Section id="legal-basis" title="Why we are allowed to process it">
        <p>
          The app sends us nothing, so we process no personal data through it. The only processing is the website
          host’s technical logs, kept for the security of the service (our legitimate interest).
        </p>
      </Section>

      <Section id="rights" title="Your rights">
        <p>
          We hold no data from the app about you, so there is nothing for us to send or erase: deleting the app
          erases everything. For any question, write to <Fill locale="en" value={LEGAL.contactEmail} email />. We reply
          within one month. You can also file a complaint with your data protection authority.
        </p>
      </Section>

      <Section id="changes" title="If this policy changes">
        <p>
          The date at the top of this page shows the latest version. If a change affects what happens to your data,
          you will be told in the app before it applies.
        </p>
      </Section>
    </>
  );
}
