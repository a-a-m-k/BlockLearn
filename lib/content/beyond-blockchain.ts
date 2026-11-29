import type { ContentBlock } from "@/lib/content/blocks";

export const beyondBlockchainBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01",
    title: "Blockchain is more than digital money",
    mobileDescription:
      "A shared ledger is for records several organizations must check, and that no one of them should rewrite alone. Open an example.",
    blocks: [
      {
        type: "paragraph",
        text: "Alice paying Bob was a small shared list. The same shape appears wherever several organizations need one history of what happened.",
      },
      {
        type: "paragraph",
        text: "A **shared ledger** is that history, held in copies the organizations can check. The useful question is the record, and who is allowed to change it. The four examples below are about that question.",
      },
      { type: "application-landscape" },
      {
        type: "callout",
        title: "Key idea",
        text: "Ask who must be able to check the history, and who must be unable to rewrite it alone.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02",
    title: "When organizations need shared history",
    mobileDescription:
      "Northline, Harbor, and Portside share one shipment line. Follow a proposal through verification to accepted history.",
    blocks: [
      {
        type: "paragraph",
        text: "Chapter 4’s shipment had two parties. Real shipments often have more. Northline loads crate **NL-418**, Harbor carries it, and Portside receives it. Each company needs the custody line. If Northline keeps the only log, Harbor and Portside have to trust whatever Northline writes.",
      },
      {
        type: "paragraph",
        text: "**Shared records** let any of them propose a change. **Independent verification** means the others compare that proposal with their own copy. The participants maintain those copies themselves. The line becomes history when their rule accepts it.",
      },
      {
        type: "paragraph",
        text: "**Governance** still decides who the members are, and which rule makes a proposal count. Chapter 3 was that rule. Here, one update has to cross it.",
      },
      {
        type: "paragraph",
        text: "The ledger can only record what someone enters. If Harbor reports a crate delivered that never arrived, every copy agrees on a false line. That is the oracle problem from chapter 5, and shared copies do not solve it.",
      },
      {
        type: "figure",
        src: "/images/shared-shipment.svg",
        alt: "Northline, Harbor, and Portside each hold a copy of the same shipment line for crate NL-418.",
        width: 1240,
        height: 420,
      },
      { type: "shared-record" },
      {
        type: "callout",
        title: "A proposal is a request",
        text: "Hearing an update is the broadcast from chapter 1. The line is shared history after the other copies accept it.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03",
    title: "Not every problem needs a blockchain",
    mobileDescription:
      "Northline’s own warehouse count has one writer. A database fits that job. Compare it with a shared ledger.",
    blocks: [
      {
        type: "paragraph",
        text: "Northline’s warehouse counts boxes on its own floor. Northline’s staff are the writers, and Northline is the operator those staff already trust. A conventional **database** records the counts.",
      },
      {
        type: "paragraph",
        text: "A blockchain adds copies, a membership list, and a rule for which update counts. That machinery has a use when the writers will not share one operator. It is overhead when one organization already controls the system.",
      },
      {
        type: "paragraph",
        text: "Speed matters for this count. A forklift entry should land when it is typed. High throughput and low latency are ordinary in one database. They get expensive once every update waits on other organizations, and the extra coordination has to be worth that wait.",
      },
      {
        type: "paragraph",
        text: "Shared copies also mean shared reading. As chapter 2 noted, a hash does not hide the records, so every participant can read what the ledger holds. Confidential data, such as a patient’s lab result, is usually kept off the ledger, with only its fingerprint stored on it.",
      },
      {
        type: "figure",
        src: "/images/database-vs-ledger.svg",
        alt: "A database with one operator beside a shared ledger with three writers linked by one rule.",
        width: 1240,
        height: 420,
      },
      { type: "approach-compare" },
      {
        type: "callout",
        tone: "notice",
        title: "A database is often enough",
        text: "One operator, a trusted writer, and a need for simple updates are signs that a shared ledger is extra machinery. A blockchain answers who may write the history. It does not make an inventory count more correct.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04",
    title: "Database, distributed system, or blockchain?",
    mobileDescription:
      "Choose an architecture for three logistics companies, then for one warehouse. Read who controls the record in each case.",
    blocks: [
      {
        type: "paragraph",
        text: "The two situations both mention records. The writers are different, so the fitting architecture is different. Choose for the shared shipment first. Then open the warehouse and choose again.",
      },
      {
        type: "paragraph",
        text: "Read the result for the architecture you picked: who controls it, where the records live, who may propose, who verifies, how a line becomes official, and what that choice costs.",
      },
      { type: "architecture-choice" },
    ],
  },
  {
    type: "section",
    eyebrow: "05",
    title: "Bringing everything together",
    blocks: [
      {
        type: "paragraph",
        text: "Each earlier chapter held one piece of the same system. A participant signs a change and sends it out. A proposer packs it into a block. The others validate it, and a program may apply a rule. The protocol accepts one block, which links the result to the earlier history. Every copy holds that history.",
      },
      { type: "course-synthesis" },
      {
        type: "paragraph",
        text: "Blockchain is not simply a database with cryptography. It is an approach to maintaining shared state between participants, with specific assumptions about trust, governance and agreement. Its value depends on whether those properties solve a real problem.",
      },
      {
        type: "callout",
        title: "Last check",
        text: "The questions below are the last in the course. They ask when a shared ledger is worth the cost.",
      },
    ],
  },
];
