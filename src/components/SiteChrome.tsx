import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone,
  MessageCircle,
  Star,
  Shield,
  MapPin,
  Menu,
  X,
  Instagram,
  Facebook,
  Twitter,
} from 'lucide-react';

export const Logo = () => (
  <div className="relative flex h-10 w-10 items-center justify-center">
    <Shield className="fill-matte-black text-gold" size={32} strokeWidth={1.5} />
    <div className="absolute -left-1 -top-1 text-gold">
      <Star size={10} fill="currentColor" className="animate-pulse" />
    </div>
  </div>
);

export const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Services', href: '/#services' },
    { name: 'Gallery', href: '/#gallery' },
    { name: 'Why Us', href: '/#why-us' },
    { name: 'Book Now', href: '/book' },
  ];

  return (
    <nav
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        isScrolled ? 'border-b border-gold/20 bg-matte-black/90 py-4 backdrop-blur-md' : 'bg-transparent py-6'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
        <Link to="/" className="flex items-center gap-3">
          <Logo />
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tighter text-white md:text-2xl">
              ITQAN <span className="text-gold">DETAILING</span> UK
            </span>
            <span className="text-[10px] font-medium tracking-[0.2em] text-gold opacity-80">
              إِتْقَان • EXCELLENCE
            </span>
          </div>
        </Link>

        <div className="hidden items-center space-x-8 md:flex">
          {navLinks.map((link) => (
            <a key={link.name} href={link.href} className="text-sm font-medium tracking-wide transition-colors hover:text-gold">
              {link.name}
            </a>
          ))}
          <a
            href="tel:07000000000"
            className="flex transform items-center gap-2 rounded-full bg-gold px-5 py-2 text-sm font-bold text-matte-black transition-all hover:scale-105 hover:bg-white"
          >
            <Phone size={16} />
            Call Now
          </a>
        </div>

        <button type="button" className="text-white md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute left-0 top-full flex w-full flex-col space-y-6 border-b border-gold/20 bg-matte-black px-6 py-8 md:hidden"
          >
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="border-b border-white/5 pb-2 text-lg font-medium"
              >
                {link.name}
              </a>
            ))}
            <div className="flex flex-col gap-4 pt-4">
              <a
                href="tel:07000000000"
                className="flex items-center justify-center gap-2 rounded-xl bg-gold py-4 font-bold text-matte-black"
              >
                <Phone size={20} />
                Call Now
              </a>
              <a
                href="https://wa.me/447000000000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-green-600 py-4 font-bold text-white"
              >
                <MessageCircle size={20} />
                WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export const Footer = () => {
  return (
    <footer className="border-t border-white/5 bg-[#050505] px-6 pb-10 pt-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-16 grid grid-cols-1 gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-6 flex items-center gap-3">
              <Logo />
              <div className="flex flex-col">
                <span className="text-2xl font-bold tracking-tighter text-white">
                  ITQAN <span className="text-gold">DETAILING</span> UK
                </span>
                <span className="text-xs font-medium tracking-[0.2em] text-gold opacity-80">إِتْقَان • EXCELLENCE</span>
              </div>
            </div>
            <p className="mb-8 max-w-sm text-white/40">
              The UK&apos;s premier mobile detailing service. We specialize in high-end automotive care, paint enhancement, and meticulous
              restoration for luxury vehicles.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="rounded-full bg-white/5 p-3 transition-all hover:bg-gold hover:text-matte-black"
                aria-label="Instagram"
              >
                <Instagram size={20} />
              </a>
              <a
                href="#"
                className="rounded-full bg-white/5 p-3 transition-all hover:bg-gold hover:text-matte-black"
                aria-label="Facebook"
              >
                <Facebook size={20} />
              </a>
              <a
                href="#"
                className="rounded-full bg-white/5 p-3 transition-all hover:bg-gold hover:text-matte-black"
                aria-label="X (Twitter)"
              >
                <Twitter size={20} />
              </a>
            </div>
          </div>

          <div>
            <p className="mb-6 text-xs font-bold uppercase tracking-widest text-gold">Quick Links</p>
            <ul className="space-y-4 text-sm text-white/60">
              <li>
                <a href="/#services" className="transition-colors hover:text-gold">
                  Services
                </a>
              </li>
              <li>
                <a href="/#gallery" className="transition-colors hover:text-gold">
                  Gallery
                </a>
              </li>
              <li>
                <a href="/#why-us" className="transition-colors hover:text-gold">
                  Why Choose Us
                </a>
              </li>
              <li>
                <a href="/book" className="transition-colors hover:text-gold">
                  Book Now
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="mb-6 text-xs font-bold uppercase tracking-widest text-gold">Contact Us</p>
            <ul className="space-y-4 text-sm text-white/60">
              <li className="flex items-center gap-3">
                <Phone size={16} className="text-gold" /> 07000 000 000
              </li>
              <li className="flex items-center gap-3">
                <MessageCircle size={16} className="text-gold" /> WhatsApp Support
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={16} className="text-gold" /> Mobile Service - UK Wide
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-8 text-xs text-white/30 md:flex-row">
          <p>© {new Date().getFullYear()} Itqan Detailing UK. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link to="/terms" className="transition-colors hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>

      <a
        href="https://wa.me/447000000000"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center justify-center rounded-full bg-green-600 p-4 text-white shadow-2xl transition-transform hover:scale-110"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={28} />
      </a>
    </footer>
  );
};
