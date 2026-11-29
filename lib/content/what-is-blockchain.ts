import type { ContentBlock } from "@/lib/content/blocks";

export const whatIsBlockchainBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — The notebook",
    title: "Bob holds the only pen",
    blocks: [
      {
        type: "paragraph",
        text: "Alice, Bob, Emma, and Alex just got back from a weekend trip. One person paid for gas, another covered dinner, and Bob booked the cabin. By Sunday night nobody remembers the exact math—and if all four scribble private notes on their phones, the four lists will never match. They need **one shared list** of who owes whom.",
      },
      {
        type: "paragraph",
        text: "Bob pulls out a notebook and volunteers to keep track for everyone. Problem solved, or so it looks: one book, one writer, zero confusion. Except every debt on the page happens to be owed to Bob—and Bob holds the only pen.",
      },
      {
        type: "callout",
        title: "What is a ledger?",
        text: "A **ledger** is an ordered list of records. Here the lines are debts from the trip, and Bob owns the only copy.",
      },
      {
        type: "owe-ledger",
        entries: [
          { from: "Alice", to: "Bob", amount: "$10" },
          { from: "Emma", to: "Bob", amount: "$25" },
          { from: "Alex", to: "Bob", amount: "$5" },
        ],
      },
      {
        type: "paragraph",
        text: "Go ahead—help Bob cheat. Bump Alice’s $10 up to $25 above. Bob grins, Alice fumes, and the total climbs. Because Bob keeps the only notebook, he can quietly pad a debt at midnight, tear out an inconvenient page, or claim the dog ate the book whenever he owes money. Alice can argue, yet she has no second copy to prove what the line said yesterday.",
      },
      {
        type: "paragraph",
        text: "That is the trap of a single keeper. Banks, airlines, and apps work the same way every day: one operator holds the master list, which is fast and convenient right up until that operator makes an error, changes the rules, or locks you out. After catching Bob’s creative accounting, the friends want one honest list where nobody holds the only pen. Their first move is simple: everyone gets a copy.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Copies",
    title: "Each person keeps a copy",
    blocks: [
      {
        type: "paragraph",
        text: "To strip Bob of that power, all four friends open a notebook and write down the exact same debts. Now if Bob sneaks an extra $15 onto Alice’s line overnight, three other notebooks expose the lie by breakfast. For a legitimate new debt to count, it has to reach every notebook. Broadcast the next debt below and watch all four copies update.",
      },
      {
        type: "distributed-ledger",
        entries: [
          { from: "Alice", to: "Bob", amount: "$10" },
          { from: "Emma", to: "Bob", amount: "$25" },
        ],
      },
      {
        type: "paragraph",
        text: "Notice what disappeared: there is no master book in the middle anymore. Four friends hold four equal copies, and every new debt lands on all of them.",
      },
      {
        type: "paragraph",
        text: "Around one kitchen table, shouting a new line reaches everyone at once. Next trip, four more friends tag along, and afterward everyone heads home to different cities. Alex needs to add a debt, and he only has a few of their numbers—so he texts Emma, Chloe, and Dana, who forward it to the friends they know until all eight notebooks match. Send Alex’s update below and watch it hop from friend to friend.",
      },
      { type: "network-propagation" },
      {
        type: "paragraph",
        text: "Swap paper notebooks for computers and the job stays the same: each machine keeps a full copy of the list and passes updates to the neighbors it knows. Engineers call each of those copy-keepers a **node**.",
      },
      {
        type: "paragraph",
        text: "Copies—in eight pockets or across eight thousand nodes—stop Bob from secretly rewriting old lines or “losing” the book. They do not stop his next trick: announcing a bogus new debt and demanding everyone write it down. When a new line shows up, who decides whether it actually counts?",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — Who decides",
    title: "One keeper, many machines, no single boss",
    blocks: [
      {
        type: "paragraph",
        text: "Tired of policing Bob, the friends could hand the job to an outside service—a bill-splitting app or a bank. Now Alice, Bob, Emma, and Alex all send updates to one **central authority** that keeps the official record. Bob can no longer pad the numbers, yet the group just traded Bob for a bigger single keeper: if that server crashes or that company freezes an account, everyone is stuck.",
      },
      {
        type: "paragraph",
        text: "To survive outages, a bank or app copies its database across several servers in different cities. If one machine goes dark, the other servers still hold your balance. Look at the boundary box, though: **one organization** still owns every server. Copying machines protects against a power cut, not against the boss who controls them.",
      },
      {
        type: "paragraph",
        text: "Switch through the three tabs below. **Centralized** routes all four friends through one central authority. **Distributed** spreads copies across several servers that still answer to one organization. **Decentralized** removes the operator in the middle: Alice, Bob, Emma, and Alex hold their own copies as peers and exchange updates directly.",
      },
      { type: "architecture-compare" },
      {
        type: "paragraph",
        text: "Watch the final step of the **Decentralized** tab closely: receiving an update is not the same as accepting it. If Bob broadcasts a bogus debt, everyone hears it, and a shared rule decides whether anyone writes it down—say, three out of four peers must agree. Because the rule is fixed ahead of time, neither Bob nor a company in the middle gets the final word. Chapter 3 explores how real networks run those rules.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — The name",
    title: "What a blockchain is",
    blocks: [
      {
        type: "paragraph",
        text: "Without touching a computer, the four friends just arrived at the idea behind a **blockchain**: a **distributed** ledger (everyone holds a copy) governed by a shared acceptance rule (no single keeper decides alone).",
      },
      {
        type: "paragraph",
        text: "Notice what that definition leaves open. Membership can stay closed—the friends’ four-person circle already counts as a blockchain. On the other hand, spreading copies across machines is not enough by itself: the bank’s servers are distributed, yet the bank still decides alone, so those servers are not a blockchain.",
      },
      {
        type: "paragraph",
        text: "Where does the word come from? Rather than writing loose lines one at a time, networks bundle batches of lines onto pages called **blocks**, and stamp each page with a reference to the one before it—forming a **chain** where tampering with an old page breaks the link. Chapter 2 builds that chain.",
      },
      {
        type: "paragraph",
        text: "One question is still open: beyond the four friends, who else is allowed to keep a copy?",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Who may join",
    title: "Public, private, and consortium",
    blocks: [
      {
        type: "paragraph",
        text: "The four friends hold copies of the trip debts, and nobody else was invited. That ledger is **private**: only Alice, Bob, Emma, and Alex may hold a copy, and a stranger cannot pull up a fifth chair. Private describes who may join, not who is in charge—inside the group, none of them is the boss.",
      },
      {
        type: "paragraph",
        text: "A **public** ledger flips that wide open. Take [Bitcoin](https://bitcoin.org/), a quiet little internet project you may have heard of: anyone can read the entire history and run a node without asking permission. A **consortium** sits in between—a known group of organizations sharing one ledger and deciding together who may join. [Partior](https://partior.com/) works this way: it is an interbank settlement network founded by major banks (including J.P. Morgan, DBS, and Standard Chartered) where member banks clear cross-border payments on one shared ledger, while the public stays outside.",
      },
      {
        type: "paragraph",
        text: "Step through the diagram to compare who may join, who may read, and who may check a new line across all three: the friends’ private notebooks, public Bitcoin, and the banks’ consortium.",
      },
      { type: "network-types" },
      {
        type: "paragraph",
        text: "Bob started with the only pen and lost it. Now everyone holds a copy, a shared rule decides which lines count, and the group chooses who may join. Next up: how Chapter 2 locks old pages together so nobody can rewrite history on the sly.",
      },
    ],
  },
];
