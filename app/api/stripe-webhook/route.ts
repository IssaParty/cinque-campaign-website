import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

export async function POST(req: NextRequest) {
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get('stripe-signature') as string;
  const buf = Buffer.from(await req.arrayBuffer());

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, { apiVersion: '2024-06-20' });
    const event = stripe.webhooks.constructEvent(buf, sig, whSecret!);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      // TODO: persist donor, amounts, attestations, and implement aggregate limit checks + receipts
      console.log('Donation complete', session.id);
    }

    return NextResponse.json({ received: true });
  } catch (err:any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
