import { describe, expect, it } from "vitest";

import {
  ORIGINAL,
  bitsChanged,
  clip,
  hexCharsChanged,
  money,
  pairLabels,
  tweakOneCharacter,
} from "./lab-model";

describe("hash-check lab model", () => {
  it("counts flipped hex bits and characters", () => {
    expect(bitsChanged("0", "0")).toBe(0);
    expect(bitsChanged("0", "1")).toBe(1);
    expect(bitsChanged("0", "f")).toBe(4);
    expect(hexCharsChanged("abcd", "abxd")).toBe(1);
    expect(hexCharsChanged("abc", "ab")).toBe(1);
  });

  it("tweaks the last digit so the avalanche demo stays readable", () => {
    expect(tweakOneCharacter(ORIGINAL)).toBe("Alice pays Bob $23");
    expect(tweakOneCharacter("no-digits")).toBe("no-digits!");
  });

  it("labels fingerprint pairs from amounts or the edited slice", () => {
    expect(money(ORIGINAL)).toBe("$22");
    expect(clip("short")).toBe("short");
    expect(clip("a-very-long-label")).toBe("a-very-long…");
    expect(pairLabels(ORIGINAL, ORIGINAL)).toEqual(["$22", "$22"]);
    expect(pairLabels(ORIGINAL, "Alice pays Bob $23")).toEqual(["$22", "$23"]);
  });
});
