import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

export async function POST(req: NextRequest) {
  const sig = req.headers.get("stripe-signature");
  if (!sig) {
    return new Response("Missing signature", { status: 400 });
  }

  const buf = Buffer.from(await req.arrayBuffer());
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      buf,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error("Webhook signature error:", err.message);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const donorData = {
      firstName: session.metadata?.firstName || "",
      lastName: session.metadata?.lastName || "",
      email: session.customer_details?.email || "",
      address: session.metadata?.address || "",
      city: session.metadata?.city || "",
      state: session.metadata?.state || "",
      zip: session.metadata?.zip || "",
      employer: session.metadata?.employer || "",
      occupation: session.metadata?.occupation || "",
    };

    const donor = await prisma.donor.upsert({
      where: { email: donorData.email },
      update: donorData,
      create: donorData,
    });

    await prisma.donation.create({
      data: {
        donorId: donor.id,
        amountCents: session.amount_total || 0,
        currency: session.currency?.toUpperCase() || "USD",
        election: session.metadata?.election || "2025 Primary",
        attestations: {
          ownFunds: session.metadata?.ownFunds === "true",
          usCitizen: session.metadata?.usCitizen === "true",
          notFedContractor: session.metadata?.notFedContractor === "true",
          over18: session.metadata?.over18 === "true",
        },
        stripeSessionId: session.id,
      },
    });
  }

  return NextResponse.json({ received: true });
}
