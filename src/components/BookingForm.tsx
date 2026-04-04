/**
 * Multi-step booking wizard — Formspree + Cal.com.
 * @license SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, useMemo, FormEvent, ChangeEvent, FocusEvent } from 'react';
import { Link } from 'react-router-dom';
import { useForm, ValidationError } from '@formspree/react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Phone,
  MessageCircle,
  ChevronDown,
  CheckCircle2,
  Calendar,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import {
  SERVICES,
  ITQAN_BOOKING_SERVICE_EVENT,
  parseBookingServiceFromUrl,
} from '../data/services';
import { DIRT_LEVELS, VEHICLE_TYPES } from '../booking/constants';
import { estimatePriceGbp, formatEstimatedPrice } from '../booking/pricing';
import { getCalBookingUrl } from '../booking/calcom';

const FORMSPREE_FORM_ID = import.meta.env.VITE_FORMSPREE_FORM_ID ?? 'xlgopdak';

const STEP_LABELS = ['Vehicle', 'Condition', 'Package', 'Your details'] as const;
const TOTAL_STEPS = STEP_LABELS.length;

const initialFormState = {
  name: '',
  phone: '',
  email: '',
  registration: '',
  service: 'full',
  vehicleType: '',
  vehicleLabel: '',
  dirtLevel: '',
  dirtLabel: '',
  notes: '',
};

export function BookingForm() {
  const [step, setStep] = useState(1);
  const [formState, setFormState] = useState(initialFormState);

  const [formspreeState, formspreeSubmit, resetFormspree] = useForm(FORMSPREE_FORM_ID);

  const [serviceMenuOpen, setServiceMenuOpen] = useState(false);
  const servicePickerRef = useRef<HTMLDivElement>(null);

  const [errors, setErrors] = useState({
    name: '',
    phone: '',
    email: '',
    registration: '',
  });

  const estimatedGbp = useMemo(
    () =>
      formState.vehicleType && formState.dirtLevel
        ? estimatePriceGbp(formState.service, formState.vehicleType, formState.dirtLevel)
        : null,
    [formState.service, formState.vehicleType, formState.dirtLevel],
  );

  const calUrl = getCalBookingUrl(formState.service);

  const validateField = (name: string, value: string) => {
    let error = '';
    switch (name) {
      case 'name':
        if (!value.trim()) error = 'Name is required';
        else if (value.trim().length < 2) error = 'Name must be at least 2 characters';
        break;
      case 'phone':
        if (!value.trim()) error = 'Phone number is required';
        else if (!/^[\d\s\+\-\(\)]{10,15}$/.test(value.replace(/\s/g, '')))
          error = 'Please enter a valid phone number';
        break;
      case 'email':
        if (!value.trim()) error = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = 'Please enter a valid email address';
        break;
      case 'registration': {
        const compact = value.replace(/\s/g, '');
        if (!value.trim()) error = 'Car registration is required';
        else if (compact.length < 2) error = 'Enter a valid registration';
        else if (compact.length > 12) error = 'Registration looks too long';
        else if (!/^[A-Za-z0-9]+$/.test(compact)) error = 'Use letters and numbers only';
        break;
      }
    }
    return error;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));

    if (name in errors && (value.trim() !== '' || errors[name as keyof typeof errors] !== '')) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name in errors) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const setVehicle = (id: string, label: string) => {
    setFormState((prev) => ({ ...prev, vehicleType: id, vehicleLabel: label }));
  };

  const setDirt = (id: string, label: string) => {
    setFormState((prev) => ({ ...prev, dirtLevel: id, dirtLabel: label }));
  };

  useEffect(() => {
    const syncService = (forcedId?: string) => {
      const next = forcedId ?? parseBookingServiceFromUrl();
      if (next && SERVICES.some((s) => s.id === next)) {
        setFormState((prev) => ({ ...prev, service: next }));
      }
    };

    syncService();

    const onHashChange = () => {
      if (window.location.hash === '#booking') syncService();
    };

    const onPrefill = (e: Event) => {
      const ce = e as CustomEvent<string>;
      if (typeof ce.detail === 'string') syncService(ce.detail);
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener(ITQAN_BOOKING_SERVICE_EVENT, onPrefill);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener(ITQAN_BOOKING_SERVICE_EVENT, onPrefill);
    };
  }, []);

  useEffect(() => {
    if (!formspreeState.succeeded) return;
    setFormState({ ...initialFormState });
    setStep(1);
    setErrors({
      name: '',
      phone: '',
      email: '',
      registration: '',
    });
    const id = window.setTimeout(() => resetFormspree(), 5000);
    return () => window.clearTimeout(id);
  }, [formspreeState.succeeded, resetFormspree]);

  useEffect(() => {
    if (!serviceMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setServiceMenuOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (servicePickerRef.current?.contains(e.target as Node)) return;
      setServiceMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [serviceMenuOpen]);

  const canContinue =
    (step === 1 && formState.vehicleType !== '') ||
    (step === 2 && formState.dirtLevel !== '') ||
    step === 3;

  const goNext = () => {
    if (step < TOTAL_STEPS && canContinue) setStep((s) => s + 1);
  };

  const goBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServiceMenuOpen(false);

    const newErrors = {
      name: validateField('name', formState.name),
      phone: validateField('phone', formState.phone),
      email: validateField('email', formState.email),
      registration: validateField('registration', formState.registration),
    };

    setErrors(newErrors);

    if (Object.values(newErrors).some((err) => err !== '')) {
      return;
    }

    await formspreeSubmit(e);
  };

  return (
    <section id="booking" className="py-24 px-6 bg-[#080808]">
      <div className="max-w-4xl mx-auto">
        <div className="overflow-visible rounded-[2rem] border border-white/5 bg-[#111] shadow-2xl">
          <div className="grid grid-cols-1 md:grid-cols-5">
            <div className="flex flex-col justify-between rounded-t-[2rem] bg-gold p-10 text-matte-black md:col-span-2 md:rounded-bl-[2rem] md:rounded-br-none md:rounded-tl-[2rem] md:rounded-tr-none">
              <div>
                <h2 className="text-3xl font-bold mb-4">Book Your Session</h2>
                <p className="font-medium opacity-80 mb-8">
                  Tell us about your vehicle, then choose a package. Final quote confirmed before we start.
                </p>

                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-matte-black/10 p-3 rounded-full">
                      <Phone size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider opacity-60">Call Us</p>
                      <p className="font-bold">07000 000 000</p>
                      <p className="mt-0.5 text-[10px] font-medium opacity-70">Replace with your business number</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="bg-matte-black/10 p-3 rounded-full">
                      <MessageCircle size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider opacity-60">WhatsApp</p>
                      <p className="font-bold">+44 7000 000 000</p>
                      <p className="mt-0.5 text-[10px] font-medium opacity-70">Replace with your WhatsApp</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12">
                <span className="text-4xl font-bold opacity-20">إِتْقَان</span>
              </div>
            </div>

            <div className="rounded-b-[2rem] p-10 md:col-span-3 md:rounded-bl-none md:rounded-br-[2rem] md:rounded-tl-none md:rounded-tr-[2rem]">
              <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-bold uppercase tracking-widest text-white/40">
                  Step {step} of {TOTAL_STEPS}
                </p>
                <p className="text-sm font-medium text-gold">{STEP_LABELS[step - 1]}</p>
              </div>

              <div className="mb-6 flex gap-1">
                {STEP_LABELS.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors ${
                      i + 1 <= step ? 'bg-gold' : 'bg-white/10'
                    }`}
                    aria-hidden
                  />
                ))}
              </div>

              {formspreeState.succeeded && (
                <div
                  className="mb-6 flex items-center gap-3 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-200"
                  role="status"
                >
                  <CheckCircle2 className="shrink-0 text-green-400" size={20} />
                  <p>
                    Thank you — your booking request was sent. We will contact you shortly to confirm. You can still
                    pick a slot on Cal.com below if you have not already.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                <input type="hidden" name="_subject" value="Itqan Detailing UK — Booking request" />
                <input type="hidden" name="_replyto" value={formState.email} />
                <input type="hidden" name="service" value={formState.service} />
                <input type="hidden" name="vehicleType" value={formState.vehicleType} />
                <input type="hidden" name="vehicleLabel" value={formState.vehicleLabel} />
                <input type="hidden" name="dirtLevel" value={formState.dirtLevel} />
                <input type="hidden" name="dirtLabel" value={formState.dirtLabel} />
                <input
                  type="hidden"
                  name="estimatedPriceGbp"
                  value={estimatedGbp !== null ? String(estimatedGbp) : ''}
                />

                <ValidationError
                  errors={formspreeState.errors}
                  className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                />

                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step1"
                      role="radiogroup"
                      aria-label="Vehicle type"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <p className="text-sm text-white/60">What type of vehicle are we detailing?</p>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {VEHICLE_TYPES.map((v) => {
                          const selected = formState.vehicleType === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setVehicle(v.id, v.label)}
                              className={`rounded-xl border px-3 py-3 text-left text-sm font-medium transition-all ${
                                selected
                                  ? 'border-gold bg-white/10 text-gold'
                                  : 'border-white/10 bg-white/5 text-white hover:border-white/20'
                              }`}
                            >
                              {v.label}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step2"
                      role="radiogroup"
                      aria-label="How dirty is the car"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <p className="text-sm text-white/60">
                        How dirty is the car? This helps us estimate time and price fairly.
                      </p>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {DIRT_LEVELS.map((d) => {
                          const selected = formState.dirtLevel === d.id;
                          return (
                            <button
                              key={d.id}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => setDirt(d.id, d.label)}
                              className={`group overflow-hidden rounded-xl border text-left transition-all ${
                                selected ? 'border-gold ring-1 ring-gold' : 'border-white/10 hover:border-white/25'
                              }`}
                            >
                              <div className="relative aspect-[4/3] overflow-hidden bg-black/40">
                                <img
                                  src={d.imageSrc}
                                  alt={d.imageAlt}
                                  width={600}
                                  height={450}
                                  loading="lazy"
                                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                                <span className="absolute bottom-2 left-2 right-2 text-sm font-bold text-white">
                                  {d.label}
                                </span>
                              </div>
                              <p className="p-3 text-xs leading-relaxed text-white/55">{d.description}</p>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-4"
                    >
                      <div className="space-y-2">
                        <label
                          id="booking-service-label"
                          htmlFor="booking-service-trigger"
                          className="text-xs font-bold uppercase tracking-widest text-white/40"
                        >
                          Service package
                        </label>
                        <div ref={servicePickerRef} className="relative">
                          <button
                            id="booking-service-trigger"
                            type="button"
                            className={`flex w-full cursor-pointer items-center justify-between rounded-xl border bg-white/5 py-3 pl-4 pr-10 text-left text-white outline-none transition-all ${
                              serviceMenuOpen ? 'border-gold' : 'border-white/10 focus:border-gold'
                            }`}
                            aria-expanded={serviceMenuOpen}
                            aria-haspopup="listbox"
                            aria-labelledby="booking-service-label"
                            onClick={() => setServiceMenuOpen((o) => !o)}
                          >
                            <span>
                              {SERVICES.find((s) => s.id === formState.service)?.title ?? 'Select service'}
                            </span>
                            <ChevronDown
                              size={20}
                              className={`shrink-0 text-white/40 transition-transform ${
                                serviceMenuOpen ? 'rotate-180' : ''
                              }`}
                              aria-hidden
                            />
                          </button>
                          <AnimatePresence>
                            {serviceMenuOpen && (
                              <motion.ul
                                key="service-list"
                                role="listbox"
                                aria-labelledby="booking-service-label"
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                transition={{ duration: 0.15 }}
                                className="absolute left-0 right-0 z-50 mt-1 max-h-64 overflow-auto rounded-xl border border-white/10 bg-[#111] py-1 shadow-2xl shadow-black/60"
                              >
                                {SERVICES.map((s) => (
                                  <li
                                    key={s.id}
                                    role="option"
                                    aria-selected={formState.service === s.id}
                                    className={`cursor-pointer px-4 py-3 text-sm text-white transition-colors hover:bg-white/10 ${
                                      formState.service === s.id ? 'bg-white/5 text-gold' : ''
                                    }`}
                                    onClick={() => {
                                      setFormState((prev) => ({ ...prev, service: s.id }));
                                      setServiceMenuOpen(false);
                                    }}
                                  >
                                    {s.title}
                                  </li>
                                ))}
                              </motion.ul>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {estimatedGbp !== null ? (
                        <div className="rounded-xl border border-gold/30 bg-gold/10 px-4 py-4">
                          <p className="text-xs font-bold uppercase tracking-wider text-gold/80">Your estimate</p>
                          <p className="mt-1 text-2xl font-bold text-white">{formatEstimatedPrice(estimatedGbp)}</p>
                          <p className="mt-2 text-xs leading-relaxed text-white/50">
                            Based on your vehicle size and condition. We confirm the exact price before your appointment.
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-white/45">Complete vehicle and condition steps for a live estimate.</p>
                      )}
                    </motion.div>
                  )}

                  {step === 4 && (
                    <motion.div
                      key="step4"
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -12 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      {estimatedGbp !== null && (
                        <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                          <span className="text-white/50">Package: </span>
                          <span className="font-medium text-white">
                            {SERVICES.find((s) => s.id === formState.service)?.title}
                          </span>
                          <span className="mx-2 text-white/30">·</span>
                          <span className="text-gold font-bold">{formatEstimatedPrice(estimatedGbp)}</span>
                        </div>
                      )}

                      {calUrl ? (
                        <a
                          href={calUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/10 py-4 font-bold text-gold transition-all hover:bg-gold/20"
                        >
                          <Calendar size={20} />
                          Choose a time — Cal.com
                          <ExternalLink size={16} className="opacity-70" />
                        </a>
                      ) : (
                        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-100/90">
                          Cal.com link could not be resolved. Set{' '}
                          <code className="rounded bg-black/30 px-1">VITE_CAL_USERNAME</code> or{' '}
                          <code className="rounded bg-black/30 px-1">VITE_CAL_URL_*</code> in{' '}
                          <code className="rounded bg-black/30 px-1">.env</code> (see .env.example).
                        </p>
                      )}

                      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-white/40">Full Name</label>
                          <input
                            name="name"
                            type="text"
                            className={`w-full bg-white/5 border ${
                              errors.name ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-gold'
                            } rounded-xl px-4 py-3 outline-none transition-all`}
                            placeholder="John Doe"
                            value={formState.name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                          />
                          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold uppercase tracking-widest text-white/40">Phone Number</label>
                          <input
                            name="phone"
                            type="tel"
                            className={`w-full bg-white/5 border ${
                              errors.phone ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-gold'
                            } rounded-xl px-4 py-3 outline-none transition-all`}
                            placeholder="07000 000 000"
                            value={formState.phone}
                            onChange={handleChange}
                            onBlur={handleBlur}
                          />
                          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-white/40">Email Address</label>
                        <input
                          name="email"
                          type="email"
                          className={`w-full bg-white/5 border ${
                            errors.email ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-gold'
                          } rounded-xl px-4 py-3 outline-none transition-all`}
                          placeholder="john@example.com"
                          value={formState.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                        <ValidationError errors={formspreeState.errors} field="email" className="text-red-500 text-xs mt-1" />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-white/40">Car registration</label>
                        <input
                          name="registration"
                          type="text"
                          autoCapitalize="characters"
                          className={`w-full bg-white/5 border ${
                            errors.registration
                              ? 'border-red-500 focus:border-red-500'
                              : 'border-white/10 focus:border-gold'
                          } rounded-xl px-4 py-3 outline-none transition-all`}
                          placeholder="e.g. AB12 CDE"
                          value={formState.registration}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        {errors.registration && (
                          <p className="text-red-500 text-xs mt-1">{errors.registration}</p>
                        )}
                        <ValidationError
                          errors={formspreeState.errors}
                          field="registration"
                          className="text-red-500 text-xs mt-1"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-white/40">
                          Notes <span className="font-normal text-white/35">(optional)</span>
                        </label>
                        <textarea
                          name="notes"
                          rows={3}
                          className="w-full resize-y bg-white/5 border border-white/10 focus:border-gold rounded-xl px-4 py-3 outline-none transition-all text-white placeholder:text-white/30"
                          placeholder="Access, parking, extras…"
                          value={formState.notes}
                          onChange={handleChange}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={goBack}
                    disabled={step === 1}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:bg-white/5 disabled:pointer-events-none disabled:opacity-35"
                  >
                    <ArrowLeft size={18} />
                    Back
                  </button>

                  {step < TOTAL_STEPS ? (
                    <button
                      type="button"
                      onClick={goNext}
                      disabled={!canContinue}
                      className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2 text-sm font-bold text-matte-black transition-colors hover:bg-white disabled:pointer-events-none disabled:opacity-45"
                    >
                      Continue
                      <ArrowRight size={18} />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={formspreeState.submitting}
                      className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3 text-sm font-bold text-matte-black shadow-lg shadow-gold/10 transition-colors hover:bg-white disabled:pointer-events-none disabled:opacity-60"
                    >
                      {formspreeState.submitting ? 'Sending…' : 'Send booking request'}
                    </button>
                  )}
                </div>

                <p className="text-center text-xs leading-relaxed text-white/45">
                  By submitting, you agree to our{' '}
                  <Link to="/privacy" className="text-gold underline hover:text-white">
                    Privacy Policy
                  </Link>
                  . Enquiries are sent through Formspree for us to respond to you.
                </p>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
