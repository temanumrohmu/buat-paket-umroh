export const packageInclude = {
  hotels: true,
  flights: true,
  documents: true,
  transports: true,
  guides: true,
  additionals: true,
  handlings: true,
  consumptions: true,
  payments: { orderBy: { date: "asc" } },
} as const;
