import type { ContentBlock } from "@/lib/content/blocks";

export const smartContractsBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — The program",
    title: "What is a smart contract?",
    blocks: [
      {
        type: "paragraph",
        text: "Suppose Alice has an extra concert ticket and a stranger across town wants to buy it for $50. Neither wants to go first: if Alice mails the ticket today, the buyer might vanish without paying; if the buyer sends $50 first, Alice could ghost them. Right on cue, Bob strolls into the kitchen wearing a clip-on tie and volunteers to be the “neutral middleman”—just hand both the cash and the ticket to Bob! Knowing Bob, he would pocket the $50, scalp the ticket, and blame “postal delays” from a beach chair.",
      },
      {
        type: "paragraph",
        text: "Now compare Bob to a humble hallway **vending machine**. When you want a $2 bag of pretzels, you don’t interview the machine about its morals or worry it will grab your $2 bill and sprint for the parking lot. Inside its metal door sits one dead-simple mechanical rule: if $2 drops in, turn the coil and drop the pretzels; if less than $2 drops in, keep the gate shut. Nobody in the middle has to be trustworthy, because the machine can only run the rule built into it.",
      },
      {
        type: "paragraph",
        text: "A **smart contract** puts that exact vending-machine idea onto a blockchain. In Chapter 4, Alice’s signed transaction asked every copy of the ledger to send $22 to a person. The **To** field of a transaction can name a **program** already stored on the ledger instead. Say the buyer still wants Alice’s concert ticket for $50. Rather than mailing the cash to a stranger—or to “Bob’s Honest Escrow LLC”—and praying the ticket comes back, the buyer sends $50 to a program whose address sits in **To**. When that transaction runs, every honest node executes the deployed code together: if $50 arrives, release the ticket to the buyer; if not, the buyer keeps the $50. Despite the fancy name, the contract isn’t a legal document and isn’t intelligent—it has zero common sense and strictly runs the rules that were deployed.",
      },
      {
        type: "icon-scene",
        label: "The buyer signs a $50 payment to the ticket program. The vending-machine contract runs if $50 arrived, then releases the ticket.",
        items: [
          {
            icon: "wallet",
            label: "Buyer signs payment",
            detail: "$50 → contract",
          },
          {
            icon: "bot",
            label: "Vending-machine code",
            detail: "if $50 arrived → release ticket",
          },
          {
            icon: "circle-dollar-sign",
            label: "Ticket to the buyer",
            detail: "zero middlemen",
          },
        ],
      },
      {
        type: "callout",
        title: "Key idea",
        text: "When your wallet pops up **Confirm** for a smart contract, you are not paying a person or hoping a company keeps its promise. Your wallet only signs the request; every honest node on the network runs the exact same vending-machine rules to produce the outcome.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — The path",
    title: "From transaction to execution",
    blocks: [
      {
        type: "paragraph",
        text: "Before anyone can buy midnight pretzels, two setup jobs have to happen first: someone has to bolt the vending machine to the break-room wall, and someone has to stock its coils with snacks and change. Smart contracts work the same way. First, a developer **deploys** the program once in a transaction, storing its code on the ledger and giving it a permanent **contract address**—bolting the machine to the wall. Next, users stock it by depositing ETH and USDC into that address, forming a shared **pool** the contract uses to fill trades. Only later does Alice’s transaction **call** that **To** address to ask the code to run.",
      },
      {
        type: "paragraph",
        text: "Just like pressing the button on a snack machine isn’t the same instant the bag lands in the tray, submitting a call and running the code are separate moments. When Alice creates, signs, and broadcasts her swap, the contract has **not** run yet—her call sits waiting in pending lists. **Inclusion** is when a proposer packs her call into a block; **execution** is when each node processing that block loads the contract’s code and tests its conditions. Signing never guarantees the trade fills: if her condition fails during execution, the failed call is still recorded in the block, and Alice still pays Chapter 4’s fee for making the network check it. Click through the five stages below.",
      },
      { type: "smart-contract-flow" },
      {
        type: "callout",
        title: "Same path, richer message",
        text: "Create, sign, and broadcast work just like Alice’s $22 payment from Chapter 4—whether the message asks for a token swap, a spending permission, or a record update. Signing drops your request into the slot; execution inside a block decides what happens.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — Conditions",
    title: "Conditions and execution",
    blocks: [
      {
        type: "paragraph",
        text: "Five minutes after watching Alice use the pretzel machine, Bob walks up with a single quarter, a button tied to dental floss, and his most charming smile. He mashes B4 six times. Nothing budges. You might talk a sleepy human cashier into “letting $1.95 slide just this once,” whereas a machine only speaks **if this, then that**: did the full amount arrive? Yes—release the snack. No—keep the gate shut.",
      },
      {
        type: "paragraph",
        text: "Even a basic payment in Chapter 4 hid a tiny rule: **if** Alice signed and has enough balance, **then** move $22. The pretzel machine writes that same shape in code—here, `if (paid >= 2) { dropPretzel(); }`. Insert `$2` and the condition passes, firing `dropPretzel()`. Try sneaking `$1.95` past it and every honest node runs the exact same check and keeps the gate shut—no sweet-talking wallet screen can pretend the bag dropped. Switch between **Alice · $2** and **Bob · $1.95** below and press **Buy pretzel**.",
      },
      { type: "smart-contract-if-then" },
      {
        type: "callout",
        tone: "notice",
        title: "A failed check is not a free attempt",
        text: "When `$1.95` fails the `$2` condition, `dropPretzel()` is skipped and the money stays with the sender—yet proposers and validators still did the work of including and checking the call, so the transaction is recorded and the fee is still paid.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — State",
    title: "Contract state",
    blocks: [
      {
        type: "paragraph",
        text: "Peek inside the vending machine right after Alice buys her pretzels and notice what stayed still versus what moved. The **wiring** inside the door didn’t rewrite itself—pretzels still cost $2. What changed is the **inventory**: the cash box holds $2 more, and coil B4 holds one fewer bag. Smart contracts split into those exact two halves. **Code** is the fixed wiring deployed on day one (the conditions and actions). **State** is the live scoreboard the program stores on the ledger—pool balances, spending allowances, or countdown timers. Calling a contract doesn’t rewrite its code; a passing call writes new **state**.",
      },
      {
        type: "paragraph",
        text: "Saturday at the farmers’ market, Alice trades two jars of honey for cash from a stall program. When that call succeeds, the rule `if (jarsIn >= 2) { payCash(); }` doesn’t budge a hair, while four stored balances update in lockstep: 2 jars enter the stall, $12 leaves the cash box, and Alice’s own jars and cash move the opposite way. Press **Play** below to watch the code stay unchanged while the state updates.",
      },
      { type: "smart-contract-state" },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Custody",
    title: "Smart contracts can hold assets",
    blocks: [
      {
        type: "icon-scene",
        label: "10 ETH are deposited into a time-locked vault contract, held for 10 days, and released when withdraw() is called.",
        items: [
          {
            icon: "coins",
            label: "Deposit 10 ETH",
            detail: "sent to vault address",
          },
          {
            icon: "vault",
            label: "Time-lock safe",
            detail: "locked 10 days on-chain",
          },
          {
            icon: "lock-open",
            label: "Unlock after Day 10",
            detail: "withdraw() releases ETH",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Last summer Alice, Emma, and Alex chipped into a vacation envelope and foolishly let Bob guard it in his desk drawer “until July 10.” By July 3, the cash had mysteriously transformed into a rented jet ski and a crumpled IOU reading “Good for $400ish — Bob.” Handing money to a person—or to an ordinary website—always leaves one finger on the lock.",
      },
      {
        type: "paragraph",
        text: "On a blockchain, a **contract address** can **hold assets** directly on the shared ledger, like a steel time-lock safe bolted to the town square. Swap pools, savings vaults, and **NFT** marketplaces (where an NFT is a unique ledger item and the listing contract releases it only when a buyer pays the exact asking price) keep custody in public ledger balances rather than inside a company’s private database. Funds leave **only** when a transaction passes the code’s rules and consensus agrees. If the code was deployed with zero override buttons, nobody—not even the creator—can raid it early, though some contracts **do** build in an **admin key** whose holder can change the rules.",
      },
      {
        type: "paragraph",
        text: "Below, Alice locked **10 ETH** into a 10-day vault—a voluntary contract **lockup** rule, separate from Chapter 3’s validator staking. Notice one quirky detail about smart contracts: they have no pulse and **never wake up on their own** when the clock strikes midnight. Even after 10 days pass, the ETH sits motionless inside the vault until someone sends a transaction calling the withdraw function. Try pulling a Bob with **Try to withdraw** on Day 1, then jump **10 days later** and withdraw again.",
      },
      { type: "smart-contract-vault" },
    ],
  },
  {
    type: "section",
    eyebrow: "06 — Oracles",
    title: "External data and oracles",
    blocks: [
      {
        type: "icon-scene",
        label: "Emma’s farm gauge measures 4 mm, the oracle posts 4 mm on-chain, and the drought contract pays 500 USDC.",
        items: [
          {
            icon: "sprout",
            label: "Emma’s farm gauge",
            detail: "4 mm measured off-chain",
          },
          {
            icon: "satellite",
            label: "Oracle posts reading",
            detail: "signed tx: rain = 4 mm",
          },
          {
            icon: "hand-coins",
            label: "Drought payout fires",
            detail: "4 mm < 10 mm → 500 USDC",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Imagine locking a very strict accountant inside a windowless underground bunker with zero Wi-Fi and handing them one rule: “If less than 10 mm of rain falls on Emma’s tomato farm this week, pay her $500 from the drought pool.” The accountant is great at math, yet completely blind to the sky. Someone upstairs has to drop the weekly rain reading through the mail slot—and if Bob placed a side bet on a drought and got hired as the weather messenger, he’d stand over the rain gauge holding a golf umbrella in a thunderstorm and shout down, “Four millimeters! Bone dry!”",
      },
      {
        type: "paragraph",
        text: "Blockchains live inside that exact windowless bunker. A smart contract can read balances on the ledger and the transaction that called it, yet it **cannot** reach out to check the weather, a FedEx delivery scan, or a stock price—because thousands of nodes checking the open internet a second apart might get slightly different answers and split the chain.",
      },
      {
        type: "paragraph",
        text: "Instead, contracts rely on an **oracle**: an external reporting service that brings an off-chain fact onto the ledger in a signed transaction. Once the oracle posts `4 mm` or `18 mm`, the crop-insurance contract checks `rain < 10 mm` and updates state if the rule says to pay. The contract never feels a raindrop—it only knows the number the oracle submitted. Switch between **Dry · 4 mm** and **Storm · 18 mm** below and press **Play**.",
      },
      { type: "smart-contract-oracle" },
      {
        type: "callout",
        tone: "notice",
        title: "Another dependency",
        text: "Locking the money in code still leaves you trusting the messenger at the mail slot. An oracle must stay online, accurate, and hard to rig—if its report is late or wrong, the contract still executes faithfully on what it received.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "07 — Limits",
    title: "Limitations and security",
    blocks: [
      {
        type: "paragraph",
        text: "Ever hear the joke about the programmer whose spouse said, “Go to the store and buy a carton of milk; if they have eggs, get six,” and who came home with six cartons of milk? Smart contracts are that programmer—multiplied across thousands of nodes with zero sense of humor. They execute the exact code that was deployed, **bugs and all**. If a developer accidentally writes a swap to pay out ten times too much (`2,200 USDC` instead of `220 USDC`), every honest node runs that bug right on schedule.",
      },
      {
        type: "paragraph",
        text: "Bob doesn’t even need a code bug if he can trick **you** into signing a bad permission. One Friday night he drops a glittering link in the group chat: “Free VIP Airdrop—just connect your wallet!” Alice’s popup doesn’t say “Send Bob money”; it asks, **“Allow this contract to spend your USDC?”** That **approval** is not a one-time payment—it hands Bob’s contract a standing permission slip to pull her USDC later without asking again. Confirm that for a scammer, and the contract legally empties her USDC because it has no idea Bob’s site is a trap.",
      },
      {
        type: "paragraph",
        text: "Even without scammers, rigid code cuts both ways. Many deployed contracts are impossible to edit—so if Alice locks ETH for 10 days and spots a family emergency on day 9, nobody on earth can unlock it early; conversely, if a contract **does** include an upgradeable admin key, users are trusting whoever holds that key not to pull a Bob. Add the oracle risk—where a storm drops `18 mm` of rain on the farm while a broken feed reports `4 mm` and triggers a payout anyway—and one lesson stands out: **valid execution** only means nodes followed the code, not that the result was fair or what anyone intended. Explore all four traps below.",
      },
      { type: "smart-contract-risks" },
      {
        type: "callout",
        title: "Not actually smart",
        text: "If a lockup says 10 days, the code won’t notice that day 9 feels unfair, and if an approval says “spend my USDC,” it won’t check whether Bob built the site ten minutes ago. Always read what the popup authorizes before tapping Confirm.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "08 — Challenge",
    title: "Build the rule",
    blocks: [
      {
        type: "paragraph",
        text: "Your turn to wire up the vending machine so Alice never needs Bob as a middleman. Alice is swapping `0.1 ETH` for `USDC`: pick the **condition** that checks enough ETH arrived and the **action** that sends USDC back to her, then press **Run rule**. A matching pair updates shared balances; the wrong wiring leaves state untouched.",
      },
      { type: "smart-contract-builder" },
    ],
  },
  {
    type: "section",
    eyebrow: "09 — Recap",
    title: "What the pieces add up to",
    blocks: [
      {
        type: "paragraph",
        text: "Look how far the group has come from Chapter 1, when Bob held the only notebook and a midnight pen. Giving everyone a copy exposed secret edits; Chapter 2’s hashes chained blocks together so a single nudged digit breaks the trail; Chapter 3’s consensus rules let independent peers settle on one history without crowning a new boss.",
      },
      {
        type: "paragraph",
        text: "In Chapter 4, Alice’s **$22** grocery payment became a signed message—“pay Bob $22”—stamped by her private key inside a wallet, checked by peers against her live balance, and made official inside an accepted block.",
      },
      {
        type: "paragraph",
        text: "Here in Chapter 5, Alice sends that exact same kind of signed request to a **program** on the ledger instead of a person. Every honest node loads the contract’s code, checks the `if / then` condition, and—when it passes—writes new state without trusting Bob to hold either half of the trade. And because code obeys instructions rather than good intentions, confirming a buggy rule, a 10-day lockup you regret on day 9, or a sneaky “spend my USDC” approval gets carried out with the exact same mechanical loyalty.",
      },
      {
        type: "callout",
        title: "One chapter left",
        text: "Take the quick check below to wrap up Smart Contracts. Then head into the final chapter to answer the most practical question of all: when is a shared ledger actually worth the cost—and when should you just use a normal database?",
      },
    ],
  },
];
