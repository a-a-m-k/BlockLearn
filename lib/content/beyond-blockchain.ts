import type { ContentBlock } from "@/lib/content/blocks";

export const beyondBlockchainBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — Beyond money",
    title: "Put down the marker, Bob: beyond coins and hype",
    blocks: [
      {
        type: "paragraph",
        text: "Five chapters in, Bob has officially caught blockchain fever. Over Monday coffee he grabs a whiteboard marker and pitches his big startup idea: putting the apartment’s **leftover pizza count** and **dishwashing schedule** on a global blockchain. Alice barely looks up from her mug before asking why strangers in Tokyo need to validate Tuesday’s forks.",
      },
      {
        type: "paragraph",
        text: "Strip away Bob’s pitch—and strip away cryptocurrency tickers—and a real pattern is hiding underneath. Back in Chapter 1, four friends kept matching notebooks for one down-to-earth reason: **several people needed one honest history, and nobody trusted a single person to hold the only pen.** Outside of friend groups, competing companies and institutions hit that exact standoff every week without a single coin in sight.",
      },
      {
        type: "paragraph",
        text: "Whenever rival organizations have to rely on **one shared history**—and none of them will let another run the only master spreadsheet—they reach for a **shared ledger**. Each organization holds its own copy, checks proposed updates against agreed rules, and accepts new lines together. Flip through the four real-world standoffs below and notice the same test each time: what is being recorded, and what goes sideways if one party holds the only pen?",
      },
      { type: "application-landscape" },
      {
        type: "callout",
        title: "The two-question smell test",
        text: "Before reaching for a blockchain, ask two things: **who needs to verify this history independently**, and **what breaks if one keeper can quietly edit it alone?**",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Shared custody",
    title: "Three companies and one crate of pistachio gelato",
    blocks: [
      {
        type: "paragraph",
        text: "Picture a hot July afternoon and a prized crate of **artisan pistachio gelato** traveling across three separate companies. **Häagen-Dazs** packs the frozen tubs at the creamery, Bob’s refrigerated van at **FedEx** hauls the crate across town, and Emma at **Marriott** signs it into a hotel kitchen. Chapter 4 showed a simple two-party handoff; add a third company in the middle and the finger-pointing triples. If the hotel opens the lid to find warm green soup—and Häagen-Dazs or FedEx controls the only tracking log—whoever unplugged the freezer can quietly nudge a timestamp and blame someone else.",
      },
      {
        type: "paragraph",
        text: "**Shared records** stop that blame game from being decided by one keyboard. All three companies maintain their own copy of the custody log. Any member can **propose** the next handoff, and **independent verification** means the other two compare that proposal against their own copy before the protocol rule seals it into shared history.",
      },
      {
        type: "paragraph",
        text: "Chapter 3’s **governance** rules still run the club underneath: fixing which companies are members, who may propose updates, and what threshold makes a handoff official. Press **Play** below (or step through the four stages) to watch the gelato crate move from Häagen-Dazs to FedEx.",
      },
      {
        type: "figure",
        src: "/images/shared-shipment.svg",
        alt: "Häagen-Dazs, FedEx, and Marriott each hold an independent copy of the custody log for the pistachio gelato crate.",
        width: 1240,
        height: 420,
      },
      { type: "shared-record" },
      {
        type: "paragraph",
        text: "One reality check before anyone pops champagne: **a ledger only knows what someone enters into it.** If Bob at FedEx signs a rosy update claiming the crate arrived at `-18°C` while seven tubs sit melting in bumper-to-bumper traffic, all three copies will faithfully agree on a bogus line. That is Chapter 5’s **oracle problem** wearing a delivery vest—shared copies prevent secret rewrites later, never a fib typed in at the loading dock.",
      },
      {
        type: "callout",
        title: "Broadcast first, official second",
        text: "Announcing a handoff is still just Chapter 1’s broadcast rumor. The custody change becomes shared history only after the other copies check and accept it.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — Overkill",
    title: "When a plain database wins in five seconds flat",
    blocks: [
      {
        type: "paragraph",
        text: "Thrilled that the three-company gelato log worked, Bob marches into **Häagen-Dazs’s private back warehouse**—where Häagen-Dazs’s own crew counts cardboard waffle-cone boxes on shelf #4—and announces they should put shelf #4 on a blockchain too. Alice confiscates his marker immediately. Inside Häagen-Dazs’s own four walls, Häagen-Dazs’s employees are the only writers, and Häagen-Dazs is already the boss everyone works for. A regular **database** handles that job before Bob finishes his sentence.",
      },
      {
        type: "paragraph",
        text: "A blockchain is not magic seasoning that makes data “extra accurate.” It is **coordination machinery**—multiple copies, a membership roster, cryptographic checks, and consensus rounds—invented for writers who **refuse to trust a single operator**. When one organization already runs the show, all that extra machinery is pure dead weight.",
      },
      {
        type: "paragraph",
        text: "Speed and cost feel the difference right away. When a forklift driver scans forty cone boxes at 8:02 a.m., a plain database writes the count in milliseconds—high throughput, tiny latency, zero drama. Asking FedEx and Marriott to validate Häagen-Dazs’s internal broom-closet inventory would turn every barcode scan into a slow, expensive committee meeting.",
      },
      {
        type: "paragraph",
        text: "Privacy pushes the same way. As Chapter 2 showed, **hashing is not encryption**—every participant holding a copy can read whatever sits on the shared ledger. Sensitive details, such as a patient’s actual blood-test numbers from Section 01, stay off the ledger in private storage, while the ledger records only a compact hash fingerprint so clinics can prove nobody swapped the file.",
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
        title: "Boring databases are usually the hero",
        text: "One organization in charge, trusted internal writers, private data, and fast everyday updates all point straight to a conventional database. A blockchain settles **who gets to write shared history**—it never makes a forklift count wiser.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Pick the tool",
    title: "You make the call: database, cluster, or blockchain?",
    blocks: [
      {
        type: "paragraph",
        text: "Put on the architect hat and save Bob from ordering twenty validator servers for a supply closet. Both jobs below sound like “tracking crates” at first glance, yet the trust relationship underneath could not be more different. Pick a setup for the three-company gelato run first, then unlock Häagen-Dazs’s private warehouse count and compare every trade-off.",
      },
      { type: "architecture-choice" },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — The whole picture",
    title: "From Bob’s sketchy trip notebook to the full machine",
    blocks: [
      {
        type: "paragraph",
        text: "Think back to Chapter 1: four tired friends unpacking after a weekend trip while Bob volunteered to keep the lone IOUs notebook—and quietly bumped Alice’s $10 up to $25. Every mechanism across this course showed up to fix one concrete problem that appeared right after the last one.",
      },
      {
        type: "paragraph",
        text: "A participant signs a request with their wallet key so nobody can fake their handwriting (Chapter 4), sometimes addressing code deployed on the ledger itself (Chapter 5). A proposer packs waiting requests into a block and locks it to earlier pages with hashes so midnight edits jump right out (Chapter 2). Peers check the rules and converge on one winning history through consensus (Chapter 3), updating the matching copies everyone keeps (Chapter 1). Click each chapter below to trace how one update travels through the whole system.",
      },
      { type: "course-synthesis" },
      {
        type: "paragraph",
        text: "Strip away the buzzwords and a blockchain is never just “a database with cryptography bolted on.” It is a deliberate trade: you accept slower updates and shared governance so independent parties can maintain one state together without handing anyone the master key. When one trusted operator fits the job, pick a plain database and go home early. When nobody in the room should hold the only pen, you now know how every gear inside the machine turns.",
      },
      {
        type: "callout",
        title: "Final check",
        text: "Five last questions below wrap up the course—testing when a shared ledger earns its keep and when a plain database wins.",
      },
    ],
  },
];
