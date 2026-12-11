import type { PackageData } from "./types";

export interface TermSection {
  title: string;
  lines: string[];
}

export interface TermGroup {
  heading: string;
  sections: TermSection[];
}

// Ketentuan reservasi hotel Teman Umrohmu (dari lembar resmi "Ketentuan Reservasi").
const HOTEL_TERMS: TermSection[] = [
  {
    title: "Konfirmasi Reservasi",
    lines: [
      "Mohon memberikan konfirmasi sebelum batas waktu yang ditentukan. Apabila tidak ada tanggapan, reservasi akan dibatalkan otomatis tanpa pemberitahuan.",
    ],
  },
  {
    title: "Pembayaran",
    lines: [
      "Pembayaran penuh wajib diselesaikan untuk proses persetujuan di Nusuk Masar.",
      "Setelah persetujuan Nusuk diterbitkan, reservasi tidak dapat dibatalkan, diubah, maupun dikembalikan dananya (non-refundable).",
    ],
  },
  {
    title: "Check-in & Check-out",
    lines: ["Check-in mulai pukul 16.00.", "Check-out paling lambat pukul 12.00."],
  },
  {
    title: "Rooming List",
    lines: ["Daftar nama tamu (rooming list) wajib dikirimkan paling lambat 2 minggu sebelum kedatangan."],
  },
  {
    title: "Skema Pembayaran Grup",
    lines: [
      "50% dari total biaya pada saat konfirmasi.",
      "25% dari total biaya paling lambat 30 hari sebelum kedatangan.",
      "Pelunasan (100%) paling lambat 14 hari sebelum kedatangan.",
    ],
  },
  {
    title: "Pembatalan (Cancellation Policy)",
    lines: [
      "Pembatalan < 15 hari sebelum kedatangan: dikenakan biaya 1 malam, termasuk biaya makan.",
      "Pembatalan < 7 hari sebelum kedatangan: dikenakan biaya 100% dari total biaya menginap, termasuk biaya makan.",
    ],
  },
  {
    title: "Tipe Kamar",
    lines: [
      "Pemesanan kamar triple dan quad akan menggunakan extra bed. Jika kamar standar tidak tersedia, penyesuaian akan dilakukan sesuai ketersediaan hotel.",
    ],
  },
  {
    title: "Perubahan Reservasi",
    lines: [
      "Perubahan jumlah atau tipe kamar dapat diajukan paling lambat 7 hari sebelum kedatangan, dengan penyesuaian biaya ±10% dan sesuai ketersediaan.",
    ],
  },
];

// Ketentuan yang relevan dengan isi paket: catatan harga (hotel & kereta cepat) selama
// belum lunas, lalu ketentuan reservasi bila ada hotel.
export function getTerms(pkg: PackageData, isPaidOff: boolean): TermGroup[] {
  const hasHotel = pkg.hotels.length > 0;
  const hasTrain = pkg.transports.some(
    (t) => t.category === "KERETA_HARAMAIN" || /kereta|haramain train/i.test(t.label),
  );
  const groups: TermGroup[] = [];

  const priceLines: string[] = [];
  if (hasHotel) {
    priceLines.push(
      "Harga hotel mengikuti sistem aplikasi pemesanan dan dapat berubah sewaktu-waktu selama belum dilakukan pembayaran.",
    );
  }
  if (hasTrain) {
    priceLines.push(
      "Harga tiket Kereta Cepat Haramain mengikuti sistem aplikasi pemesanan dan dapat berubah sewaktu-waktu selama pembayaran belum lunas.",
    );
  }
  if (priceLines.length > 0 && !isPaidOff) {
    groups.push({ heading: "Ketentuan Harga", sections: [{ title: "", lines: priceLines }] });
  }
  if (hasHotel) groups.push({ heading: "Ketentuan Reservasi Hotel", sections: HOTEL_TERMS });
  return groups;
}
