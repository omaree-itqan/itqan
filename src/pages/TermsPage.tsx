import { Helmet } from 'react-helmet-async';
import { Navbar, Footer } from '../components/SiteChrome';
import { DEFAULT_SITE_URL, SITE_NAME } from '../site-config';

const canonicalBase = (import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

export function TermsPage() {
  return (
    <>
      <Helmet>
        <title>Terms of Service | {SITE_NAME}</title>
        <meta
          name="description"
          content="Terms of service for using the Itqan Detailing UK website and booking mobile car detailing services."
        />
        <link rel="canonical" href={`${canonicalBase}/terms`} />
      </Helmet>
      <Navbar />
      <main className="min-h-screen bg-matte-black px-6 pb-24 pt-28 text-white selection:bg-gold selection:text-matte-black md:pt-32">
        <article className="mx-auto max-w-3xl space-y-6 text-base leading-relaxed text-white/75">
          <h1 className="text-3xl font-bold text-white md:text-4xl">Terms of Service</h1>
          <p className="text-sm text-white/50">Last updated: {new Date().toISOString().slice(0, 10)}</p>

          <p>
            These terms govern your use of the {SITE_NAME} website and any services you book with us. By using the site or submitting an enquiry,
            you agree to these terms. If you do not agree, please do not use the site.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Services</h2>
          <p>
            We provide mobile car detailing services as described on our site. Package names, descriptions and &quot;from&quot; prices are guides only.
            The final scope and price are agreed before work begins (including any supplement for vehicle size or condition).
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Bookings</h2>
          <p>
            Enquiries submitted through the website are invitations to treat, not confirmed bookings. We will confirm availability, location and
            price before a booking is final.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Your responsibilities</h2>
          <ul className="list-inside list-disc space-y-3">
            <li>Provide accurate vehicle and contact information.</li>
            <li>Ensure safe access, utilities (where agreed) and permission to work at the location.</li>
            <li>Disclose damage, aftermarket films, or surfaces that need special care before we start.</li>
          </ul>

          <h2 className="pt-4 text-xl font-bold text-gold">Payment</h2>
          <p>Payment terms (deposit, balance, methods) will be confirmed when you book. Until then, nothing on this page constitutes an invoice.</p>

          <h2 className="pt-4 text-xl font-bold text-gold">Liability</h2>
          <p>
            We carry out work with professional care. Liability is limited to the maximum extent permitted by law and does not cover indirect loss.
            Nothing in these terms excludes liability that cannot be excluded under applicable law.
          </p>

          <h2 className="pt-4 text-xl font-bold text-gold">Intellectual property</h2>
          <p>Content on this site (text, branding, layout) belongs to {SITE_NAME} or its licensors unless stated otherwise.</p>

          <h2 className="pt-4 text-xl font-bold text-gold">Changes</h2>
          <p>We may update these terms. Continued use of the site after changes constitutes acceptance where permitted by law.</p>

          <h2 className="pt-4 text-xl font-bold text-gold">Contact</h2>
          <p>
            Questions about these terms: use the contact details on our{' '}
            <a href="/#booking" className="text-gold underline hover:text-white">
              booking page
            </a>{' '}
            or footer. Replace placeholders with your official business contact when live.
          </p>
        </article>
      </main>
      <Footer />
    </>
  );
}
