import { Helmet } from 'react-helmet-async';
import { Navbar, Footer } from '../components/SiteChrome';
import { DEFAULT_SITE_URL, SITE_NAME } from '../site-config';

const canonicalBase = (import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

export function PrivacyPage() {
  return (
    <>
      <Helmet>
        <title>Privacy Policy | {SITE_NAME}</title>
        <meta
          name="description"
          content="How Itqan Detailing UK collects, uses and protects your personal data when you use our website and booking form (Formspree)."
        />
        <link rel="canonical" href={`${canonicalBase}/privacy`} />
      </Helmet>
      <Navbar />
      <main className="min-h-screen bg-matte-black px-6 pb-24 pt-28 text-white selection:bg-gold selection:text-matte-black md:pt-32">
        <article className="mx-auto max-w-3xl space-y-6 text-base leading-relaxed text-white/75">
          <h1 className="text-3xl font-bold text-white md:text-4xl">Privacy Policy</h1>
          <p className="text-sm text-white/50">Last updated: {new Date().toISOString().slice(0, 10)}</p>

          <p>
            {SITE_NAME} (&quot;we&quot;, &quot;us&quot;) respects your privacy. This policy explains what we collect when you use our website, how we use
            it, and your rights under UK data protection law (UK GDPR and the Data Protection Act 2018).
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Who we are</h2>
          <p>
            Mobile car detailing business trading as {SITE_NAME}. Contact: see the phone number and enquiry options on our{' '}
            <a href="/#booking" className="text-gold underline hover:text-white">
              booking page
            </a>
            . Replace placeholder contact details on the site when your real business information is final.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">What we collect</h2>
          <ul className="list-inside list-disc space-y-3">
            <li>
              <strong className="text-white/90">Booking / enquiry form:</strong> When you submit the form, we collect the fields you choose to fill
              in (for example name, phone, email, vehicle registration and service selection). Submissions are processed by{' '}
              <a href="https://formspree.io" target="_blank" rel="noopener noreferrer" className="text-gold underline hover:text-white">
                Formspree
              </a>
              , our form processor. Formspree&apos;s privacy policy also applies to data they handle on our behalf.
            </li>
            <li>
              <strong className="text-white/90">Technical data:</strong> Your browser and host may log standard information (e.g. IP address,
              browser type) for security and analytics depending on how you host the site. Check your hosting provider&apos;s documentation.
            </li>
          </ul>

          <h2 className="pt-4 text-xl font-bold text-gold">How we use your data</h2>
          <ul className="list-inside list-disc space-y-3">
            <li>To respond to enquiries and manage bookings.</li>
            <li>To improve our website and services where we have a legitimate interest.</li>
            <li>We do not sell your personal data.</li>
          </ul>

          <h2 className="pt-4 text-xl font-bold text-gold">Legal basis</h2>
          <p>
            We process enquiry and booking data to take steps at your request before a contract and, where relevant, for our legitimate interests in
            running the business.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Retention</h2>
          <p>
            We keep enquiry records only as long as needed for those purposes or as required by law (e.g. tax). Formspree may retain data according
            to their own retention settings; review your Formspree dashboard and policy.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Your rights</h2>
          <p>
            You may have the right to access, correct, erase, restrict or object to certain processing, and to complain to the ICO (ico.org.uk). Contact
            us using the details on the site to exercise these rights.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Cookies</h2>
          <p>
            This site does not rely on non-essential cookies for core functionality. If you add analytics or marketing tools, update this section
            and your cookie banner accordingly.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Changes</h2>
          <p>We may update this policy from time to time. The &quot;Last updated&quot; date will change when we do.</p>
        </article>
      </main>
      <Footer />
    </>
  );
}
