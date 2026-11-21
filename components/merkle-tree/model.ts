import { sha256Hex } from "@/lib/sha256";

export type MerkleLeaf = { label: string };

export async function merkleLevels(labels: readonly string[]) {
  const level0 = await Promise.all(labels.map((label) => sha256Hex(`edu-record|${label}`)));
  const level1 = await Promise.all([
    sha256Hex(level0[0]! + level0[1]!),
    sha256Hex(level0[2]! + level0[3]!),
  ]);
  const root = await sha256Hex(level1[0]! + level1[1]!);
  return { level0, level1, root };
}

export function pathFor(index: number) {
  return { leaf: index, parent: index < 2 ? 0 : 1, sibling: index % 2 === 0 ? index + 1 : index - 1 };
}
