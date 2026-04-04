/**
 * Shown after Stripe redirects back — verifies payment then shows Cal.com embed.
 */
import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { Navbar, Footer } from '../components/SiteChrome';
import { DEFAULT_SITE_URL, SITE_NAME } from '../site-config';
import { SERVICES } from '../data/services';
import { formatGbpFromPence } from '../booking/deposit';
import { getCalEmbedUrl, serviceSlugForCal } from '../booking/calcom';

const canonicalBase = (import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

type VerifyState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ok';
      serviceName: string;
      fullPriceGbp: number;
      depositPence: number;
      serviceId: string;
    };

export function BookingConfirmedPage() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const [verify, setVerify] = useState<VerifyState>({ status: 'loading' });

  useEffect(() => {
    if (!sessionId) {
      setVerify({ status: 'error', message: 'Missing payment session. Start again from the book page.' });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/verify-session?session_id=${encodeURIComponent(sessionId)}`);
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          service_id?: string;
          service_name?: string;
          full_price?: string;
          deposit_amount?: string;
        };

        if (cancelled) return;

        if (!res.ok || !data.ok) {
          setVerify({
            status: 'error',
            message: data.error ?? 'Payment could not be verified. If you completed checkout, wait a moment and refresh.',
          });
          return;
        }

        const serviceName = data.service_name ?? '';
        const fullPriceGbp = Number.parseInt(data.full_price ?? '', 10);
        const depositPence = Number.parseInt(data.deposit_amount ?? '', 10);

        const fromMeta = data.service_id?.trim();
        const serviceId =
          fromMeta && SERVICES.some((s) => s.id === fromMeta)
            ? fromMeta
            : SERVICES.find((s) => s.title === serviceName)?.id ?? 'full';

        if (!Number.isFinite(fullPriceGbp) || !Number.isFinite(depositPence)) {
          setVerify({ status: 'error', message: 'Invalid payment metadata.' });
          return;
        }

        setVerify({
          status: 'ok',
          serviceName,
          fullPriceGbp,
          depositPence,
          serviceId,
        });
      } catch {
        if (!cancelled) {
          setVerify({ status: 'error', message: 'Could not reach the server to verify payment.' });
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  const embedUrl = useMemo(() => {
    if (verify.status !== 'ok') return null;
    return getCalEmbedUrl(verify.serviceId);
  }, [verify]);

  return (
    <>
      <Helmet>
        <title>Booking confirmed | {SITE_NAME}</title>
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={`${canonicalBase}/booking-confirmed`} />
      </Helmet>
      <div className="min-h-screen selection:bg-gold selection:text-matte-black">
        <Navbar />
        <main className="bg-matte-black px-6 pb-24 pt-28 md:pt-32">
          <div className="mx-auto max-w-3xl text-center">
            {verify.status === 'loading' ? (
              <div className="flex flex-col items-center gap-4 py-16">
                <Loader2 className="animate-spin text-gold" size={40} />
                <p className="text-white/60">Verifying your payment…</p>
              </div>
            ) : null}

            {verify.status === 'error' ? (
              <div className="rounded-3xl border border-red-500/30 bg-[#111] px-8 py-12">
                <h1 className="mb-4 text-2xl font-bold text-white">Couldn&apos;t confirm booking</h1>
                <p className="mb-8 text-white/60">{verify.message}</p>
                <Link
                  to="/book"
                  className="inline-block rounded-xl bg-gold px-8 py-3 font-bold text-matte-black hover:bg-white"
                >
                  Back to services
                </Link>
              </div>
            ) : null}

            {verify.status === 'ok' ? (
              <>
                <h1 className="mb-4 text-3xl font-bold md:text-4xl">
                  Deposit <span className="text-gold">received</span>
                </h1>
                <p className="mb-2 text-lg text-white/80">{verify.serviceName}</p>
                <p className="mb-2 text-sm text-white/50">
                  Service from £{verify.fullPriceGbp} · Deposit paid {formatGbpFromPence(verify.depositPence)}
                </p>
                <p className="mb-10 text-white/55">
                  Choose a time below — we&apos;ve passed{' '}
                  <span className="text-gold">{serviceSlugForCal(verify.serviceName)}</span> to the scheduler.
                </p>

                {embedUrl ? (
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0a] shadow-2xl">
                    <iframe
                      title="Pick a time — Cal.com"
                      src={embedUrl}
                      className="min-h-[720px] w-full border-0"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl border border-gold/30 bg-[#111] px-6 py-10">
                    <p className="mb-4 text-white/70">
                      Set <code className="text-gold">VITE_CAL_BASE</code> to your Cal.com link (e.g.{' '}
                      <span className="text-white/90">https://cal.com/your-username</span>) to show the calendar here.
                    </p>
                    <p className="text-sm text-white/45">
                      Or use per-package links from the enquiry wizard once Cal URLs are configured.
                    </p>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
