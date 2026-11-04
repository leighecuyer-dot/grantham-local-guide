import Layout from "@/components/Layout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/config/site";
import { openCookieSettings } from "@/lib/consent";

type Kind = "privacy" | "cookies" | "terms";
const UPDATED = "4 November 2026";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-10">
    <h2 className="text-2xl mb-3">{title}</h2>
    <div className="space-y-3 text-foreground/85 leading-relaxed [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_a]:underline">{children}</div>
  </section>
);

const Mail = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

const Privacy = () => (
  <>
    <p>This policy explains what personal information {SITE_NAME} ("we", "us") collects through {SITE_URL}, why, and your rights under UK GDPR and the Data Protection Act 2018. We are the data controller. Contact us at <Mail />.</p>
    <Section title="What we collect">
      <ul>
        <li><strong>Newsletter:</strong> your email address and the date you signed up.</li>
        <li><strong>Listing and claim forms:</strong> the business details you send, plus your name, email, phone, role and any verification notes.</li>
        <li><strong>Contact messages:</strong> whatever you choose to tell us.</li>
        <li><strong>Payments:</strong> if you buy a paid listing, payment is handled by Stripe. We never see or store your full card details.</li>
        <li><strong>Saved favourites:</strong> stored only in your own browser, not on our servers.</li>
        <li><strong>Cookies:</strong> see our Cookie Policy.</li>
      </ul>
    </Section>
    <Section title="Why we use it (lawful basis)">
      <ul>
        <li>Sending the newsletter — your <strong>consent</strong>. Unsubscribe any time.</li>
        <li>Reviewing listings and claims and contacting you about them — <strong>legitimate interests</strong> in running an accurate directory, and steps before a contract.</li>
        <li>Paid plans and invoicing — <strong>contract</strong> and <strong>legal obligation</strong>.</li>
        <li>Advertising and analytics cookies — your <strong>consent</strong>.</li>
      </ul>
    </Section>
    <Section title="Who we share it with">
      <p>We do not sell your data. We use trusted processors to run the service:</p>
      <ul>
        <li><strong>Supabase</strong> (via Lovable Cloud) — hosts our database and website backend.</li>
        <li><strong>Stripe</strong> — processes payments.</li>
        <li><strong>Google</strong> — Google Maps embeds on business pages, and in future Google AdSense, which loads only if you accept advertising cookies.</li>
        <li><strong>Meta (Facebook)</strong> — the Facebook Pixel, only if enabled and you accept advertising cookies.</li>
      </ul>
      <p>Some processors may handle data outside the UK. Where they do, appropriate safeguards (such as the UK International Data Transfer Addendum or adequacy regulations) apply.</p>
    </Section>
    <Section title="How long we keep it">
      <ul>
        <li>Newsletter: until you unsubscribe.</li>
        <li>Listing and claim submissions: up to 24 months after they are resolved.</li>
        <li>Payment records: 6 years, for tax purposes.</li>
      </ul>
    </Section>
    <Section title="Your rights">
      <p>You can ask to access, correct, delete, restrict or move your data, object to how we use it, and withdraw consent at any time. Email <Mail />. If you're unhappy, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">ico.org.uk</a>.</p>
    </Section>
  </>
);

const Cookies = () => (
  <>
    <p>Cookies and similar technologies (such as browser storage) are small files saved on your device. Here's how {SITE_NAME} uses them.</p>
    <Section title="Essential (always on)">
      <ul>
        <li>Remembering your cookie choice.</li>
        <li>Keeping administrators signed in.</li>
        <li>Remembering the businesses you save as favourites (stored in your browser only).</li>
      </ul>
    </Section>
    <Section title="Analytics (optional)">
      <p>Helps us understand which pages are useful. Off unless you turn it on.</p>
    </Section>
    <Section title="Advertising (optional)">
      <p>If we enable Google AdSense or the Facebook (Meta) Pixel, they load <strong>only after you accept advertising cookies</strong>. They may set cookies to show and measure ads.</p>
    </Section>
    <Section title="Third-party content">
      <p>Business pages include Google Maps. Google may set its own cookies when the map loads. See Google's privacy policy for details.</p>
    </Section>
    <Section title="Changing your mind">
      <p>You can change or withdraw your choice at any time.</p>
      <Button onClick={openCookieSettings} className="rounded-full mt-2">Open cookie settings</Button>
    </Section>
  </>
);

const Terms = () => (
  <>
    <p>These terms apply when you use {SITE_URL}. By using the site you agree to them. Questions: <Mail />.</p>
    <Section title="About the guide">
      <p>{SITE_NAME} is an independent guide to local businesses. We try to keep information accurate, but details such as opening hours, prices and contact information can change. Please check with the business before you travel or buy. Ratings and reviews shown from Google belong to their authors and Google.</p>
    </Section>
    <Section title="Listings">
      <ul>
        <li>We choose which businesses appear and may edit or remove listings at any time.</li>
        <li>If you submit or claim a listing, you confirm you're authorised to do so and the information is accurate.</li>
        <li>You give us permission to show the details, logo and photos you provide on the site.</li>
      </ul>
    </Section>
    <Section title="Paid plans">
      <p>Paid plans are billed through Stripe on the terms shown when you subscribe. You can cancel at any time through your account. Your statutory rights as a consumer are not affected.</p>
    </Section>
    <Section title="Acceptable use">
      <p>Don't misuse the site: no spam, false claims, scraping, or attempts to break security.</p>
    </Section>
    <Section title="Liability">
      <p>We provide the site "as is". We're not responsible for the goods or services of businesses listed. Nothing in these terms limits liability that cannot be limited by law.</p>
    </Section>
    <Section title="Law">
      <p>These terms are governed by the laws of England and Wales.</p>
    </Section>
  </>
);

const CONTENT: Record<Kind, { title: string; body: () => JSX.Element }> = {
  privacy: { title: "Privacy Policy", body: Privacy },
  cookies: { title: "Cookie Policy", body: Cookies },
  terms: { title: "Terms of Use", body: Terms },
};

const Legal = ({ kind }: { kind: Kind }) => {
  const { title, body: Body } = CONTENT[kind];
  return (
    <Layout>
      <SEOHead title={`${title} | ${SITE_NAME}`} description={`${SITE_NAME} ${title.toLowerCase()}.`} />
      <article className="container max-w-3xl section-padding">
        <p className="eyebrow mb-3">Legal</p>
        <h1 className="text-4xl md:text-5xl">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated {UPDATED}</p>
        <div className="mt-8 text-foreground/85 leading-relaxed"><Body /></div>
      </article>
    </Layout>
  );
};

export default Legal;
