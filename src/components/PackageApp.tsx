"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Collapsible from "@/components/Collapsible";
import HotelSection from "@/components/sections/HotelSection";
import FlightSection from "@/components/sections/FlightSection";
import GuideSection from "@/components/sections/GuideSection";
import DocumentSection from "@/components/sections/DocumentSection";
import TransportSection from "@/components/sections/TransportSection";
import AdditionalSection from "@/components/sections/AdditionalSection";
import HandlingSection from "@/components/sections/HandlingSection";
import ConsumptionSection from "@/components/sections/ConsumptionSection";
import SummaryPanel from "@/components/SummaryPanel";
import LaporanView from "@/components/LaporanView";
import PaymentSection from "@/components/PaymentSection";
import {
  emptyPackage,
  fromApiPackage,
  toDateInputValue,
  calculateTripLength,
  type PackageData,
  type PaymentInfo,
} from "@/lib/types";
import type { Rates } from "@/lib/calc";
import { exportPackagePdf, shareToWhatsApp } from "@/lib/export";
import { parseNumericInput } from "@/lib/number";

type View = "input" | "laporan";

export default function PackageApp({
  initialList,
  paymentInfo,
}: {
  initialList: PackageData[];
  paymentInfo: PaymentInfo | null;
}) {
  const router = useRouter();
  const [view, setView] = useState<View>("input");
  const [pkg, setPkg] = useState<PackageData>(emptyPackage());
  const [list, setList] = useState<PackageData[]>(initialList);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refreshList() {
    const res = await fetch("/api/packages");
    if (res.ok) setList(await res.json());
  }

  async function loadPackageData(id: string) {
    setError(null);
    const res = await fetch(`/api/packages/${id}`);
    if (!res.ok) {
      setError("Gagal memuat paket");
      return;
    }
    const data = await res.json();
    setPkg(fromApiPackage(data));
  }

  async function loadPackage(id: string) {
    await loadPackageData(id);
    setView("input");
  }

  function startNew() {
    setPkg(emptyPackage());
    setError(null);
  }

  async function savePackage() {
    if (!pkg.name.trim()) {
      setError("Nama paket wajib diisi");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(pkg.id ? `/api/packages/${pkg.id}` : "/api/packages", {
        method: pkg.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pkg),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Gagal menyimpan paket");
        return;
      }
      const saved = await res.json();
      setPkg(fromApiPackage(saved));
      await refreshList();
    } finally {
      setSaving(false);
    }
  }

  // Salin paket tersimpan ke form sebagai draft baru (belum disimpan, id dilepas).
  function duplicatePackage() {
    setError(null);
    // Data customer & pembayaran milik paket asli, jadi tidak ikut disalin.
    setPkg({
      ...pkg,
      id: undefined,
      name: `${pkg.name} (Salinan)`,
      customerName: "",
      customerPhone: "",
      dueDate: "",
      payments: [],
    });
  }

  // Simpan isi form saat ini (termasuk edit) sebagai paket baru; paket asli tidak berubah.
  async function saveAsNew() {
    const suggested = pkg.id ? `${pkg.name} (Salinan)` : pkg.name;
    const input = prompt("Simpan sebagai paket baru dengan nama:", suggested);
    if (input === null) return;
    const newName = input.trim();
    if (!newName) {
      setError("Nama paket wajib diisi");
      return;
    }
    // Bawa hanya yang baru diketik di form; data customer & pembayaran yang sudah
    // tersimpan di paket asli tidak ikut ke paket baru.
    const original = list.find((p) => p.id === pkg.id);
    const unchanged =
      !!original &&
      pkg.customerName === original.customerName &&
      pkg.customerPhone === original.customerPhone &&
      pkg.dueDate === toDateInputValue(original.dueDate);
    const draft: PackageData = {
      ...pkg,
      id: undefined,
      name: newName,
      payments: pkg.payments.filter((p) => !p.id),
      ...(unchanged ? { customerName: "", customerPhone: "", dueDate: "" } : {}),
    };
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/packages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error || "Gagal menyimpan paket baru");
        return;
      }
      const saved = await res.json();
      setPkg(fromApiPackage(saved));
      await refreshList();
    } finally {
      setSaving(false);
    }
  }

  async function deletePackage() {
    if (!pkg.id) return;
    if (!confirm(`Hapus paket "${pkg.name}"?`)) return;
    await fetch(`/api/packages/${pkg.id}`, { method: "DELETE" });
    startNew();
    await refreshList();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const participants = Math.max(1, pkg.participants || 1);
  const tripLength = calculateTripLength(pkg);
  const rates: Rates = { exchangeRate: pkg.exchangeRate || 0, usdRate: pkg.usdRate || 0 };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gold-50 via-[#fbf7ec] to-navy-50">
      <header className="border-b-4 border-gold-400 bg-gradient-to-r from-navy-950 via-navy-900 to-navy-800 shadow-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <Image
              src="/logo-icon.png"
              alt="Teman Umrohmu"
              width={471}
              height={300}
              className="h-10 w-auto shrink-0 sm:h-16"
              priority
            />
            <div className="flex flex-col justify-center gap-0.5">
              <h1 className="font-display text-base leading-tight font-bold tracking-wide text-gold-300 sm:text-2xl">
                Teman Umrohmu
              </h1>
              <p className="font-display text-xs leading-tight font-bold tracking-wide text-navy-100 sm:text-lg">
                buat paket umroh
              </p>
            </div>
          </div>

          <nav className="flex gap-1.5 sm:gap-2">
            <button
              onClick={() => setView("input")}
              className={`rounded-full px-3 py-1 text-xs font-semibold sm:px-4 sm:py-1.5 sm:text-sm ${
                view === "input"
                  ? "bg-gold-500 text-navy-950"
                  : "border border-gold-300/60 text-gold-200 hover:bg-navy-800"
              }`}
            >
              Input
            </button>
            <button
              onClick={() => setView("laporan")}
              className={`rounded-full px-3 py-1 text-xs font-semibold sm:px-4 sm:py-1.5 sm:text-sm ${
                view === "laporan"
                  ? "bg-gold-500 text-navy-950"
                  : "border border-gold-300/60 text-gold-200 hover:bg-navy-800"
              }`}
            >
              Laporan
            </button>
            <button
              onClick={handleLogout}
              className="rounded-full border border-gold-300/60 px-3 py-1 text-xs font-semibold text-gold-200 hover:bg-navy-800 sm:px-4 sm:py-1.5 sm:text-sm"
            >
              Keluar
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        {view === "input" ? (
          <>
            <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg border border-gold-200 bg-white p-3 shadow-sm">
              <select
                className="rounded border border-navy-100 px-2 py-1.5 text-sm text-navy-900 focus:border-gold-400 focus:outline-none"
                value={pkg.id ?? ""}
                onChange={(e) => (e.target.value ? loadPackage(e.target.value) : startNew())}
              >
                <option value="">-- Pilih paket tersimpan --</option>
                {list.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.participants} org)
                  </option>
                ))}
              </select>
              <button
                onClick={startNew}
                className="rounded-md border border-navy-200 px-3 py-1.5 text-sm text-navy-700 hover:bg-navy-50"
              >
                Paket Baru
              </button>
              <button
                onClick={savePackage}
                disabled={saving}
                className="rounded-md bg-gold-500 px-3 py-1.5 text-sm font-medium text-navy-950 hover:bg-gold-600 disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
              {pkg.id && (
                <>
                  <button
                    onClick={duplicatePackage}
                    className="rounded-md border border-navy-200 px-3 py-1.5 text-sm text-navy-700 hover:bg-navy-50"
                  >
                    Salin Paket
                  </button>
                  <button
                    onClick={saveAsNew}
                    disabled={saving}
                    className="rounded-md border border-gold-500 px-3 py-1.5 text-sm font-medium text-navy-900 hover:bg-gold-50 disabled:opacity-50"
                  >
                    Simpan Sebagai Baru
                  </button>
                </>
              )}
              {pkg.id && (
                <button
                  onClick={deletePackage}
                  className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                >
                  Hapus
                </button>
              )}
              <div className="ml-auto flex gap-2">
                <button
                  onClick={() => exportPackagePdf(pkg, { detailed: true, paymentInfo })}
                  className="rounded-md border border-navy-700 px-3 py-1.5 text-sm text-navy-800 hover:bg-navy-50"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => exportPackagePdf(pkg, { detailed: false, paymentInfo })}
                  className="rounded-md border border-navy-700 px-3 py-1.5 text-sm text-navy-800 hover:bg-navy-50"
                >
                  PDF Ringkas
                </button>
                <button
                  onClick={() => shareToWhatsApp(pkg)}
                  className="rounded-md bg-green-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-600"
                >
                  Share WhatsApp
                </button>
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                <div className="rounded-lg border border-gold-200 bg-white p-4 shadow-sm">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="text-sm">
                      <span className="mb-1 block text-navy-700">Nama Paket</span>
                      <input
                        className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                        placeholder="cth. Umrah Private 9 Hari - Keluarga Fulan"
                        value={pkg.name}
                        onChange={(e) => setPkg({ ...pkg, name: e.target.value })}
                      />
                    </label>
                    <div className="grid grid-cols-1 gap-3 sm:col-span-full sm:grid-cols-2">
                      <label className="text-sm">
                        <span className="mb-1 block text-navy-700">Nama Customer</span>
                        <input
                          className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                          placeholder="cth. Bapak Ahmad"
                          value={pkg.customerName}
                          onChange={(e) => setPkg({ ...pkg, customerName: e.target.value })}
                        />
                      </label>
                      <label className="text-sm">
                        <span className="mb-1 block text-navy-700">No. WhatsApp Customer</span>
                        <input
                          type="tel"
                          className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                          placeholder="cth. 0812xxxxxxxx"
                          value={pkg.customerPhone}
                          onChange={(e) => setPkg({ ...pkg, customerPhone: e.target.value })}
                        />
                      </label>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-sm">
                        <span className="mb-1 block text-navy-700">Tgl Berangkat</span>
                        <input
                          type="date"
                          className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                          value={pkg.departureDate}
                          onChange={(e) => setPkg({ ...pkg, departureDate: e.target.value })}
                        />
                      </label>
                      <label className="text-sm">
                        <span className="mb-1 block text-navy-700">Tgl Pulang</span>
                        <div className="flex w-full items-center rounded border border-gold-300 bg-gold-50 px-2 py-1.5 font-semibold text-navy-800">
                          {tripLength.returnDate ? tripLength.returnDate.split("-").reverse().join("/") : "-"}
                        </div>
                      </label>
                    </div>
                    <label className="text-sm">
                      <span className="mb-1 block text-navy-700">Jumlah Pax</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        onFocus={(e) => e.target.select()}
                        className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                        value={pkg.participants}
                        onChange={(e) => setPkg({ ...pkg, participants: parseNumericInput(e.target.value) })}
                      />
                    </label>

                    <div className="grid grid-cols-3 gap-3 sm:col-span-2">
                      <label className="text-sm">
                        <span className="mb-1 block text-navy-700">Mlm Makkah</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          onFocus={(e) => e.target.select()}
                          className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                          value={pkg.nightsMakkah}
                          onChange={(e) => setPkg({ ...pkg, nightsMakkah: parseNumericInput(e.target.value) })}
                        />
                      </label>
                      <label className="text-sm">
                        <span className="mb-1 block text-navy-700">Mlm Madinah</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          onFocus={(e) => e.target.select()}
                          className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                          value={pkg.nightsMadinah}
                          onChange={(e) => setPkg({ ...pkg, nightsMadinah: parseNumericInput(e.target.value) })}
                        />
                      </label>
                      <label className="text-sm">
                        <span className="mb-1 block text-navy-700">Total</span>
                        <div className="flex w-full items-center rounded border border-gold-300 bg-gold-50 px-2 py-1.5 font-semibold text-navy-800">
                          {tripLength.totalNights} malam
                        </div>
                      </label>
                    </div>

                    {tripLength.returnDate && (
                      <p className="text-xs text-navy-500 sm:col-span-2">
                        Total {tripLength.totalDays} hari
                      </p>
                    )}

                    <label className="text-sm sm:col-span-2">
                      <span className="mb-1 block text-navy-700">Margin Keuntungan (%)</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        onFocus={(e) => e.target.select()}
                        className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none sm:w-1/2"
                        value={pkg.marginPercent}
                        onChange={(e) => setPkg({ ...pkg, marginPercent: parseNumericInput(e.target.value) })}
                      />
                    </label>

                    <PaymentSection
                      payments={pkg.payments}
                      dueDate={pkg.dueDate}
                      onChange={(patch) => setPkg({ ...pkg, ...patch })}
                    />

                    <div className="grid grid-cols-2 gap-3 rounded-md border border-navy-700 bg-navy-600 p-3 sm:col-span-2">
                      <label className="text-sm">
                        <span className="mb-1 block font-medium text-white">Kurs SAR → IDR</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          onFocus={(e) => e.target.select()}
                          className="w-full rounded border border-navy-700 bg-white px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                          value={pkg.exchangeRate}
                          onChange={(e) => setPkg({ ...pkg, exchangeRate: parseNumericInput(e.target.value) })}
                        />
                      </label>
                      <label className="text-sm">
                        <span className="mb-1 block font-medium text-white">Kurs USD → IDR</span>
                        <input
                          type="text"
                          inputMode="decimal"
                          onFocus={(e) => e.target.select()}
                          className="w-full rounded border border-navy-700 bg-white px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                          value={pkg.usdRate}
                          onChange={(e) => setPkg({ ...pkg, usdRate: parseNumericInput(e.target.value) })}
                        />
                      </label>
                    </div>

                    <label className="text-sm sm:col-span-2">
                      <span className="mb-1 block text-navy-700">Catatan</span>
                      <textarea
                        className="w-full rounded border border-navy-100 px-2 py-1.5 focus:border-gold-400 focus:outline-none"
                        rows={2}
                        value={pkg.notes}
                        onChange={(e) => setPkg({ ...pkg, notes: e.target.value })}
                      />
                    </label>
                  </div>
                </div>

                <Collapsible title="🏨 Hotel">
                  <div className="space-y-5">
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-navy-800">Hotel Makkah</h4>
                      <HotelSection
                        items={pkg.hotels}
                        onChange={(hotels) => setPkg({ ...pkg, hotels })}
                        city="Mekkah"
                        rates={rates}
                      />
                    </div>
                    <div>
                      <h4 className="mb-2 text-sm font-semibold text-navy-800">Hotel Madinah</h4>
                      <HotelSection
                        items={pkg.hotels}
                        onChange={(hotels) => setPkg({ ...pkg, hotels })}
                        city="Madinah"
                        rates={rates}
                      />
                    </div>
                  </div>
                </Collapsible>

                <Collapsible title="✈️ Tiket Pesawat">
                  <FlightSection
                    items={pkg.flights}
                    onChange={(flights) => setPkg({ ...pkg, flights })}
                    participants={participants}
                    rates={rates}
                  />
                </Collapsible>

                <Collapsible title="📋 Dokumen & Visa">
                  <DocumentSection
                    items={pkg.documents}
                    onChange={(documents) => setPkg({ ...pkg, documents })}
                    participants={participants}
                    rates={rates}
                  />
                </Collapsible>

                <Collapsible title="🚐 Transportasi">
                  <TransportSection
                    items={pkg.transports}
                    onChange={(transports) => setPkg({ ...pkg, transports })}
                    participants={participants}
                    rates={rates}
                  />
                </Collapsible>

                <Collapsible title="🤝 Handling">
                  <HandlingSection
                    items={pkg.handlings}
                    onChange={(handlings) => setPkg({ ...pkg, handlings })}
                    participants={participants}
                    rates={rates}
                  />
                </Collapsible>

                <Collapsible title="🍽️ Konsumsi">
                  <ConsumptionSection
                    items={pkg.consumptions}
                    onChange={(consumptions) => setPkg({ ...pkg, consumptions })}
                    participants={participants}
                    rates={rates}
                  />
                </Collapsible>

                <Collapsible title="👳 Muthawwif / Guide">
                  <GuideSection
                    items={pkg.guides}
                    onChange={(guides) => setPkg({ ...pkg, guides })}
                    participants={participants}
                    rates={rates}
                  />
                </Collapsible>

                <Collapsible
                  title="➕ Item Tambahan"
                  badge={`${pkg.additionals.length} item`}
                  defaultOpen={false}
                >
                  <AdditionalSection
                    items={pkg.additionals}
                    onChange={(additionals) => setPkg({ ...pkg, additionals })}
                    participants={participants}
                    rates={rates}
                  />
                </Collapsible>
              </div>

              <div>
                <SummaryPanel
                  pkg={pkg}
                  onSave={savePackage}
                  onOpenLaporan={() => setView("laporan")}
                  saving={saving}
                />
              </div>
            </div>
          </>
        ) : (
          <LaporanView
            pkg={pkg}
            packages={list}
            paymentInfo={paymentInfo}
            onEdit={() => setView("input")}
            onLoad={loadPackageData}
          />
        )}
      </main>
    </div>
  );
}
