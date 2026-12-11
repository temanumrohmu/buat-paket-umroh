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

export async function GET() {
  const unauthorized = await requireApiAuth();
  if (unauthorized) return unauthorized;

  const packages = await prisma.package.findMany({
    orderBy: { updatedAt: "desc" },
    include: packageInclude,
  });
  return NextResponse.json(packages);
}

export async function POST(request: NextRequest) {
  const unauthorized = await requireApiAuth();
  if (unauthorized) return unauthorized;

  const body: PackageData = await request.json();

  if (!body.name || !body.name.trim()) {
    return NextResponse.json({ error: "Nama paket wajib diisi" }, { status: 400 });
  }

  const payments = (body.payments ?? []).filter((p) => p.amount > 0);

  const created = await prisma.package.create({
    data: {
      name: body.name,
      participants: body.participants || 1,
      departureDate: body.departureDate ? new Date(body.departureDate) : null,
      nightsMakkah: body.nightsMakkah || 0,
      nightsMadinah: body.nightsMadinah || 0,
      marginPercent: body.marginPercent || 0,
      exchangeRate: body.exchangeRate || 0,
      usdRate: body.usdRate || 0,
      paidAmount: payments.reduce((sum, p) => sum + p.amount, 0),
      customerName: body.customerName?.trim() ?? "",
      customerPhone: body.customerPhone?.trim() ?? "",
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      payments: { create: payments.map(toPaymentCreateInput) },
      notes: body.notes || "",
      hotels: { create: body.hotels?.map(toHotelCreateInput) ?? [] },
      flights: { create: body.flights?.map(toFlightCreateInput) ?? [] },
      documents: { create: body.documents?.map(toDocumentCreateInput) ?? [] },
      transports: { create: body.transports?.map(toTransportCreateInput) ?? [] },
      guides: { create: body.guides?.map(toGuideCreateInput) ?? [] },
      additionals: { create: body.additionals?.map(toLineItemCreateInput) ?? [] },
      handlings: { create: body.handlings?.map(toHandlingCreateInput) ?? [] },
      consumptions: { create: body.consumptions?.map(toConsumptionCreateInput) ?? [] },
    },
    include: packageInclude,
  });

  return NextResponse.json(created, { status: 201 });
}
