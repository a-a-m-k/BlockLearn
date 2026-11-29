import type { ContentBlock } from "@/lib/content/blocks";

export const blocksAndHashesBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — Records",
    title: "From loose notes to blocks",
    blocks: [
      {
        type: "paragraph",
        text: "Months after the weekend trip, Alice, Bob, Emma, and Alex are still using their four shared notebooks—only now they track everyday payments instead of trip IOUs. One afternoon Alice sends Bob $22 for groceries, Bob pays Emma $2 for coffee, Emma sends Alice $5 for parking, and Alex pays Bob $8 for movie tickets. Add up everything a person has received and spent so far and you get their **balance**: what they still have left to spend.",
      },
      {
        type: "paragraph",
        text: "When those payments float around on separate sticky notes or scattered chat messages, trouble starts quickly. A loose scrap goes missing, two friends copy the afternoon’s payments down in a different order, and checking whether Bob quietly nudged a number from six weeks ago means reading hundreds of old lines aloud from day one.",
      },
      {
        type: "paragraph",
        text: "So the friends stop leaving updates on loose scraps. Each payment written into the ledger is a **record**, and instead of letting records pile up one loose line at a time, they gather a small batch onto one numbered notebook page and rule a line under it once the page is full. That sealed page is a **block**: one batch of history the group can name, put in order, and check as a unit. Watch the four afternoon payments arrive below as separate scraps and close into a single block.",
      },
      { type: "hash-chain" },
      {
        type: "paragraph",
        text: "Sealing those four payments onto one page solves the loose-scrap problem: nobody can drop one payment without missing the whole page. Still, a stack of unlabelled pages in a binder can be shuffled out of order—so what else belongs on a page besides the payments?",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Structure",
    title: "Anatomy of a block",
    blocks: [
      {
        type: "paragraph",
        text: "On paper, you would keep pages in order by writing a short heading across the top margin: when the page was closed and which page came right before it. A block splits into those exact two layers. Underneath sit the **records** themselves—Alice’s $22, Bob’s $2, Emma’s $5, and Alex’s $8. Across the top sits a compact **header**, like the label on a folder.",
      },
      {
        type: "paragraph",
        text: "Without repeating every payment, the header records which block came before this one, a timestamp for when the batch was assembled, and a short summary standing in for the list below. Different networks tuck extra protocol-specific fields into that label too—such as a guess number miners adjust in Chapter 3—while keeping the core job identical. Step through the five parts of a block below.",
      },
      { type: "block-anatomy" },
      {
        type: "paragraph",
        text: "Notice the catch hiding inside “previous-block reference.” If Page 2 merely writes “comes after Page 1,” Bob can alter a digit on Page 1 and Page 2’s heading still looks fine—it is still called Page 1. To expose an edit, Page 2 needs a reference built from the exact words and numbers written on Page 1.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — Hashes",
    title: "Cryptographic hashes",
    blocks: [
      {
        type: "paragraph",
        text: "Fast-forward to winter: the notebooks are fifty pages thick, and late one night Bob flips back to Page 1 on his copy, where **Alice pays Bob $22** is written. What if he quietly turns that 2 into a 3 so it reads $23? Alice still holds her untouched notebook, yet nobody wants to spend Friday night reading fifty pages aloud digit by digit to see whether an old number moved—and tired eyes skim right past a single changed character anyway.",
      },
      {
        type: "paragraph",
        text: "Instead of comparing whole pages by eye, computers feed the text into a public math recipe called a **cryptographic hash**. Hand it any message—one short payment or an entire block—and it reads every character and outputs a fixed-length string of letters and digits: a digital **fingerprint** (often simply called a **hash**). Because the output length never changes, a one-line payment and a packed page produce fingerprints of identical size, keeping every block header compact no matter how long the history grows.",
      },
      {
        type: "callout",
        title: "One sentence, one fingerprint",
        text: "Feed **Alice pays Bob $22** into **SHA-256**, a hash recipe built into your browser, and out comes `4a6f1c4f9ec94d1065a51e490c210d31a4109ed4aff5096afdd216e96927e9b1`—always **64 characters**. Change one digit so it says **Alice pays Bob $23**, and the output jumps to `53a0ac3d2af3156c79e8e763e1f1c7616fd2e1248cb59d32732a19acaa9644e2`. The 2 did not turn into a 3 in place; almost every character across the string moved.",
      },
      {
        type: "paragraph",
        text: "Engineers call that scramble the **avalanche effect**: even a tiny edit produces an unmistakably different fingerprint. Better still, the recipe is public and deterministic—feed **Alice pays Bob $22** into SHA-256 on Alice’s phone, Emma’s laptop, or Alex’s tablet, and that exact same `4a6f1c4f…` string comes back every time. Two friends never have to read fifty pages over the phone; if their 64-character fingerprints match, their pages match.",
      },
      {
        type: "paragraph",
        text: "Crucially, there is no reverse step. Nothing inside `4a6f1c4f…` can be unfolded back into **Alice pays Bob $22**. The only way to work backward is to guess: hash candidate sentences until one happens to match. For a full block of payments, guessing is hopeless; for a short, predictable line like **Alice pays Bob $22**, a computer can guess it quickly, so a hash alone is no way to keep a sentence secret.",
      },
      {
        type: "callout",
        tone: "notice",
        title: "This is not encryption",
        text: "Encryption uses a **key** to lock a message so someone holding the right key can unlock and read it again. A hash has no key and never unlocks. On a blockchain the payments stay readable—the fingerprint is there so a change can be checked, not so the page can be hidden.",
      },
      {
        type: "paragraph",
        text: "Could Bob craft a phony list of payments that happens to land on the exact same 64-character fingerprint as the real page? Two different inputs producing one hash is called a **collision**. For a strong hash function, searching for a collision is so hard that matching fingerprints are treated as solid evidence the payments stayed the same.",
      },
      {
        type: "callout",
        title: "SHA-256 is one recipe",
        text: "The lab below runs real **SHA-256** because browsers can calculate it directly. Different blockchains choose this recipe or another, yet the job stays the same: turn a block into a fixed-length fingerprint that scrambles the instant anything inside changes. Edit the sentence below and watch a new fingerprint appear.",
      },
      { type: "hash-check" },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Links",
    title: "Linking blocks",
    mobileDescription:
      "Each new block writes the previous block’s hash into its header. Change an earlier payment and that stored fingerprint no longer matches, exposing the edit.",
    blocks: [
      {
        type: "paragraph",
        text: "Now the friends have the missing piece for that “previous block” slot at the top of each page. Where a blockchain links blocks this way, Block 2 does not merely say “comes after Block 1”—its header writes down Block 1’s exact hash, committing to the contents sealed on that earlier page. Block 3 then stores Block 2’s hash, locking page after page into a **chain**.",
      },
      {
        type: "paragraph",
        text: "Watch what happens when Bob tries his midnight edit now. If he sneaks back into Block 1 and bumps **Alice pays Bob** from $22 to $23, Block 1’s hash scrambles—while Block 2 still holds the original string. Anyone who hashes Block 1 again sees the mismatch immediately without comparing every payment by eye. Change Alice’s amount below and watch the link break.",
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
        text: "Linking headers locks the sequence of pages together, yet remember the other summary tucked inside each block’s header: one short fingerprint standing in for every payment on that page. With four friends and four payments, anyone can glance at the whole list. On a busy public blockchain, though, a single block can hold thousands of records—and Emma, checking on her phone, only wants to confirm one thing: “Was Alice’s $22 payment really sealed inside this block?” Must she download thousands of strangers’ payments just to check?",
      },
      {
        type: "paragraph",
        text: "Not if the block summarizes its records with a **Merkle tree**—a bracket of hashes built from the bottom up. Start with four payments and hash each one on its own; those four fingerprints form the **leaves** along the bottom row. Next, pair neighboring leaves and hash each pair together to make two **parent** hashes. Hash the two parents together and one fingerprint crowns the top: the **Merkle root**, which is the summary stored in the header.",
      },
      {
        type: "paragraph",
        text: "If Bob changes Alice’s $22, her leaf changes, the parent above it changes, and the **Merkle root** in the header changes—while the other branch stays untouched. Better yet, to check that Alice’s payment belongs in the block, Emma only needs the header’s Merkle root plus the partner fingerprint at each step along the short path from Alice’s leaf to the top: one neighboring leaf, then one neighboring parent, never the rest of the payments. Edit Alice’s amount in the tree below and trace the change up to the root.",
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
        text: "At first glance, Bob looks boxed in: changing an old payment scrambles that block’s hash and snaps the link stored in the block after it. Then Bob spots a loophole. Hashing on a computer is fast—so after editing an old block on his copy, what stops him from calculating its new hash, pasting that into the next block’s header, re-hashing that block, and repeating all the way to the latest page?",
      },
      {
        type: "paragraph",
        text: "Try Bob’s cover-up below. Change **Alex pays Emma** in Block #100 to break the chain, then click **Rebuild later links** and watch his copy line back up—only here.",
      },
      { type: "tamper-detect" },
      {
        type: "paragraph",
        text: "On Bob’s own screen, the red warnings vanish in seconds and every link matches again. Why doesn’t he get away with it? Two reasons. First, that rebuild was instant only because plain hashing is nearly free; Chapter 3 shows how some networks attach heavy work or financial stake to building blocks so rewriting old pages becomes painfully expensive. Second, Bob only repaired **his own copy**. The moment he compares Block #102 with Alice, Emma, and Alex, his final hash clashes with theirs. Hashes and links make a changed copy visible at a glance; deciding which history the network keeps when copies disagree is a separate job called **consensus**, where Chapter 3 picks up.",
      },
    ],
  },
];
