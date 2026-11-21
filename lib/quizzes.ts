import type { ChapterSlug } from "@/lib/course";

type QuizOption = {
  id: string;
  text: string;
};

export type QuizQuestion = {
  question: string;
  options: [QuizOption, QuizOption, QuizOption];
  correctOptionId: string;
  explanation?: string;
};

export type ChapterQuiz = {
  questions: QuizQuestion[];
};

const quizzesByChapterSlug: Record<ChapterSlug, ChapterQuiz> = {
  "what-is-blockchain": {
    questions: [
      {
        question:
          "Why is Bob’s single notebook a weak design for a shared financial record?",
        options: [
          {
            id: "a",
            text: "Because paper notebooks can’t store enough who-owes-whom entries for a large group.",
          },
          {
            id: "b",
            text: "Because if Bob changes a debt or loses the notebook, nobody else has the record.",
          },
          {
            id: "c",
            text: "Because Alice, Emma, and Alex are not allowed to read Bob’s notebook.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "One person with the only notebook can change it or lose it. The group keeps the same ledger instead.",
      },
      {
        question:
          "A bank keeps its ledger on servers in several cities and only the bank may approve an entry. What is accurate?",
        options: [
          {
            id: "a",
            text: "The system is decentralized because the data is not on one machine.",
          },
          {
            id: "b",
            text: "The system is distributed, and control is still centralized.",
          },
          {
            id: "c",
            text: "The system is a public blockchain because customers can read their balance.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Distribution describes where the machines are. Decentralization describes who may decide. One operator can run many servers.",
      },
      {
        question: "How does a public blockchain differ from a private one?",
        options: [
          {
            id: "a",
            text: "Anyone may join a public network and read its ledger. A private network restricts who may participate.",
          },
          {
            id: "b",
            text: "A public blockchain stores coins, and a private blockchain stores only text.",
          },
          {
            id: "c",
            text: "A private blockchain has no nodes, because one company keeps the only copy.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "The difference is who may participate. Bitcoin is public: anyone may join and read. The friends’ shared notebooks are private: only they were invited. That is different from Bob keeping the only notebook.",
      },
    ],
  },
  "blocks-and-hashes": {
    questions: [
      {
        question: "Why group records into a block?",
        options: [
          { id: "a", text: "So the ledger’s history can be handled as ordered batches." },
          { id: "b", text: "So each payment is encrypted and only Alice can read it." },
          { id: "c", text: "So every blockchain is required to use the same header." },
        ],
        correctOptionId: "a",
        explanation:
          "A block is a collection of records. Protocols differ in what else they store, but the batch is what gives the history a unit to order and check.",
      },
      {
        question: "What is true of a cryptographic hash?",
        options: [
          { id: "a", text: "It encrypts the record so it can be unlocked later." },
          {
            id: "b",
            text: "The same input always yields the same fixed-length fingerprint, and a small change yields a different one.",
          },
          { id: "c", text: "Every blockchain uses SHA-256 for this fingerprint." },
        ],
        correctOptionId: "b",
        explanation:
          "Hashing is deterministic and fixed-length, and it is not encryption. SHA-256 is one example of a hash function, not a rule for every protocol.",
      },
      {
        question: "What does a previous-block reference do, where a protocol uses one?",
        options: [
          { id: "a", text: "It commits the next block to the earlier block’s hash." },
          { id: "b", text: "It stores the name of the person who was paid the most." },
          { id: "c", text: "It guarantees every network will accept this copy." },
        ],
        correctOptionId: "a",
        explanation:
          "The reference is a fingerprint of the earlier block. If that block changes, the stored reference no longer matches. Not every protocol links blocks identically.",
      },
      {
        question: "What does a Merkle root summarize?",
        options: [
          { id: "a", text: "A single hash built by pairing hashes of the records." },
          { id: "b", text: "Only the first record in the block." },
          { id: "c", text: "The consensus rule that picks the next block." },
        ],
        correctOptionId: "a",
        explanation:
          "Leaves hash the records, parents hash pairs of those hashes, and the last hash is the root. Checking one record follows its path. The exact construction varies by protocol.",
      },
      {
        question: "After an earlier block’s data changes, what is true?",
        options: [
          { id: "a", text: "Its hash changes, and later references still holding the old hash no longer match." },
          { id: "b", text: "The hash stays the same, so nobody can see the edit." },
          { id: "c", text: "The network automatically accepts the edited copy as the new history." },
        ],
        correctOptionId: "a",
        explanation:
          "The mismatch shows that this copy was edited. Rebuilding later links is a separate step, and which history the network accepts is a consensus question.",
      },
    ],
  },
  consensus: {
    questions: [
      {
        question: "What problem does consensus solve?",
        options: [
          {
            id: "a",
            text: "How the network agrees on one shared, valid history",
          },
          { id: "b", text: "How to make transaction fees free for everyone" },
          { id: "c", text: "How to hide all blockchain data from the public" },
        ],
        correctOptionId: "a",
        explanation:
          "Consensus is how nodes agree who may add the next block—and whether that block is valid. A proposer only gets paid if the others accept it.",
      },
      {
        question:
          "In Proof of Work vs Proof of Stake, what is the shared idea?",
        options: [
          {
            id: "a",
            text: "Only one company server may write the next block.",
          },
          {
            id: "b",
            text: "Cheating should be expensive—whether through spent energy or locked stake.",
          },
          {
            id: "c",
            text: "Blocks no longer need to be verified by other nodes.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Both replace a central authority with incentives: a valid block pays, and cheating wastes energy or risks stake—so honesty is usually the cheaper move.",
      },
      {
        question:
          "Alex proposes a block, and the other nodes reject it. What does he get for that block?",
        options: [
          {
            id: "a",
            text: "The block reward, because proposing is enough.",
          },
          {
            id: "b",
            text: "Nothing for that block — a proposer is paid only when the others accept it.",
          },
          {
            id: "c",
            text: "The fees, even though the block is thrown out.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "The reward is for a block the network accepts. A rejected proposal does not pay, whether the cost was energy or stake.",
      },
    ],
  },
  transactions: {
    questions: [
      {
        question:
          "Can this transaction be added to a block? Alice sends Bob $50, with a valid signature and correct format — but Alice only has $42.",
        options: [
          {
            id: "a",
            text: "Yes — a valid signature is enough for the network to accept it.",
          },
          {
            id: "b",
            text: "No — Alice does not have enough balance, so the network rejects it.",
          },
          {
            id: "c",
            text: "Yes — the fee will cover the missing $8.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "A valid signature isn’t enough. The network also checks Alice has enough balance for the amount (and fee).",
      },
      {
        question:
          "Alice signs a payment and broadcasts it. Is it permanent yet?",
        options: [
          {
            id: "a",
            text: "Yes — signing alone finalizes it on every node.",
          },
          {
            id: "b",
            text: "Not yet — it waits (often in the mempool) until consensus includes it in an accepted block.",
          },
          {
            id: "c",
            text: "No — signed transactions are never sent to the network.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Signed ≠ confirmed. Inclusion in a block the network accepts is what makes the change part of shared history.",
      },
      {
        question:
          "You open Alice’s signed payment and change the amount. What happens to the signature?",
        options: [
          {
            id: "a",
            text: "It still proves she authorized the new amount.",
          },
          {
            id: "b",
            text: "It no longer matches, so this is not the payment she signed.",
          },
          {
            id: "c",
            text: "The fee updates on its own to cover the new amount.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "The signature covers the whole payment. Change the amount and the proof fails — nobody can quietly rewrite what Alice authorized.",
      },
    ],
  },
  "smart-contracts": {
    questions: [
      {
        question:
          "Alice confirms a swap in her wallet: 0.1 ETH to a swap contract with the rule if (ethIn >= 0.1) sendUSDC(). What happens?",
        options: [
          {
            id: "a",
            text: "A support agent reviews the trade and sends USDC by hand.",
          },
          {
            id: "b",
            text: "The contract checks the condition and sends USDC automatically for everyone running the same rules.",
          },
          {
            id: "c",
            text: "Nothing—smart contracts only store text, they never change state.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Smart contracts execute predefined rules on-chain. Same signed call, same code, same result for every honest node.",
      },
      {
        question: "Why isn’t a “smart” contract actually smart?",
        options: [
          {
            id: "a",
            text: "It invents fair outcomes when the code looks unfair.",
          },
          {
            id: "b",
            text: "It only executes the deployed code—bugs and all—without understanding intent.",
          },
          {
            id: "c",
            text: "It refuses to run unless a human approves each line.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Contracts don’t think. They run whatever was deployed. Once consensus accepts a buggy result, that history sticks.",
      },
      {
        question:
          "Alice confirms a swap whose rule is if (ethIn >= 0.1) sendUSDC(), but she sends 0.05 ETH. What does the contract do?",
        options: [
          {
            id: "a",
            text: "Sends USDC anyway, because she confirmed in her wallet.",
          },
          {
            id: "b",
            text: "Does not send USDC — the condition fails.",
          },
          {
            id: "c",
            text: "Asks a person to decide whether 0.05 is close enough.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "The contract runs the rule you built. 0.05 is below 0.1, so sendUSDC() does not run.",
      },
    ],
  },
};

export function getQuizByChapterSlug(slug: ChapterSlug) {
  return quizzesByChapterSlug[slug];
}
