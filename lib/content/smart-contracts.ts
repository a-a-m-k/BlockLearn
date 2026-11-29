import type { ContentBlock } from "@/lib/content/blocks";

export const smartContractsBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01",
    title: "What is a smart contract?",
    blocks: [
      {
        type: "paragraph",
        text: "A transaction is a request to change shared state. The last chapter followed that request through authorization and into an accepted block. Some requests transfer an asset. This one asks a **program** on the ledger to run.",
      },
      {
        type: "paragraph",
        text: "Alice holds **ETH**, Ethereum’s own coin, and wants **USDC**, a token on Ethereum that aims to stay worth $1. She cannot send ETH to a stranger and hope they send USDC back. They can keep the ETH.",
      },
      {
        type: "paragraph",
        text: "She opens a **swap** app. The confirm popup’s **To** is not a person. It is code already deployed on the blockchain: a **smart contract**. That code defines conditions and actions. Her transaction invokes one of its functions. If the trade can happen, the program takes her ETH and sends USDC to Alice. If it cannot, she keeps the ETH. The contract does not understand what she meant. It executes the rules that were deployed.",
      },
      {
        type: "icon-scene",
        label: "Alice signs. The contract runs: if ETH comes in, send USDC. USDC returns.",
        items: [
          { icon: "smartphone", label: "Alice signs" },
          {
            icon: "file-code",
            label: "Contract runs",
            detail: "if ETH in, send USDC",
          },
          { icon: "hand-coins", label: "USDC returns" },
        ],
      },
      {
        type: "callout",
        title: "Key idea",
        text: "When the wallet shows a confirm for a program, you are not paying a person. You are asking every honest node to run the same rules. The wallet only signs.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02",
    title: "From transaction to execution",
    blocks: [
      {
        type: "paragraph",
        text: "**To** is a **contract address**. Someone **deploys** the program once. That write stores the code and gives it an address. Later, other users deposit ETH and USDC into it, forming a **pool** the contract uses to settle trades. Later transactions **call** that address. A call asks the code to execute.",
      },
      {
        type: "paragraph",
        text: "Those are different moments. Alice can create, sign, and submit a transaction while the contract has not run. The call waits in pending lists. **Inclusion** is when a proposer puts the call in a block. **Execution** is when each node, processing that block, loads the code and checks its conditions. A signature does not guarantee that the swap fills. A call whose check fails is still included, and Alice still pays the fee from chapter 4.",
      },
      { type: "smart-contract-flow" },
      {
        type: "callout",
        title: "Same path, richer message",
        text: "Create, sign, and broadcast still apply. The message can be a swap, an approval, or a record update. Signing submits the request. It does not decide the result.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03",
    title: "Conditions and execution",
    blocks: [
      {
        type: "paragraph",
        text: "A simple send is already a tiny rule: if Alice signed and has enough balance, then move the amount. A swap has the same shape: if she sent enough ETH, then send USDC to Alice. That is what the confirm popup is asking her to run.",
      },
      {
        type: "paragraph",
        text: "A normal app could skip the check. Here every honest node runs it, so the wallet cannot pretend the swap went through.",
      },
      { type: "smart-contract-if-then" },
      {
        type: "callout",
        tone: "notice",
        title: "A failed check is not a free attempt",
        text: "If the condition fails, the action is skipped. The transaction can still be recorded, and the fee can still be paid.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04",
    title: "Contract state",
    blocks: [
      {
        type: "paragraph",
        text: "**Code** is the program that was deployed: the conditions and the actions. **State** is the data that program stores — pool balances, allowances, lock timers. A call does not rewrite the code. A successful call writes new state.",
      },
      {
        type: "paragraph",
        text: "Alice’s swap leaves the rule as it was. The numbers move. ETH enters the pool. USDC leaves it. Her own balances change the other way.",
      },
      { type: "smart-contract-state" },
    ],
  },
  {
    type: "section",
    eyebrow: "05",
    title: "Smart contracts can hold assets",
    blocks: [
      {
        type: "icon-scene",
        label: "10 ETH go in. The contract holds them. After 10 days they come out.",
        items: [
          { icon: "coins", label: "10 ETH in" },
          { icon: "vault", label: "Contract holds them" },
          { icon: "hourglass", label: "After 10 days" },
        ],
      },
      {
        type: "paragraph",
        text: "A contract address can **hold assets** until its rules release them. Swap pools, lockups, and NFT markets keep that value in shared balances on the chain, not in an app’s database.",
      },
      {
        type: "paragraph",
        text: "A withdrawal succeeds only if the code’s conditions pass and the network agrees on the result. If the code gives no one an override, no one person can quietly empty it. Some contracts do include an admin key. Whoever holds it can change the rules.",
      },
      {
        type: "paragraph",
        text: "Other contracts hold assets the same way. An NFT is a unique item on the ledger. Buy one on a marketplace and the listing contract moves it only if the price is met. Ownership is a ledger entry, not a row in the app’s database. A **lockup** holds coins until a set date, like the vault below. That is a contract rule, not the staking from chapter 3.",
      },
      {
        type: "paragraph",
        text: "Time passing does not wake the contract. When a lock ends, the assets stay where they are until a transaction calls the withdraw function.",
      },
      { type: "smart-contract-vault" },
    ],
  },
  {
    type: "section",
    eyebrow: "06",
    title: "External data and oracles",
    blocks: [
      {
        type: "icon-scene",
        label: "Rain is measured. The oracle reports 4 mm. The contract pays.",
        items: [
          { icon: "cloud-rain", label: "Rain measured" },
          { icon: "satellite", label: "Oracle reports", detail: "4 mm" },
          {
            icon: "hand-coins",
            label: "Contract pays",
            detail: "if rain < 10 mm",
          },
        ],
      },
      {
        type: "paragraph",
        text: "A contract can read its own state and the transaction that called it. It cannot look up the weather, whether a shipment arrived, or a stock price. Those facts live outside the chain.",
      },
      {
        type: "paragraph",
        text: "An **oracle** is an external source that brings one of those facts in. It submits the value in a transaction. The contract then evaluates its condition and updates state if the rule says so.",
      },
      {
        type: "paragraph",
        text: "A crop-insurance contract can pay a farmer when verified rainfall for the week is under 10 mm. The contract does not measure the field. It uses the reading the oracle submitted.",
      },
      { type: "smart-contract-oracle" },
      {
        type: "callout",
        tone: "notice",
        title: "Another dependency",
        text: "The oracle has to be available, correct, and hard to manipulate. If the reading is late or wrong, the contract still executes on what it received.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "07",
    title: "Limitations and security",
    blocks: [
      {
        type: "paragraph",
        text: "Contracts execute the code that was deployed, including bugs. A swap written to pay ten times too much still runs on every honest node.",
      },
      {
        type: "paragraph",
        text: "Users can authorize dangerous actions. “Allow this contract to spend your USDC” is not a payment yet. It gives the program permission to pull tokens later. Confirm that for a scam, and the code spends the tokens. It does not know it is a scam.",
      },
      {
        type: "paragraph",
        text: "After deployment, changing the logic may be difficult or impossible, depending on how the contract was designed. Where an admin key can upgrade it, users are trusting whoever holds that key.",
      },
      {
        type: "paragraph",
        text: "External data can be incorrect or manipulated. The insurance contract pays on the oracle’s number, not on the rain that actually fell. And a valid execution is not necessarily a fair or desirable outcome. The nodes did what the code said.",
      },
      { type: "smart-contract-risks" },
      {
        type: "callout",
        title: "Not actually smart",
        text: "If a lockup says withdraw after 10 days, it will not notice that day 9 feels unfair. It runs the rule and cannot tell what you meant. Read the popup before you confirm.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "08",
    title: "Build the rule",
    blocks: [
      {
        type: "paragraph",
        text: "Alice is swapping ETH for USDC. Choose the condition that checks enough ETH arrived, and the action that sends USDC to her. A matching rule should change shared balances. A mismatched rule should leave them alone.",
      },
      { type: "smart-contract-builder" },
    ],
  },
  {
    type: "section",
    title: "What the pieces add up to",
    blocks: [
      {
        type: "paragraph",
        text: "You started with Bob’s notebook and one writer. Shared copies replaced him. Hashes link the blocks so an edit shows. Consensus decides which proposed block becomes the shared history.",
      },
      {
        type: "paragraph",
        text: "Alice’s $22 is a signed message: “pay Bob $22.” A proposer packs it into a block. The other nodes check her signature and that she has enough. If they accept it, Bob receives $22.",
      },
      {
        type: "paragraph",
        text: "Her swap is that same kind of message, aimed at a program. The nodes load its code, test the condition, and — if it passes — write new balances. If she confirms a bad rule instead, an approval that lets a scam spend her tokens, or a lock the code will not open early, those nodes still carry it out. The contract only did what it was told.",
      },
      {
        type: "callout",
        title: "One chapter left",
        text: "The quick check below closes this chapter. The last chapter asks when a shared ledger is the right tool.",
      },
    ],
  },
];
