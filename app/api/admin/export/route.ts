import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

function basicAuth(req: NextRequest) {
  const auth = req.headers.get('authorization');
  if (!auth || !auth.startsWith('Basic ')) return false;
  const v = Buffer.from(auth.split(' ')[1], 'base64').toString();
  const [user, pass] = v.split(':');
  return user === process.env.ADMIN_USER && pass === process.env.ADMIN_PASS;
}

function toCsv(rows: any[], columns: string[]) {
  const esc = (s:any) => '"' + String(s ?? '').replace(/"/g,'""') + '"';
  const header = columns.join(',') + '\n';
  const lines = rows.map(r => columns.map(c => esc(r[c])).join(',')).join('\n');
  return header + lines;
}

export async function GET(req: NextRequest) {
  if (!basicAuth(req)) return new Response('Unauthorized', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Admin"' } });
  const donations = await prisma.donation.findMany({ include: { donor: true } });
  const rows = donations.map(d => ({
    id: d.id,
    donorId: d.donorId,
    firstName: d.donor.firstName,
    lastName: d.donor.lastName,
    email: d.donor.email,
    amountCents: d.amountCents,
    currency: d.currency,
    election: d.election,
    attestations: JSON.stringify(d.attestations),
    createdAt: d.createdAt.toISOString()
  }));
  const csv = toCsv(rows, ['id','donorId','firstName','lastName','email','amountCents','currency','election','attestations','createdAt']);
  return new Response(csv, { status: 200, headers: { 'Content-Type': 'text/csv', 'Content-Disposition':'attachment; filename="donations.csv"' } });
}
