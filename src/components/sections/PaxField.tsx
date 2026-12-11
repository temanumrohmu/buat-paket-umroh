"use client";

// Jumlah pax khusus untuk satu item. Kosong = ikut "Jumlah Pax" paket.
export default function PaxField({
  value,
  participants,
  onChange,
}: {
  value: number | null | undefined;
  participants: number;
  onChange: (pax: number | null) => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-navy-700">Jumlah Pax</span>
      <input
        type="text"
        inputMode="numeric"
        onFocus={(e) => e.target.select()}
        className="w-full rounded border border-navy-100 px-2 py-1.5 text-sm focus:border-gold-400 focus:outline-none"
        placeholder={`${participants} (ikut paket)`}
        value={value ?? ""}
        onChange={(e) => onChange(Number(e.target.value.replace(/\D/g, "")) || null)}
      />
    </label>
  );
}
