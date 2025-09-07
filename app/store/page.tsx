'use client';
import { useState } from 'react';

type Item = { id: string; name: string; price: number };

const PRODUCTS: Item[] = [
  { id: 'tee', name: 'Campaign T‑Shirt', price: 30 },
  { id: 'hoodie', name: 'Campaign Hoodie', price: 55 },
  { id: 'cap', name: 'Campaign Cap', price: 22 }
];

export default function Store() {
  const [cart, setCart] = useState<Record<string, number>>({});

  function add(id: string) {
    setCart(c => ({ ...c, [id]: (c[id] || 0) + 1 }));
  }

  const total = Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find(x => x.id === id)!; return sum + p.price * qty;
  }, 0);

  return (
    <div>
      <h1 className="text-2xl font-bold">Campaign Store</h1>
      <p className="small">Note: Proceeds from sales are treated as contributions and are subject to federal limits and source restrictions.</p>
      <ul className="mt-4">
        {PRODUCTS.map(p => (
          <li key={p.id} className="mt-2">
            <strong>{p.name}</strong> – ${p.price} <button onClick={() => add(p.id)}>Add</button>
          </li>
        ))}
      </ul>
      <div className="mt-4">Cart total: ${total}</div>
      <button className="mt-2" disabled={total<=0} onClick={async () => {
        const res = await fetch('/api/checkout', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ amount: total, form: {
            // In production, collect shipping + same attestations as donations
            firstName:'Store', lastName:'Buyer', email:'buyer@example.com', phone:'', address:'', city:'', state:'', zip:'',
            employer:'self', occupation:'', election:'general', attestations:{ citizen:true, ownFunds:true, notFedContractor:true, over18:true }
          } })
        });
        const data = await res.json();
        if (data?.url) window.location.href = data.url;
      }}>Checkout</button>
    </div>
  );
}
