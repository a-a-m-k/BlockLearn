import { sha256Hex } from "@/lib/sha256";

export type RecordLine = { from: string; to: string; amount: number };

export const CHAIN_BLOCKS: { records: RecordLine[] }[] = [
  {
    records: [
      { from: "Alice", to: "Bob", amount: 22 },
      { from: "Bob", to: "Emma", amount: 2 },
    ],
  },
  {
    records: [
      { from: "Emma", to: "Alex", amount: 5 },
      { from: "Alex", to: "Bob", amount: 8 },
    ],
  },
  {
    records: [
      { from: "Bob", to: "Alice", amount: 10 },
      { from: "Alice", to: "Emma", amount: 4 },
    ],
  },
];

function payload(index: number, prev: string, records: RecordLine[]) {
  const lines = records.map((record) => `${record.from}>${record.to}:${record.amount}`).join(",");
  return `edu-block|${index + 1}|prev:${prev}|${lines}`;
}

export async function hashesFor(firstAmount: number) {
  const first = CHAIN_BLOCKS[0]!.records.map((record, index) =>
    index === 0 ? { ...record, amount: firstAmount } : record,
  );
  const h1 = await sha256Hex(payload(0, "genesis", first));
  const h2 = await sha256Hex(payload(1, h1, CHAIN_BLOCKS[1]!.records));
  const h3 = await sha256Hex(payload(2, h2, CHAIN_BLOCKS[2]!.records));
  return [h1, h2, h3] as const;
}

export function shortHash(hash: string) {
  if (!hash) return "…";
  if (hash.length <= 16) return hash;
  return `${hash.slice(0, 8)}…${hash.slice(-4)}`;
}
