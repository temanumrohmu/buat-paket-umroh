"use client";

import { formatIDR } from "@/lib/calc";
import type { PaymentItem } from "@/lib/types";

const inputClass = "rounded border border-navy-100 px-2 py-1.5 text-sm focus:border-gold-400 focus:outline-none";

export default function PaymentSection({
  payments,
  dueDate,
  onChange,
}: {
  payments: PaymentItem[];
  dueDate: string;
  onChange: (patch: { payments?: PaymentItem[]; dueDate?: string }) => void;
}) {
  const total = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

  function update(index: number, patch: Partial<PaymentItem>) {
    onChange({ payments: payments.map((p, i) => (i === index ? { ...p, ...patch } : p)) });
  }

  function add() {
    const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD waktu lokal
    const note = payments.length === 0 ? "DP" : `Cicilan ${payments.length + 1}`;
    onChange({ payments: [...payments, { date: today, amount: 0, note }] });
  }

  function remove(index: number) {
    const item = payments[index];
    if (item.amount > 0 && !confirm(`Hapus pembayaran ${formatIDR(item.amount)}?`)) return;
    onChange({ payments: payments.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-2 rounded-md border border-navy-100 p-3 text-sm sm:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium text-navy-800">Pembayaran / Cicilan</span>
        <span className="text-xs text-navy-500">Total dibayar: {formatIDR(total)}</span>
      </div>

      {payments.map((p, i) => (
        <div key={p.id ?? `baru-${i}`} className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            aria-label="Tanggal bayar"
            className={inputClass}
            value={p.date}
            onChange={(e) => update(i, { date: e.target.value })}
          />
          <input
            type="text"
            inputMode="numeric"
            aria-label="Nominal (Rp)"
            placeholder="Nominal (Rp)"
            onFocus={(e) => e.target.select()}
            className={`${inputClass} w-36`}
            value={p.amount ? new Intl.NumberFormat("id-ID").format(p.amount) : ""}
            onChange={(e) => update(i, { amount: Number(e.target.value.replace(/\D/g, "")) || 0 })}
          />
          <input
            aria-label="Keterangan"
            placeholder="Keterangan"
            className={`${inputClass} min-w-24 flex-1`}
            value={p.note}
            onChange={(e) => update(i, { note: e.target.value })}
          />
          <button
            type="button"
            onClick={() => remove(i)}
            aria-label="Hapus pembayaran"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-red-200 text-red-500 hover:bg-red-50"
          >
            ×
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="rounded-md border border-dashed border-gold-300 px-3 py-1.5 text-sm text-navy-700 hover:bg-gold-50"
      >
        + Tambah Pembayaran
      </button>

      <label className="block">
        <span className="mb-1 block text-navy-700">Jatuh Tempo Pelunasan</span>
        <input
          type="date"
          className={inputClass}
          value={dueDate}
          onChange={(e) => onChange({ dueDate: e.target.value })}
        />
      </label>
    </div>
  );
}
