import type { ContentBlock } from "@/lib/content/blocks";

export const whatIsBlockchainBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — The notebook",
    title: "One list of who owes whom",
    blocks: [
      {
        type: "paragraph",
        text: "Alice, Bob, Emma, and Alex are back from a trip. They need one list of who owes whom. If each person keeps a private note, the notes drift apart. Bob offers to keep the notebook. Everyone else reads that ledger from him.",
      },
      {
        type: "callout",
        title: "What is a ledger?",
        text: "A **ledger** is an ordered list of records. Here the lines are debts, and Bob is the only writer.",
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
        text: "Edit an amount above. The number changes because Bob is the only writer. If he changes a line, loses the notebook, or will not show it, the others have no second copy to check.",
      },
      {
        type: "paragraph",
        text: "Banks, universities, and airlines often keep a record this way. One operator can answer quickly. The group still has to trust that operator with the only copy. The rest of this chapter follows Alice, Bob, Emma, and Alex when they do not want that.",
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
        text: "They do not want Bob to be the only writer, so each of them keeps the same list. A new debt has to reach every notebook before anyone can check it. Broadcast the next debt and watch it arrive on all four copies.",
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
        text: "Each of those notebooks is a **node**. It stores the list and passes a new line to the others. There is no fifth notebook in the middle that the group has to trust.",
      },
      {
        type: "paragraph",
        text: "The broadcast above can reach all four because the group is small. On a larger network Alex still does not call everyone. He tells the people next to him, and they tell theirs. Send Alex’s update and watch that same kind of new line travel from neighbor to neighbor.",
      },
      { type: "network-propagation" },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — Who decides",
    title: "One keeper, many machines, no single boss",
    blocks: [
      {
        type: "paragraph",
        text: "The four copies raise the next question: who is allowed to decide that a new line counts? Bob’s notebook put that decision in one person’s hands. A bank can keep this same ledger on computers in several cities. One office can go down and the record remains. The bank still decides which line is official.",
      },
      {
        type: "paragraph",
        text: "The diagram is those two answers, plus the copies you just used. **Centralized** is Bob: everyone asks one keeper. **Distributed** is the bank’s computers: the list is copied, and one organization still decides. **Decentralized** is Alice, Bob, Emma, and Alex: a new line counts only when the copies accept it together.",
      },
      {
        type: "paragraph",
        text: "Accept it together does not have to mean every copy says yes. The friends could agree that three of four is enough. The rule is fixed in advance, and no single keeper decides alone. Chapter 3 compares the rules real networks use.",
      },
      { type: "architecture-compare" },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — The name",
    title: "What a blockchain is",
    blocks: [
      {
        type: "paragraph",
        text: "The four notebooks put the last two arrangements together. The ledger is **distributed**, because each friend keeps a copy. It is **decentralized**, because a new line counts only when the copies accept it together. That pairing is a **blockchain**. The bank’s computers are distributed too, and the bank still decides, so those computers are not a blockchain.",
      },
      {
        type: "paragraph",
        text: "The name comes from how the lines are stored. New lines are grouped into **blocks**, and each block points to the one before it, so the blocks form a **chain**. Chapter 2 builds that chain.",
      },
      {
        type: "paragraph",
        text: "One question is still open: who else is allowed to keep a copy.",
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
        text: "The four friends already hold copies of the same debts, and nobody else was invited. That ledger is **private**. Only Alice, Bob, Emma, and Alex may keep a copy. A stranger cannot open a fifth notebook and join. Private answers who may join. It does not say who decides: the four friends still accept lines together, and none of them is the boss.",
      },
      {
        type: "paragraph",
        text: "A **public** ledger works the other way. **Bitcoin** is one: anyone can read the history and run a node, and no company has to approve them. A **consortium** is a known group of organizations that share one ledger and the choice of who may join. **Partior** is one: several banks keep a shared record of payments between them. A person on the street does not run a node there.",
      },
      {
        type: "paragraph",
        text: "Step through the diagram. Each row asks who may join, who may read, and who may check a new line. The trip notebooks are the private case. Bitcoin is the public case. Partior is the consortium case.",
      },
      { type: "network-types" },
    ],
  },
];
