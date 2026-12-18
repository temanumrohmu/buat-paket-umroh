export function parseNumericInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const num = Number(cleaned);
  return Number.isNaN(num) ? 0 : num;
}

// Untuk kolom harga/kurs: koma maupun titik dianggap pemisah desimal ("12,5" = "12.5").
// Pola ribuan seperti "1.500.000" atau "1,500,000" dibaca sebagai 1500000.
export function parseDecimalInput(raw: string): number {
  const text = raw.replace(/[^0-9.,]/g, "");
  if (!text) return 0;
  let normalized: string;
  if (/^\d{1,3}([.,]\d{3}){2,}$/.test(text)) {
    normalized = text.replace(/[.,]/g, "");
  } else {
    const first = text.search(/[.,]/);
    normalized =
      first === -1
        ? text
        : text.slice(0, first) + "." + text.slice(first + 1).replace(/[.,]/g, "");
  }
  const num = Number(normalized);
  return Number.isNaN(num) ? 0 : num;
}
