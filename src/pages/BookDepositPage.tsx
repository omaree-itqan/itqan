/**
 * Select a detailing package and pay a 20% deposit via Stripe Checkout.
 */
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { Navbar, Footer } from '../components/SiteChrome';
import { DEFAULT_SITE_URL, SITE_NAME } from '../site-config';
import { SERVICES, BOOKING_SERVICE_PARAM } from '../data/services';
import { depositPence, formatGbpFromPence } from '../booking/deposit';

const canonicalBase = (import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

export function BookDepositPage() {
  const [searchParams] = useSearchParams();
  const preselect = searchParams.get(BOOKING_SERVICE_PARAM);

  const [selectedId, setSelectedId] = useState<string>(
    preselect && SERVICES.some((s) => s.id === preselect) ? preselect : SERVICES[0].id,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (preselect && SERVICES.some((s) => s.id === preselect)) {
      setSelectedId(preselect);
    }
  }, [preselect]);

  const selected = SERVICES.find((s) => s.id === selectedId) ?? SERVICES[0];
  const deposit = depositPence(selected.basePriceGbp);

  const handlePayDeposit = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serviceId: selectedId }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Could not start checkout. Is the API running?');
        return;
      }
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError('No checkout URL returned');
    } catch {
      setError('Network error — check that the API server is running (pnpm dev:full).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Book &amp; pay deposit | {SITE_NAME}</title>
        <meta
          name="description"
          content="Choose a detailing package and pay a 20% deposit to secure your booking, then pick a time."
        />
        <link rel="canonical" href={`${canonicalBase}/book`} />
      </Helmet>
      <div className="min-h-screen selection:bg-gold selection:text-matte-black">
        <Navbar />
        <main className="bg-matte-black px-6 pb-24 pt-28 md:pt-32">
          <div className="mx-auto max-w-5xl">
            <div className="mb-12 text-center">
              <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-5xl">
                Select a <span className="text-gold">service</span>
              </h1>
              <p className="mx-auto max-w-xl text-white/55">
                We take a <strong className="text-white/80">20% deposit</strong> to secure your slot. After payment you&apos;ll choose a time on
                our calendar.
              </p>
              <p className="mt-4 text-sm text-white/40">
                Prefer to enquire first?{' '}
                <Link to="/#booking" className="text-gold underline hover:text-white">
                  Use the booking wizard
                </Link>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {SERVICES.map((service, index) => {
                const isSelected = service.id === selectedId;
                const dep = depositPence(service.basePriceGbp);
                return (
                  <motion.button
                    key={service.id}
                    type="button"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => {
                      setSelectedId(service.id);
                      setError(null);
                    }}
                    className={`rounded-3xl border p-8 text-left transition-all ${
                      isSelected
                        ? 'border-gold bg-[#141414] shadow-lg shadow-gold/10'
                        : 'border-white/10 bg-[#111] hover:border-gold/30'
                    }`}
                  >
                    <div className="mb-2 flex items-start justify-between gap-4">
                      <h2 className="text-xl font-bold text-white">{service.title}</h2>
                      {isSelected ? <CheckCircle2 className="shrink-0 text-gold" size={22} /> : null}
                    </div>
                    <p className="mb-4 text-2xl font-bold text-gold">{service.price}</p>
                    <p className="mb-6 text-sm text-white/50">{service.description}</p>
                    <div className="rounded-xl border border-white/10 bg-matte-black/50 px-4 py-3 text-sm">
                      <span className="text-white/45">Deposit (20%): </span>
                      <span className="font-bold text-gold">{formatGbpFromPence(dep)}</span>
                    </div>
                    <span className="mt-6 inline-block text-xs font-bold uppercase tracking-wider text-gold/80">
                      Select service
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="mx-auto mt-12 max-w-lg rounded-3xl border border-gold/25 bg-[#111] p-8">
              <div className="mb-6 flex flex-col gap-1 text-center">
                <p className="text-sm text-white/45">Selected</p>
                <p className="text-xl font-bold text-white">{selected.title}</p>
                <p className="text-gold">
                  Full from £{selected.basePriceGbp} · Deposit {formatGbpFromPence(deposit)}
                </p>
              </div>

              {error ? (
                <p className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-center text-sm text-red-200">
                  {error}
                </p>
              ) : null}

              <button
                type="button"
                disabled={loading}
                onClick={handlePayDeposit}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-4 text-lg font-bold text-matte-black transition-all hover:bg-white disabled:pointer-events-none disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={22} />
                    Redirecting…
                  </>
                ) : (
                  'Pay deposit'
                )}
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
