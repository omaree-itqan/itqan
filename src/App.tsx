/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Helmet } from 'react-helmet-async';
import { Navigate, Route, Routes } from 'react-router-dom';
import { motion } from 'motion/react';
import { Analytics } from '@vercel/analytics/react';
import { Navbar, Footer } from './components/SiteChrome';
import { BookingForm } from './components/BookingForm';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { BookDepositPage } from './pages/BookDepositPage';
import { BookingConfirmedPage } from './pages/BookingConfirmedPage';
import { DEFAULT_SITE_URL, HERO_IMAGE_URL, SITE_NAME } from './site-config';
import {
  ChevronRight,
  Star,
  ShieldCheck,
  Clock,
  MapPin,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

import { SERVICES, BOOKING_SERVICE_PARAM, ITQAN_BOOKING_SERVICE_EVENT } from './data/services';

interface Testimonial {
  id: number;
  name: string;
  car: string;
  text: string;
  rating: number;
}

/** Value props shown below service packages */
const CUSTOMER_OUTCOMES = [
  'Save hours of cleaning time',
  'Professional-grade products & techniques',
  'Long-lasting results you can see and feel',
  'A car you’re proud to drive',
] as const;

const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: 'James Harrison',
    car: 'Porsche 911 GT3',
    text: 'The attention to detail is unmatched. My car looks better than the day I picked it up from the showroom. Truly lives up to the name Itqan.',
    rating: 5,
  },
  {
    id: 2,
    name: 'Sarah Jenkins',
    car: 'Range Rover Sport',
    text: 'Highly professional mobile service. They came to my office and did an incredible job on a full detail. Highly recommended for busy professionals.',
    rating: 5,
  },
  {
    id: 3,
    name: 'Mohammed Al-Fayed',
    car: 'Bentley Continental GT',
    text: 'Excellent service. The premium detail brought the paint back to life — the gold standard of detailing in the UK.',
    rating: 5,
  },
];

const GALLERY_ITEMS = [
  {
    src: 'https://images.unsplash.com/photo-1601362840469-51e4d8d59085?auto=format&fit=crop&q=80&w=800',
    alt: 'High-gloss black saloon after exterior detailing and paint refinement',
  },
  {
    src: 'https://images.unsplash.com/photo-1552930294-6b595f4c2974?auto=format&fit=crop&q=80&w=800',
    alt: 'Sports car exterior hand wash and finish in professional detailing bay',
  },
  {
    src: 'https://images.unsplash.com/photo-1597404294360-feeeda04612e?auto=format&fit=crop&q=80&w=800',
    alt: 'Luxury vehicle cabin and leather interior conditioning after deep clean',
  },
  {
    src: 'https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&q=80&w=800',
    alt: 'Wheel and brake caliper deep clean on performance car',
  },
  {
    src: 'https://images.unsplash.com/photo-1507136566006-cfc505b114fc?auto=format&fit=crop&q=80&w=800',
    alt: 'SUV paint surface with swirl-free gloss after machine enhancement',
  },
  {
    src: 'https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&q=80&w=800',
    alt: 'Deep gloss paint finish with reflective metallic flake after machine enhancement',
  },
] as const;

// --- Components ---

const Hero = () => {
  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={HERO_IMAGE_URL}
          alt="Premium mobile car detailing UK — professional hand finishing on luxury vehicle paintwork" 
          width={2000}
          height={1333}
          className="h-full w-full object-cover opacity-40"
          fetchPriority="high"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-matte-black via-transparent to-matte-black" />
      </div>

      <div className="relative z-10 text-center px-6 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-gold font-bold tracking-[0.3em] text-sm md:text-base mb-4 block">
            إِتْقَان • PERFECTION REDEFINED
          </span>
          <h1 className="text-5xl md:text-8xl font-bold mb-6 tracking-tighter leading-none">
            Precision in <br />
            <span className="text-gold">Every Detail</span>
          </h1>
          <p className="text-lg md:text-xl text-white/70 mb-10 max-w-2xl mx-auto font-light">
            Leading <strong className="font-medium text-white/85">mobile car detailing in the UK</strong> — showroom-quality results at your home or
            office, so you drive away proud of your car without spending your weekend cleaning it.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/book" 
              className="bg-gold text-matte-black px-10 py-4 rounded-full font-bold text-lg hover:bg-white transition-all flex items-center justify-center gap-2 group"
            >
              Reserve Your Slot
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </a>
            <a 
              href="/#services" 
              className="border border-white/20 backdrop-blur-sm px-10 py-4 rounded-full font-bold text-lg hover:bg-white/10 transition-all"
            >
              Our Services
            </a>
          </div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div 
        animate={{ y: [0, 10, 0] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 text-gold/50"
      >
        <div className="w-6 h-10 border-2 border-gold/30 rounded-full flex justify-center p-1">
          <div className="w-1 h-2 bg-gold rounded-full" />
        </div>
      </motion.div>
    </section>
  );
};

const Services = () => {
  return (
    <section id="services" className="py-24 px-6 bg-matte-black">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Luxury Care Packages</h2>
          <div className="w-20 h-1 bg-gold mx-auto mb-6" />
          <p className="max-w-2xl mx-auto text-white/60">
            We don’t just clean cars — we restore pride in how yours looks and feels.{' '}
            <span className="text-white/80">Mobile detailing in and around Birmingham</span> with packages built around real outcomes: gloss, freshness,
            protection, and time back in your day. <span className="text-white/80">From</span> pricing is clear up front; we confirm your exact quote
            once we know your vehicle’s size and condition.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {SERVICES.map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="bg-[#111] border border-white/5 p-8 rounded-3xl hover:border-gold/30 transition-all group flex flex-col h-full"
            >
              <h3 className="text-2xl font-bold mb-2 group-hover:text-gold transition-colors">{service.title}</h3>
              <div className="mb-4">
                <div className="text-gold font-bold text-xl">{service.price}</div>
                {service.priceNote ? (
                  <p className="mt-2 text-xs leading-relaxed text-white/40">{service.priceNote}</p>
                ) : null}
              </div>
              <p className="mb-6 flex-grow text-sm text-white/50">{service.description}</p>
              
              <ul className="space-y-3 mb-5">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-center gap-2 text-xs text-white/70">
                    <CheckCircle2 size={14} className="shrink-0 text-gold" />
                    {benefit}
                  </li>
                ))}
              </ul>

              <p className="mb-8 text-xs italic leading-relaxed text-white/45">“{service.outcome}”</p>

              <a
                href={`/book?${BOOKING_SERVICE_PARAM}=${encodeURIComponent(service.id)}`}
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent(ITQAN_BOOKING_SERVICE_EVENT, { detail: service.id }),
                  )
                }
                className="mt-auto block w-full rounded-xl border border-gold/50 py-3 text-center text-sm font-bold transition-all hover:bg-gold hover:text-matte-black"
              >
                Pay deposit &amp; book
              </a>
            </motion.div>
          ))}
        </div>

        <div className="mx-auto mt-20 max-w-4xl rounded-3xl border border-gold/20 bg-[#111] px-8 py-10 md:px-12">
          <h3 className="mb-2 text-center text-xl font-bold text-white md:text-2xl">What our customers get</h3>
          <p className="mb-8 text-center text-sm text-white/50">
            The same reasons owners book us again and recommend us — not just a wash, but a result worth paying for.
          </p>
          <ul className="mx-auto grid gap-4 sm:grid-cols-2">
            {CUSTOMER_OUTCOMES.map((line) => (
              <li key={line} className="flex items-start gap-3 text-sm text-white/75">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-gold" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mx-auto mt-14 max-w-2xl text-center text-sm leading-relaxed text-white/45">
          <span className="font-medium text-white/55">Vehicle size &amp; condition:</span> Larger vehicles such as SUVs and MPVs, or cars needing
          extra decontamination, typically carry a fair supplement (often around £20–£50 for size, more if heavily soiled). We always agree the
          figure with you before we book — no surprises on the day.
        </p>
      </div>
    </section>
  );
};

const Gallery = () => {
  return (
    <section id="gallery" className="py-24 bg-[#050505]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">The Result of Itqan</h2>
            <p className="text-white/60">
              Before-and-after quality you can see — from embedded grime gone to gloss and depth restored. Real transformations, not quick wipes.
            </p>
          </div>
          <a href="#" className="text-gold font-bold flex items-center gap-2 hover:underline">
            View Full Portfolio <ArrowRight size={18} />
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {GALLERY_ITEMS.map(({ src, alt }, i) => (
            <motion.div 
              key={src}
              whileHover={{ scale: 1.02 }}
              className="aspect-square overflow-hidden rounded-2xl relative group"
            >
              <img 
                src={src} 
                alt={alt}
                width={800}
                height={800}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-matte-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white font-bold tracking-widest text-xs border border-white/40 px-4 py-2 rounded-full">VIEW DETAIL</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const WhyUs = () => {
  const features = [
    { icon: <MapPin className="text-gold" />, title: 'Fully Mobile Service', desc: 'We bring our premium studio to your home or office.' },
    { icon: <ShieldCheck className="text-gold" />, title: 'Premium Products', desc: 'Only the world\'s finest chemicals and tools touch your car.' },
    { icon: <Star className="text-gold" />, title: 'Attention to Detail', desc: 'Every crevice and corner is meticulously cleaned and protected.' },
    { icon: <Clock className="text-gold" />, title: 'Time Efficient', desc: 'Professional results without disrupting your daily schedule.' },
    { icon: <CheckCircle2 className="text-gold" />, title: 'Trusted Local Service', desc: 'A reputation built on excellence and customer satisfaction.' },
    { icon: <ShieldCheck className="text-gold" />, title: 'Satisfaction Guaranteed', desc: 'We don\'t leave until your vehicle is absolutely perfect.' },
  ];

  return (
    <section id="why-us" className="py-24 px-6 bg-matte-black">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-8 leading-tight">Why Discerning Owners <br /><span className="text-gold">Choose Itqan</span></h2>
            <p className="text-white/60 mb-12 text-lg font-light">
              In Arabic, &quot;Itqan&quot; means the quality of excellence and perfection. This isn&apos;t just our name — it&apos;s our standard.
              You&apos;re not paying for &quot;cleaning&quot; alone; you&apos;re investing in how your car looks, feels, and holds its value every time you
              drive.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {features.map((f, i) => (
                <div key={i} className="flex gap-4">
                  <div className="mt-1">{f.icon}</div>
                  <div>
                    <h3 className="mb-1 text-base font-bold">{f.title}</h3>
                    <p className="text-xs text-white/40">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -inset-4 border border-gold/20 rounded-3xl -z-10" />
            <img 
              src="https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&q=80&w=1000" 
              alt="UK mobile detailing — polished coupe after full exterior and gloss enhancement" 
              width={1000}
              height={750}
              loading="lazy"
              className="rounded-2xl shadow-2xl grayscale transition-all duration-1000 hover:grayscale-0"
              referrerPolicy="no-referrer"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  return (
    <section className="py-24 px-6 bg-matte-black">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Client Testimonials</h2>
          <p className="text-white/40">Hear from our satisfied luxury vehicle owners.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="bg-[#111] p-8 rounded-3xl border border-white/5 relative">
              <div className="flex gap-1 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} size={16} className="fill-gold text-gold" />
                ))}
              </div>
              <p className="text-white/80 italic mb-6">"{t.text}"</p>
              <div>
                <h3 className="font-bold">{t.name}</h3>
                <p className="text-xs text-gold">{t.car}</p>
              </div>
              <div className="absolute top-8 right-8 opacity-10">
                <Star size={40} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const canonicalBase = (import.meta.env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/$/, '');

function HomePage() {
  return (
    <>
      <Helmet>
        <title>{SITE_NAME} | Premium Mobile Car Detailing &amp; Paint Enhancement</title>
        <meta
          name="description"
          content="Premium mobile car detailing across the UK — full detail, paint enhancement &amp; valet. We come to you. Book Itqan for lasting gloss and protection."
        />
        <link rel="canonical" href={`${canonicalBase}/`} />
      </Helmet>
      <div className="min-h-screen selection:bg-gold selection:text-matte-black">
        <Navbar />
        <main>
          <Hero />
          <Services />
          <Gallery />
          <WhyUs />
          <BookingForm />
          <Testimonials />
        </main>
        <Footer />
      </div>
    </>
  );
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/book" element={<BookDepositPage />} />
        <Route path="/booking-confirmed" element={<BookingConfirmedPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Analytics />
    </>
  );
}
