'use client';

import { useState } from 'react';

export default function Donate() {
  const [amount, setAmount] = useState(25);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', phone: '', address: '',
    city: '', state: '', zip: '',
    employer: '', occupation: '',
    election: 'general', // 'primary' or 'general'
    attestations: {
      citizen: false, ownFunds: false, notFedContractor: false, over18: false
    }
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    setError(null);
    if (!form.attestations.citizen || !form.attestations.ownFunds || !form.attestations.notFedContractor || !form.attestations.over18) {
      setError('Please confirm all contribution rules.');
      return;
    }
    setLoading(true);
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, form })
    });
    const data = await res.json();
    setLoading(false);
    if (data?.url) window.location.href = data.url;
    else setError(data?.error || 'Something went wrong.');
  }

  return (
    <div>
      <h1 className="text-2xl font-bold">Donate</h1>
      <p className="small mt-2">Federal law requires us to use best efforts to collect and report the name, address, occupation and employer of individuals whose contributions aggregate more than $200 in an election cycle.</p>

      <div className="mt-4">
        <label>Amount (USD)</label>
        <input type="number" value={amount} min={1} step={1} onChange={e => setAmount(parseInt(e.target.value||'0',10))} />
      </div>

      <div className="grid" style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px', marginTop:'12px'}}>
        <div><label>First name<input value={form.firstName} onChange={e=>setForm({...form, firstName:e.target.value})}/></label></div>
        <div><label>Last name<input value={form.lastName} onChange={e=>setForm({...form, lastName:e.target.value})}/></label></div>
        <div><label>Email<input type="email" value={form.email} onChange={e=>setForm({...form, email:e.target.value})}/></label></div>
        <div><label>Phone<input value={form.phone} onChange={e=>setForm({...form, phone:e.target.value})}/></label></div>
        <div style={{gridColumn:'1 / span 2'}}><label>Address<input value={form.address} onChange={e=>setForm({...form, address:e.target.value})}/></label></div>
        <div><label>City<input value={form.city} onChange={e=>setForm({...form, city:e.target.value})}/></label></div>
        <div><label>State<input value={form.state} onChange={e=>setForm({...form, state:e.target.value})}/></label></div>
        <div><label>ZIP<input value={form.zip} onChange={e=>setForm({...form, zip:e.target.value})}/></label></div>
        <div><label>Employer<input value={form.employer} onChange={e=>setForm({...form, employer:e.target.value})}/></label></div>
        <div><label>Occupation<input value={form.occupation} onChange={e=>setForm({...form, occupation:e.target.value})}/></label></div>
      </div>

      <div className="mt-3">
        <label>Election</label>
        <select value={form.election} onChange={e=>setForm({...form, election:e.target.value})}>
          <option value="primary">Primary</option>
          <option value="general">General</option>
        </select>
      </div>

      <fieldset className="mt-4">
        <legend className="font-semibold">Contribution rules</legend>
        <label><input type="checkbox" checked={form.attestations.citizen} onChange={e=>setForm({...form, attestations:{...form.attestations, citizen:e.target.checked}})} /> I am a U.S. citizen or lawfully admitted permanent resident (green card holder).</label>
        <label><input type="checkbox" checked={form.attestations.ownFunds} onChange={e=>setForm({...form, attestations:{...form.attestations, ownFunds:e.target.checked}})} /> This contribution is made from my own funds and not those of another.</label>
        <label><input type="checkbox" checked={form.attestations.notFedContractor} onChange={e=>setForm({...form, attestations:{...form.attestations, notFedContractor:e.target.checked}})} /> I am not a federal contractor, and this is not from a corporation or labor organization.</label>
        <label><input type="checkbox" checked={form.attestations.over18} onChange={e=>setForm({...form, attestations:{...form.attestations, over18:e.target.checked}})} /> I am at least 18 years old.</label>
      </fieldset>

      {error && <p className="error mt-2">{error}</p>}
      <button disabled={loading} onClick={handleCheckout} style={{marginTop:'12px', padding:'10px 14px'}}>{loading ? 'Redirecting…' : 'Donate with Card / Wallet'}</button>

      <div className="small mt-4">
        <p>Contributions to {process.env.NEXT_PUBLIC_CAMPAIGN_NAME} are not tax deductible. Federal law allows a maximum contribution per election; contributions from corporations, labor organizations, federal contractors, and foreign nationals (non‑green‑card holders) are prohibited. We must report information for contributors whose aggregate contributions exceed $200 in an election cycle.</p>
      </div>
    </div>
  );
}
