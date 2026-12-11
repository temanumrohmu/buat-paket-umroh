import PackageApp from "@/components/PackageApp";
import { prisma } from "@/lib/prisma";
import { packageInclude } from "@/lib/package-include";
import { requireAuthOrRedirect } from "@/lib/auth";
import type { PackageData, PaymentInfo } from "@/lib/types";

export const dynamic = "force-dynamic";

async function getInitialList(): Promise<PackageData[]> {
  try {
    const packages = await prisma.package.findMany({
      orderBy: { updatedAt: "desc" },
      include: packageInclude,
    });
    return JSON.parse(JSON.stringify(packages));
  } catch {
    return [];
  }
}

async function getPaymentInfo(): Promise<PaymentInfo | null> {
  try {
    const setting = await prisma.setting.findUnique({ where: { key: "paymentInfo" } });
    return setting ? (JSON.parse(setting.value) as PaymentInfo) : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  await requireAuthOrRedirect();
  const [initialList, paymentInfo] = await Promise.all([getInitialList(), getPaymentInfo()]);
  return <PackageApp initialList={initialList} paymentInfo={paymentInfo} />;
}
