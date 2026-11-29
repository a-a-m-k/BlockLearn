import type { ContentBlock } from "@/lib/content/blocks";

export const transactionsBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — The request",
    title: "The payment before it is a line",
    blocks: [
      {
        type: "paragraph",
        text: "Alice pays Bob $22 was already a line on the page. This chapter starts before that line.",
      },
      {
        type: "paragraph",
        text: "Alice wants the shared ledger to say she paid Bob. Writing that sentence in her own notebook does nothing to Emma’s copy or to Alex’s. She has to hand the others a request they can inspect. That request is a **transaction**. The $22 is the change she is asking for. The line appears only when a block that contains the request is accepted.",
      },
      { type: "transaction-path" },
      {
        type: "paragraph",
        text: "The rest of this chapter slows that path down, starting with how she proposes the $22 and how the others know the request is hers.",
      },
      {
        type: "paragraph",
        text: "The request can ask for a different change and keep the same shape. The diagram starts with Alice’s $22. Switch it to a shipment changing hands, then to a certification going from pending to verified. The before column is the ledger now. The after column is what the ledger would say if the request is accepted.",
      },
      {
        type: "transaction-kinds",
        kinds: [
          {
            id: "payment",
            label: "Payment",
            before: [
              { label: "Alice", value: "$42" },
              { label: "Bob", value: "$0" },
            ],
            after: [
              { label: "Alice", value: "$20", delta: "-$22" },
              { label: "Bob", value: "$22", delta: "+$22" },
            ],
            lines: [
              { label: "Action", value: "Transfer value" },
              { label: "From", value: "Alice" },
              { label: "To", value: "Bob" },
              { label: "Amount", value: "$22" },
            ],
          },
          {
            id: "asset",
            label: "Asset transfer",
            before: [
              { label: "Manufacturer", value: "#SH-2048" },
              { label: "Distributor", value: "—" },
            ],
            after: [
              { label: "Manufacturer", value: "—", delta: "Released" },
              { label: "Distributor", value: "#SH-2048", delta: "Received" },
            ],
            lines: [
              { label: "Action", value: "Transfer custody" },
              { label: "Asset", value: "Shipment #SH-2048" },
              { label: "From", value: "Manufacturer" },
              { label: "To", value: "Distributor" },
            ],
          },
          {
            id: "record",
            label: "Record update",
            before: [{ label: "Certification", value: "Pending" }],
            after: [
              { label: "Certification", value: "Verified", delta: "Updated" },
            ],
            lines: [
              { label: "Action", value: "Update record" },
              { label: "Record", value: "Certification" },
              { label: "From", value: "Organization" },
              { label: "Detail", value: "Pending → Verified" },
            ],
          },
        ],
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Authorization",
    title: "How the others know it was Alice",
    blocks: [
      {
        type: "paragraph",
        text: "Emma can write “Alice pays Bob $22” on a request and pass it along. The words can match the payment on the page. The request is still Emma’s.",
      },
      {
        type: "paragraph",
        text: "Alice needs a secret the others can check without learning the secret. When she sets up the app that will make these requests, it creates a **key pair**. The **private key** stays with her. That is the secret. The **public key** is the matching half, and she can show it. Anyone can use the public key to check a proof she made with the private key. The check does not run backwards. The public key does not contain the private key.",
      },
      {
        type: "paragraph",
        text: "She uses the private key to make a **digital signature** on this exact request. The signature travels with “Alice pays Bob $22.” The private key stays where it is. Bob, Emma, and Alex check the signature with the public key. Change the amount to $23 after she signed, and the check fails. The signature shows that Alice asked for this request, and that the request in front of you is still the one she asked for.",
      },
      {
        type: "paragraph",
        text: "A valid signature could be copied. Bob could send Alice’s signed $22 a second time and collect twice. So the request also carries a counter. Her first request is number 1, the next is number 2, and a number she already used is rejected. Ethereum calls this counter a **nonce**, a different use of the word from the miners’ guess number in chapter 3.",
      },
      {
        type: "paragraph",
        text: "The app that keeps the private key and builds that request is a **wallet**. Alice opens it and sees a balance, Bob as the destination, and a Confirm button. The screen looks like a bank’s app. The $22 is on the shared ledger, the notebooks from chapter 1. The wallet reads that ledger, the way Emma reads her copy, and adds up what Alice can still spend. Confirm is her private key signing this request. Delete the app and the ledger still has her balance. Install it again with the same private key, and she can sign again.",
      },
      {
        type: "list",
        items: [
          {
            label: "Private key",
            text: "The secret in Alice’s wallet. It signs “pay Bob $22.” Emma never receives it. Without that secret, Emma cannot produce a signature that checks as Alice’s.",
          },
          {
            label: "Public key",
            text: "The half Alice can show. The others use it to check the signature on this payment. Showing it does not let them sign a different amount.",
          },
          {
            label: "Address",
            text: "A shorter public name made from the public key. The ledger tracks what Alice can spend under that name, and Bob’s address is where the $22 would be credited. Knowing the address tells you which line is hers. It is the name on the notebook, and the private key is the pen.",
          },
          {
            label: "Confirm",
            text: "The tap that signs this exact request. After the signature is sent out, the copies check it. Signing is the authorization. A block that includes the payment, accepted the way chapter 3 described, is what records it.",
          },
        ],
      },
      {
        type: "icon-scene",
        label:
          "Alice’s private key stays in her wallet. Her signature on pay Bob $22 travels. Bob, Emma, and Alex check it.",
        items: [
          { icon: "key", label: "Key stays here" },
          {
            icon: "pen-line",
            label: "Signature travels",
            detail: "pay Bob $22",
          },
          { icon: "users", label: "Others check it" },
        ],
      },
      {
        type: "callout",
        title: "Two things people call a wallet",
        text: "Some companies hold the private key and show the balance in their own app. They can freeze the account, and a forgotten password can be reset, because the secret was never only hers. **MetaMask**, common on Ethereum, and **Phantom** are the other kind. The private key stays on Alice’s device. If that key is gone and she has no backup, nobody else can sign for her.",
      },
      {
        type: "disclosure",
        summary: "Backup words (seed phrase)",
        text: "When Alice creates the wallet, the app may show a short list of words once and ask her to write them down, away from the phone. Those words rebuild the same private key on a new device. Anyone who reads the list can sign as Alice. The list is not a username, and it does not belong in a photo, an email, or a chat.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — The path",
    title: "From Alice’s confirm to the shared page",
    blocks: [
      {
        type: "paragraph",
        text: "Alice’s confirm is the start. The diagram follows the shipment so you can watch a request that is not a payment. Her $22 walks the same steps. Networks differ in how they pass requests around and what they store locally. The shape here is the common one.",
      },
      {
        type: "create-transaction",
        asset: "Shipment #SH-2048",
        action: "Transfer custody",
        from: "Manufacturer",
        to: "Distributor",
        signature: "8f3a…91c2",
        steps: [
          {
            title: "Created",
            short: "Created",
            text: "The wallet builds the request: transfer custody of shipment #SH-2048 from the manufacturer to the distributor. Nothing has been checked yet.",
          },
          {
            title: "Signed",
            short: "Signed",
            text: "The private key signs this exact request: shipment #SH-2048, the custody transfer, and the two parties. The others can see who authorized it. Signed means the sender approved those fields. The validation in the next step, and the ledger, are still ahead.",
          },
          {
            title: "Broadcast",
            short: "Broadcast",
            text: "The signed request is sent to peers, the way chapter 1 sent a new line from neighbor to neighbor. Each node can keep it in its own list of pending transactions, often called a **mempool**. Those lists are separate. Hearing the request is not the acceptance from chapter 3.",
          },
          {
            title: "Validated",
            short: "Validated",
            text: "Nodes check the signature, the format, and the rules for this action, including whether this shipment’s custody can move. For Alice, the same check asks whether she can cover $22. A request can pass and still wait for the acceptance from chapter 3.",
          },
          {
            title: "Included in an accepted block",
            short: "Included",
            text: "A **proposer**, who may be someone other than the sender, places the request in a block. Most networks let the sender attach a **fee** that the proposer collects, so higher fees tend to be picked first. The others accept that block through the process from chapter 3.",
          },
        ],
      },
      {
        type: "callout",
        title: "Signed, checked, and recorded",
        text: "Signing authorizes the request. Broadcasting shares it. Validation is the rule check. The change joins shared history when a block that includes it is accepted.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Conflicts",
    title: "Two requests, one balance",
    blocks: [
      {
        type: "paragraph",
        text: "Chapter 3 met this collision after the payments were already in competing blocks. Here it happens on the requests, before either one is in a block.",
      },
      {
        type: "paragraph",
        text: "Alice has $42. That covers one payment of $22, and it does not cover two. She signs a $22 payment to Bob and another $22 payment to Emma. Both signatures can check, because both were made with her private key. The balance can fund only one of them.",
      },
      {
        type: "conflict-transactions",
        balanceLabel: "Alice’s balance",
        balance: "$42",
        balanceValue: 42,
        attempts: [
          {
            id: "bob",
            from: "Alice",
            to: "Bob",
            amount: "$22",
            amountValue: 22,
          },
          {
            id: "emma",
            from: "Alice",
            to: "Emma",
            amount: "$22",
            amountValue: 22,
          },
        ],
        note: "The shipment collides the same way. Two signed requests can both ask to take custody of #SH-2048. Both signatures can verify. The ledger can name one custodian.",
      },
      {
        type: "paragraph",
        text: "A signature that checks shows what Alice authorized. The copies then apply the rules to the state the request would change. Whichever payment a block includes first takes $22 from her balance. The other payment now fails the balance check, so it never joins the history. The fork-choice rule from chapter 3 matters only if the two land in competing blocks.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Other changes",
    title: "The same request, a different change",
    blocks: [
      {
        type: "paragraph",
        text: "The buttons below are further changes on that same ledger. Each one still needs a signature from someone the rules allow.",
      },
      {
        type: "state-requests",
        items: [
          {
            id: "asset",
            label: "Transfer an asset",
            effect:
              "The manufacturer asks the ledger to name the distributor as custodian of shipment #SH-2048. The signature has to be theirs, the way Alice’s payment has to be signed by Alice.",
            signer: "Manufacturer",
            field: "Custodian of #SH-2048",
            before: "Manufacturer",
            after: "Distributor",
            check: "Signer is the current custodian",
          },
          {
            id: "record",
            label: "Update an ownership record",
            effect:
              "A record that names the manufacturer as owner is rewritten to name the distributor. There is no balance to add up. The check is whether this signer is allowed to rewrite this record.",
            signer: "Manufacturer",
            field: "Owner on record",
            before: "Manufacturer",
            after: "Distributor",
            check: "Signer may rewrite this record",
          },
          {
            id: "credential",
            label: "Issue or revoke a credential",
            effect:
              "Alex’s warehouse badge is valid. A later request asks the ledger to revoke it. The line that changes is whether the badge still counts, and the organization that issued it is the one that must sign.",
            signer: "Issuing organization",
            field: "Alex’s warehouse badge",
            before: "Valid",
            after: "Revoked",
            check: "Signer issued this badge",
          },
          {
            id: "vote",
            label: "Submit a governance vote",
            effect:
              "Chapter 3 separated who may change the rules from how a block is accepted. Some networks and consortiums record votes on the ledger. A vote is a transaction that records Alice’s choice on a proposal. The rules decide how much it counts, such as one per member or weighted by stake. Bitcoin and Ethereum change their rules the other way chapter 3 described.",
            signer: "Alice",
            field: "Alice’s vote on the proposal",
            before: "Not cast",
            after: "Recorded",
            check: "Signer may vote, and only once",
          },
          {
            id: "contract",
            label: "Call a smart contract",
            effect:
              "Alice’s payment names Bob. This request names a program stored on the ledger. When a block includes it, the nodes run that program and write the state it changes. That program is a smart contract.",
            signer: "Alice",
            field: "Contract state",
            before: "Before the call",
            after: "Written by the program",
            check: "Nodes run the named program",
          },
        ],
      },
      {
        type: "paragraph",
        text: "The next chapter is that last request. Alice’s $22 named a person. A smart contract is the program a transaction can name instead, and each copy runs it while processing the block that includes the call.",
      },
    ],
  },
];
