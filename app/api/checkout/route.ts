import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { z } from 'zod';
import { getPerElectionLimit } from '@/lib/limits';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, { apiVersion: '2024-06-20' });

const Schema = z.object({
  amount: z.number().positive().max(50000), // $500 max per-transaction example; enforce real caps in DB logic
  form: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(7),
    address: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(2),
    zip: z.string().min(3),
    employer: z.string().min(1),
    occupation: z.string().min(1),
    election: z.enum(['primary','general']),
    attestations: z.object({
      citizen: z.boolean(),
      ownFunds: z.boolean(),
      notFedContractor: z.boolean(),
      over18: z.boolean()
    })
  })
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = Schema.parse(body);
    const limit = getPerElectionLimit(parsed.form.election);
    // NOTE: Replace with DB lookup to enforce cycle aggregate caps.
    if (parsed.amount > limit) {
      return NextResponse.json({ error: `Amount exceeds per-election cap (${limit}).` }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card', 'us_bank_account', 'link', 'cashapp'],
      allow_promotion_codes: false,
      submit_type: 'donate',
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: { name: `Contribution to ${process.env.NEXT_PUBLIC_CAMPAIGN_NAME}` },
          unit_amount: Math.round(parsed.amount * 100),
        },
        quantity: 1
      }],
      success_url: `${req.nextUrl.origin}/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.nextUrl.origin}/donate`,
      metadata: {
        ...parsed.form,
        source: 'donation'
      }
    });

    return NextResponse.json({ url: session.url });
  } catch (e:any) {
    return NextResponse.json({ error: e.message || 'Invalid request' }, { status: 400 });
  }
}
