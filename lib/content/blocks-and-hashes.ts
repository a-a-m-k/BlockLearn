import type { ContentBlock } from "@/lib/content/blocks";

export const blocksAndHashesBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — Records",
    title: "From records to blocks",
    blocks: [
      {
        type: "paragraph",
        text: "A **record** is one update to a shared ledger. Chapter 1 wrote debts: who owes whom. From here each record is a payment among Alice, Bob, Emma, and Alex: who paid whom, and how much. Add up a person’s payments in and out and you get a **balance**, what they can still spend. Four payments written on separate scraps are easy to lose, reorder, or quietly rewrite. A blockchain gathers them into a **block**, one batch of history that can be named, ordered, and checked as a whole.",
      },
      {
        type: "paragraph",
        text: "Think of the block as one page in a shared notebook. The page holds several lines, and anyone who wants to point at this moment in the history can point at the page instead of at every line. In the diagram, the four payments arrive one by one. When the batch closes, they are no longer four loose notes. They are the contents of a single block.",
      },
      { type: "hash-chain" },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Structure",
    title: "Anatomy of a block",
    blocks: [
      {
        type: "paragraph",
        text: "Open that page and you find two layers. The **records** are the payments themselves: Alice pays Bob $22, Bob pays Emma $2, Emma pays Alice $5, and Alex pays Bob $8. Beside the list sits a short **header**. The header is the label on the folder. It does not repeat every payment. It records which block came before this one, a time for when the batch was assembled, and a summary of the payments, so the label can stand for the list.",
      },
      {
        type: "paragraph",
        text: "Networks add their own extra fields to that label, such as the guess number miners change in chapter 3. The idea stays the same: a list of records plus a short description that lets someone check the batch. The diagram walks through those parts: the header, the link to the previous block, the time, and the records. The link is a fingerprint of the earlier page. The next sections show how that fingerprint is made, and why changing a payment makes the following page disagree.",
      },
      { type: "block-anatomy" },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — Hashes",
    title: "Cryptographic hashes",
    blocks: [
      {
        type: "paragraph",
        text: "A blockchain stores a fingerprint of each block so anyone can see that an old payment was changed. They do not have to trust the person who hands them the page, and they do not have to compare every line by eye.",
      },
      {
        type: "paragraph",
        text: "Alice pays Bob $22. Later, Bob says the notebook still says $22. To check that, you rebuild a short stand-in from the sentence in front of you and compare it with the stand-in the next page stored. A second full copy of every payment is a lot to pass around, and a person can miss one changed digit. Anyone can rebuild the stand-in from the sentence they see. If the stand-ins match, the sentences match. If Alice’s $22 became $23, the stand-in changes too, and the edit shows up.",
      },
      {
        type: "paragraph",
        text: "A **cryptographic hash** is the public recipe that makes that stand-in. You hand it a message. It reads every character and writes a **fingerprint**: a string of letters and digits. The string is always the same length. A one-line payment and a whole block of payments both come out the same size, so the next block can store the fingerprint without growing when the history grows.",
      },
      {
        type: "callout",
        title: "One sentence, one fingerprint",
        text: "Take the payment **Alice pays Bob $22**. **SHA-256**, the hash your browser can calculate, turns that exact sentence into `4a6f1c4f9ec94d1065a51e490c210d31a4109ed4aff5096afdd216e96927e9b1`. Count it: **64 characters**. The name Alice and the amount $22 are not hiding inside the string. Change one digit, to **Alice pays Bob $23**, and the fingerprint becomes `53a0ac3d2af3156c79e8e763e1f1c7616fd2e1248cb59d32732a19acaa9644e2`. The **2** did not become a **3** in place. Almost every character moved.",
      },
      {
        type: "paragraph",
        text: "That jump is the **avalanche effect**. A small edit produces a fingerprint that does not look like a lightly edited copy of the old one. Someone who still holds the old fingerprint can see that the block changed, even without being told which payment moved.",
      },
      {
        type: "paragraph",
        text: "Run the recipe again on Alice pays Bob $22 and the first fingerprint comes back, on any computer. The recipe is public. Anyone who has the block can hash it and compare. Matching fingerprints mean the blocks match. That is how two people can check the same page without asking the person who wrote it.",
      },
      {
        type: "paragraph",
        text: "There is no backwards step. Hash **Alice pays Bob $22** and you get the fingerprint. Start from that fingerprint and the sentence is not sitting inside it, scrambled and waiting. No recipe turns those 64 characters back into Alice pays Bob $22. The only way back is to guess: hash candidate sentences until one matches. For a long block that is hopeless. For a short, predictable line like this one, guessing can work, so a hash is no way to keep a sentence secret.",
      },
      {
        type: "callout",
        tone: "notice",
        title: "This is not encryption",
        text: "Encryption uses a **key** to lock a message and open it again. A hash has no key. On a blockchain the payments stay readable. The fingerprint is there so a change can be checked, not so the page can be hidden.",
      },
      {
        type: "paragraph",
        text: "Finding two different payment lists that produce the same fingerprint is a **collision**. If Bob could find one, he could swap the history and the next block would still match. For a strong hash that search is so hard that a matching fingerprint is treated as evidence the payments stayed the same.",
      },
      {
        type: "callout",
        title: "SHA-256 is one recipe",
        text: "The lab uses SHA-256 because browsers can calculate it. A blockchain may use this recipe or another. The job stays the same: the next block stores the fingerprint, and an edited page no longer matches it. Edit the sentence below and watch a new fingerprint appear.",
      },
      { type: "hash-check" },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Links",
    title: "Linking blocks",
    mobileDescription:
      "Each new block stores the previous block’s hash. Change an earlier payment and the link no longer matches, making the edit visible.",
    blocks: [
      {
        type: "paragraph",
        text: "The fingerprint becomes part of the chain when the next block stores it. The new block writes down the previous block’s hash. It says: I come after the block whose fingerprint is this exact string.",
      },
      {
        type: "paragraph",
        text: "Edit a payment in the earlier block and its fingerprint changes. The next block still holds the old string, so the two no longer agree. Anyone who hashes the earlier block again can see the edit. Where a blockchain links blocks this way, that mismatch is what makes a quiet rewrite visible. Change an earlier amount in the diagram and watch the link break.",
      },
      { type: "chain-link" },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Summaries",
    title: "Merkle trees",
    blocks: [
      {
        type: "paragraph",
        text: "The header stays short on purpose. It does not copy every payment onto the label. A **Merkle tree** folds the list into one fingerprint, the **Merkle root**, and that root is the summary the header stores. With the root and a few fingerprints, someone can check that Alice’s $22 is in the block without holding the other payments.",
      },
      {
        type: "paragraph",
        text: "Start with four payments. Hash each payment on its own. Those four fingerprints are the **leaves**, the bottom row of the tree. Pair them. Hash the first leaf together with the second, and the third together with the fourth. Those two results are **parents**. Hash the two parents together and one root is left. That root is a fingerprint of all four payments.",
      },
      {
        type: "paragraph",
        text: "Change one payment, such as Alice’s $22. Its leaf changes, the parent above that leaf changes, and the Merkle root changes. The other pair was left alone, so that branch stays the same. To show that one payment belongs in the block, follow the short path from its leaf up to the root. At each step you need the fingerprint beside it: one leaf, then one parent. You do not need the other payments in hand. The diagram draws that tree and lets you edit one amount.",
      },
      { type: "merkle-tree" },
    ],
  },
  {
    type: "section",
    eyebrow: "06 — Detection",
    title: "Tamper detection",
    blocks: [
      {
        type: "paragraph",
        text: "Put the pieces on one edit. Each block stores the fingerprint of the block before it. Change an earlier payment. That block’s hash changes, so the next block’s stored fingerprint no longer matches. Anyone who hashes the blocks again can see the break, without comparing every payment by eye.",
      },
      {
        type: "paragraph",
        text: "Repairing this one copy means rebuilding every later reference so the links match the edited payments. Hashing is fast, so that rebuild takes seconds. Chapter 3 shows how some networks make it expensive. The repair also only fixes the copy in front of you. Another copy that still has the original payments will disagree with it. Hashes and links make a changed copy visible. When two copies disagree, deciding which history the network keeps is a separate job, called **consensus**.",
      },
    ],
  },
];
