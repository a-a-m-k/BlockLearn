import type { ContentBlock } from "@/lib/content/blocks";

export const whatIsBlockchainBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — Definition",
    title: "What is a blockchain?",
    blocks: [
      {
        type: "paragraph",
        text: "Suppose a group needs one record of who paid whom. If each person keeps a private note, the notes drift apart. A blockchain is one way to keep a **single history** that many participants can check.",
      },
      {
        type: "callout",
        title: "Definition",
        text: "A **blockchain** is a type of distributed ledger in which records are grouped into blocks, cryptographically linked, and maintained by a network according to a shared set of rules.",
      },
      {
        type: "paragraph",
        text: "Four ideas sit inside that sentence. The rest of this chapter unpacks them. Later chapters cover how the links and the rules are built.",
      },
      {
        type: "list",
        items: [
          {
            label: "Shared record keeping",
            text: "The history is one list the participants treat as the record, not a private file on one computer.",
          },
          {
            label: "Many copies",
            text: "Several participants store the data. Losing one machine does not erase the record.",
          },
          {
            label: "Cryptographic linking",
            text: "Each new block refers to the one before it. A quiet rewrite of an old block no longer matches the links. How that link is calculated is the next chapter.",
          },
          {
            label: "Shared rules",
            text: "The network accepts an update only when it follows the rules every node already knows.",
          },
        ],
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Centralized systems",
    title: "One notebook, one keeper",
    blocks: [
      {
        type: "paragraph",
        text: "Alice, Bob, Emma, and Alex are back from a trip. They need one list of **who owes whom**. Bob offers to keep the notebook. Everyone else reads from him.",
      },
      {
        type: "callout",
        title: "What is a ledger?",
        text: "A **ledger** is an ordered list of records—here, debts. Bob’s notebook is a ledger with a single writer.",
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
        text: "This is a **centralized** system. One authority holds the official copy and decides what gets written. Banks, universities, and airlines work this way, and it is often the right design: one operator, one procedure, fast answers.",
      },
      {
        type: "paragraph",
        text: "The design also concentrates trust. Participants must believe Bob will not change a line, lose the notebook, or refuse to show it. Those are **governance** assumptions, not a claim that every central operator is careless.",
      },
      {
        type: "list",
        items: [
          {
            label: "Single point of failure",
            text: "If the only copy is lost or the keeper is unreachable, the record is gone or frozen.",
          },
          {
            label: "Availability",
            text: "The group can read the ledger only while Bob’s notebook is available.",
          },
          {
            label: "Control",
            text: "Bob can alter an entry, and the others have no second copy to compare.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Edit an amount in the notebook above. The number changes because Bob is the only writer. A blockchain is the group’s alternative when they do not want that concentration of control—not a replacement for every centralized system.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — Architectures",
    title: "Centralized, distributed, and decentralized",
    blocks: [
      {
        type: "paragraph",
        text: "These three words are often used as if they were the same. They describe different things: where the machines are, and who is allowed to decide.",
      },
      {
        type: "architecture-compare",
      },
      {
        type: "list",
        items: [
          {
            label: "Centralized",
            text: "Control sits with one authority. Clients send updates to that authority’s system.",
          },
          {
            label: "Distributed",
            text: "The work or the data is spread across multiple machines. One organization can still own every machine.",
          },
          {
            label: "Decentralized",
            text: "No single participant has the authority to accept updates alone. Decisions follow rules the peers share.",
          },
        ],
      },
      {
        type: "callout",
        title: "Distributed is not decentralized",
        text: "A bank can run its ledger on servers in several cities. That system is distributed. It stays centralized if the bank alone decides which entries are official.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Ledgers and nodes",
    title: "Copies, nodes, and peer-to-peer networks",
    blocks: [
      {
        type: "paragraph",
        text: "A **distributed ledger** is a record stored and updated across multiple participants, so the group is not relying on one notebook. In the trip example, Alice, Bob, Emma, and Alex each keep a copy.",
      },
      {
        type: "callout",
        title: "What is a node?",
        text: "A **node** is a computer running the network’s software. It stores a copy of the ledger, checks proposed updates against the rules, and exchanges messages with other nodes. Each notebook below is one node.",
      },
      {
        type: "paragraph",
        text: "They talk **peer to peer**: computer to computer, with no company database in the middle. A new IOU (“I owe you”) is useful only if the copies still match after it arrives.",
      },
      {
        type: "paragraph",
        text: "Try two things. Change an amount on Alice’s copy alone, and the others stay put. Then broadcast a new IOU and watch it land on every copy.",
      },
      {
        type: "distributed-ledger",
        entries: [
          { from: "Alice", to: "Bob", amount: "$10" },
          { from: "Bob", to: "Emma", amount: "$25" },
        ],
      },
      {
        type: "paragraph",
        text: "A quiet edit on one notebook is visible as a mismatch. It is not yet proof of which copy is right. Linking blocks so a rewrite shows up, and agreeing who may add the next block, are the next two chapters.",
      },
      {
        type: "paragraph",
        text: "On a larger network, a node does not send every update to everyone at once. It tells its neighbors. Those neighbors tell theirs. That is how information **propagates**.",
      },
      {
        type: "network-propagation",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Network types",
    title: "Public, private, and consortium",
    blocks: [
      {
        type: "paragraph",
        text: "“Blockchain” names the data structure and the shared rules. It does not say who may join. Participation is a separate design choice.",
      },
      {
        type: "network-types",
      },
      {
        type: "paragraph",
        text: "A public network lets anyone read the ledger and run a node. A private network limits that to one organization. A consortium network limits it to a known group of organizations, who share control. None of these labels says which asset, if any, the ledger tracks.",
      },
      {
        type: "callout",
        title: "Where this course goes next",
        text: "The copies solve who keeps the record. They do not yet show a quiet edit. Next: **hashes**, fingerprints that change when an old line changes.",
      },
    ],
  },
];
