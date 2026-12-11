import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { packageInclude } from "@/lib/package-include";
import { requireApiAuth } from "@/lib/auth";
import {
  toHotelCreateInput,
  toFlightCreateInput,
  toLineItemCreateInput,
  toDocumentCreateInput,
  toTransportCreateInput,
  toGuideCreateInput,
  toHandlingCreateInput,
  toConsumptionCreateInput,
  toPaymentCreateInput,
  type PackageData,
} from "@/lib/types";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/packages/[id]">) {
  const unauthorized = await requireApiAuth();
  if (unauthorized) return unauthorized;

  const { id } = await ctx.params;
  const pkg = await prisma.package.findUnique({
    where: { id },
    include: packageInclude,
  });

  if (!pkg) {
    return NextResponse.json({ error: "Paket tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json(pkg);
}

export async function PUT(request: NextRequest, ctx: RouteContext<"/api/packages/[id]">) {
  const unauthorized = await requireApiAuth();
  if (unauthorized) return unauthorized;

  const { id } = await ctx.params;
  const body: PackageData = await request.json();

  if (!body.name || !body.name.trim()) {
    return NextResponse.json({ error: "Nama paket wajib diisi" }, { status: 400 });
  }

  const existing = await prisma.package.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Paket tidak ditemukan" }, { status: 404 });
  }

  // Halaman versi lama (belum di-refresh) tidak mengirim field ini; jangan sampai
  // riwayat pembayaran atau data customer ikut terhapus saat disimpan.
  const payments = Array.isArray(body.payments) ? body.payments.filter((p) => p.amount > 0) : null;

  const updated = await prisma.package.update({
    where: { id },
    data: {
      name: body.name,
      participants: body.participants || 1,
      departureDate: body.departureDate ? new Date(body.departureDate) : null,
      nightsMakkah: body.nightsMakkah || 0,
      nightsMadinah: body.nightsMadinah || 0,
      marginPercent: body.marginPercent || 0,
      exchangeRate: body.exchangeRate || 0,
      usdRate: body.usdRate || 0,
      paidAmount: payments ? payments.reduce((sum, p) => sum + p.amount, 0) : undefined,
      customerName: body.customerName?.trim(),
      customerPhone: body.customerPhone?.trim(),
      dueDate: body.dueDate === undefined ? undefined : body.dueDate ? new Date(body.dueDate) : null,
      payments: payments ? { deleteMany: {}, create: payments.map(toPaymentCreateInput) } : undefined,
      notes: body.notes || "",
      hotels: {
        deleteMany: {},
        create: body.hotels?.map(toHotelCreateInput) ?? [],
      },
      flights: {
        deleteMany: {},
        create: body.flights?.map(toFlightCreateInput) ?? [],
      },
      documents: {
        deleteMany: {},
        create: body.documents?.map(toDocumentCreateInput) ?? [],
      },
      transports: {
        deleteMany: {},
        create: body.transports?.map(toTransportCreateInput) ?? [],
      },
      guides: {
        deleteMany: {},
        create: body.guides?.map(toGuideCreateInput) ?? [],
      },
      additionals: {
        deleteMany: {},
        create: body.additionals?.map(toLineItemCreateInput) ?? [],
      },
      handlings: {
        deleteMany: {},
        create: body.handlings?.map(toHandlingCreateInput) ?? [],
      },
      consumptions: {
        deleteMany: {},
        create: body.consumptions?.map(toConsumptionCreateInput) ?? [],
      },
    },
    include: packageInclude,
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/packages/[id]">) {
  const unauthorized = await requireApiAuth();
  if (unauthorized) return unauthorized;

  const { id } = await ctx.params;
  await prisma.package.delete({ where: { id } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
