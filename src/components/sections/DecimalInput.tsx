"use client";

import { useState } from "react";
import { parseDecimalInput } from "@/lib/number";

// Input angka yang boleh desimal (titik atau koma). Teks yang diketik dipertahankan
// apa adanya, jadi "12," atau "12.50" tidak langsung "dibereskan" saat masih mengetik.
export default function DecimalInput({
  value,
  onValueChange,
  className = "w-full rounded border border-navy-100 px-2 py-1.5 text-sm focus:border-gold-400 focus:outline-none",
}: {
  value: number;
  onValueChange: (value: number) => void;
  className?: string;
}) {
  const [text, setText] = useState(String(value ?? 0));
  const [lastValue, setLastValue] = useState(value);

  // Nilai berubah dari luar (ganti paket, preset, dll.) → sinkronkan teksnya.
  if (value !== lastValue) {
    setLastValue(value);
    if (parseDecimalInput(text) !== value) setText(String(value ?? 0));
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      onFocus={(e) => e.target.select()}
      className={className}
      value={text}
      onChange={(e) => {
        const next = e.target.value.replace(/[^0-9.,]/g, "");
        const parsed = parseDecimalInput(next);
        setText(next);
        setLastValue(parsed);
        onValueChange(parsed);
      }}
    />
  );
}
