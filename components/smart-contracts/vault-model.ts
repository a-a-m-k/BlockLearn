export type VaultState = "locked" | "denied" | "ready" | "unlocked";

type VaultTone = "muted" | "danger" | "brand" | "plain";

export const VAULT_MESSAGES: Record<VaultState, { tone: VaultTone; text: string }> = {
  locked: {
    tone: "muted",
    text: "10 ETH sit inside the time-lock vault—9 days left on the timer.",
  },
  denied: {
    tone: "danger",
    text: "Day 1 of 10: Withdrawal rejected—even Bob can’t pry the vault open early.",
  },
  ready: {
    tone: "brand",
    text: "10 days have passed. Still 10 ETH inside—contracts stay asleep until someone calls withdraw.",
  },
  unlocked: {
    tone: "plain",
    text: "Timer cleared! 10 ETH returned to Alice and recorded across every node.",
  },
};

/** Early withdraw is rejected. After the lock, withdraw returns the ETH. */
export function withdraw(state: VaultState): VaultState {
  if (state === "unlocked") return state;
  if (state === "ready") return "unlocked";
  return "denied";
}

/** The lock ends unless the ETH is already back with Alice. */
export function advanceLock(state: VaultState): VaultState {
  if (state === "unlocked") return state;
  return "ready";
}

export function resetLock(): VaultState {
  return "locked";
}

export function vaultView(state: VaultState) {
  const unlocked = state === "unlocked";
  const ready = state === "ready" || unlocked;
  return {
    unlocked,
    ready,
    eth: unlocked ? "0" : "10",
    message: VAULT_MESSAGES[state],
  };
}
