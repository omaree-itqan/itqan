/**
 * Local API for Stripe Checkout, webhooks, and session verification.
 * Run: pnpm dev:api  (see .env.example for Stripe CLI webhook forwarding).
 */
import 'dotenv/config';
import express from 'express';
import Stripe from 'stripe';
import {
  depositPenceFromFullGbp,
  getServerService,
} from './servicesCatalog';
import { appendBookingIfNew } from './bookingsStore';

const PORT = Number(process.env.PORT) || 5174;
const stripeSecret = process.env.STRIPE_SECRET_KEY;
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
const clientUrl = (process.env.CLIENT_URL || 'http://localhost:3000').replace(/\/$/, '');

if (!stripeSecret) {
  console.warn('[api] STRIPE_SECRET_KEY is missing — checkout will fail until set.');
}

const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

const app = express();

// Webhook must receive the raw body for signature verification (registered before express.json()).
app.post(
  '/api/webhook',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    if (!stripe || !webhookSecret) {
      res.status(503).send('Stripe webhook not configured');
      return;
    }

    const sig = req.headers['stripe-signature'];
    if (!sig || typeof sig !== 'string') {
      res.status(400).send('Missing stripe-signature');
      return;
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      console.error('[webhook] Signature verification failed:', message);
      res.status(400).send(`Webhook Error: ${message}`);
      return;
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const md = session.metadata ?? {};
      const serviceId = md.service_id ?? '';
      const serviceName = md.service_name ?? '';
      const fullPriceRaw = md.full_price ?? '';
      const depositRaw = md.deposit_amount ?? '';

      const fullPriceGbp = Number.parseInt(fullPriceRaw, 10);
      const depositPence = Number.parseInt(depositRaw, 10);

      if (
        serviceId &&
        serviceName &&
        Number.isFinite(fullPriceGbp) &&
        Number.isFinite(depositPence) &&
        session.id
      ) {
        const saved = await appendBookingIfNew({
          stripeSessionId: session.id,
          serviceId,
          serviceName,
          fullPriceGbp,
          depositPence,
          status: 'deposit_paid',
        });
        if (saved) {
          console.log('[webhook] Booking stored:', saved.id, saved.serviceName);
        } else {
          console.log('[webhook] Duplicate session skipped:', session.id);
        }
      } else {
        console.warn('[webhook] Missing metadata on session', session.id);
      }
    }

    res.json({ received: true });
  },
);

app.use(express.json());

app.post('/api/create-checkout-session', async (req, res) => {
  if (!stripe) {
    res.status(503).json({ error: 'Stripe is not configured' });
    return;
  }

  const serviceId = typeof req.body?.serviceId === 'string' ? req.body.serviceId : '';
  const svc = getServerService(serviceId);
  if (!svc) {
    res.status(400).json({ error: 'Invalid serviceId' });
    return;
  }

  const depositPence = depositPenceFromFullGbp(svc.basePriceGbp);
  const cancelUrl = `${clientUrl}/book?service=${encodeURIComponent(serviceId)}`;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      currency: 'gbp',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'gbp',
            unit_amount: depositPence,
            product_data: {
              name: `Deposit — ${svc.title}`,
              description: `20% deposit toward ${svc.title} (full service from £${svc.basePriceGbp})`,
            },
          },
        },
      ],
      success_url: `${clientUrl}/booking-confirmed?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: cancelUrl,
      metadata: {
        service_id: svc.id,
        service_name: svc.title,
        full_price: String(svc.basePriceGbp),
        deposit_amount: String(depositPence),
      },
    });

    if (!session.url) {
      res.status(500).json({ error: 'No checkout URL returned' });
      return;
    }

    res.json({ url: session.url });
  } catch (e) {
    console.error('[checkout]', e);
    const message = e instanceof Error ? e.message : 'Checkout failed';
    res.status(500).json({ error: message });
  }
});

app.get('/api/verify-session', async (req, res) => {
  if (!stripe) {
    res.status(503).json({ error: 'Stripe is not configured' });
    return;
  }

  const sessionId = typeof req.query.session_id === 'string' ? req.query.session_id : '';
  if (!sessionId.startsWith('cs_')) {
    res.status(400).json({ error: 'Invalid session_id' });
    return;
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== 'paid') {
      res.status(402).json({ error: 'Payment not completed', payment_status: session.payment_status });
      return;
    }

    const md = session.metadata ?? {};
    res.json({
      ok: true,
      service_id: md.service_id ?? '',
      service_name: md.service_name ?? '',
      full_price: md.full_price ?? '',
      deposit_amount: md.deposit_amount ?? '',
    });
  } catch (e) {
    console.error('[verify-session]', e);
    const message = e instanceof Error ? e.message : 'Verification failed';
    res.status(400).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`[api] listening on http://127.0.0.1:${PORT}`);
});
