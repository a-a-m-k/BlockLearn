import type { ContentBlock } from "@/lib/content/blocks";

export const transactionsBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — The request",
    title: "Before $22 moves, somebody has to ask",
    blocks: [
      {
        type: "paragraph",
        text: "Handing a friend a crumpled $20 bill at a garage sale is pure physics: paper leaves your hand, lands in theirs, deal done. Tapping your card for a morning latte only **pretends** to be that simple—peek at your bank app five minutes later and the charge sits under “Pending” while computers behind the curtain check whether you actually have $5 and move numbers between accounts.",
      },
      {
        type: "paragraph",
        text: "Earlier chapters treated **Alice pays Bob $22** for groceries as a finished line already sitting on a notebook page. Rewind the tape five minutes: how does a new line get onto four separate notebooks in the first place? If Alice stays on her couch and scribbles “Paid Bob $22—we’re square!” in her own copy, Emma’s and Alex’s notebooks don’t budge by telepathy, and Bob certainly isn’t counting groceries as settled because Alice wrote in her own diary.",
      },
      {
        type: "paragraph",
        text: "To update a ledger that **everyone** keeps, Alice has to hand the group an inspectable slip asking every copy to make the same change: subtract $22 from Alice, add $22 to Bob. That formal request is a **transaction**. Despite the financial-sounding name, a transaction is not digital cash flying through the air—it is a **request to change shared state**, and nobody’s balance moves until peers check the rules and seal that request inside an accepted block.",
      },
      { type: "transaction-path" },
      {
        type: "paragraph",
        text: "Because the word “transaction” sounds like bank talk, people often assume blockchains only shuffle money around. Think instead of any real-world handoff where nobody wants to rely on a casual “trust me, I sent it”: a warehouse handing a sealed **Millennium Falcon Lego** to a store on a rainy loading dock, or an inspector flipping a safety certificate from **Pending** to **Verified**.",
      },
      {
        type: "paragraph",
        text: "Strip away the dollar signs and every one of those updates has the exact same shape: what the shared ledger says **before**, the **change** someone is asking for, and what every copy will say **after** once a block accepts it. Switch between Alice’s $22 grocery payment, the Millennium Falcon Lego changing hands, and a certification update below—then press **Play** to watch the request travel.",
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
              { label: "Warehouse", value: "Millennium Falcon Lego" },
              { label: "Store", value: "—" },
            ],
            after: [
              { label: "Warehouse", value: "—", delta: "Released" },
              { label: "Store", value: "Millennium Falcon Lego", delta: "Received" },
            ],
            lines: [
              { label: "Action", value: "Transfer custody" },
              { label: "Asset", value: "Millennium Falcon Lego" },
              { label: "From", value: "Warehouse" },
              { label: "To", value: "Store" },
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
    title: "Stopping Bob’s creative handwriting",
    blocks: [
      {
        type: "paragraph",
        text: "The instant Bob hears that a transaction is “just a request passed to the group,” his eyes light up. Two minutes later a paper napkin lands on the table in suspiciously familiar handwriting: **“Alice pays Bob $22 — totally approved by Alice!”** The math works—Alice really does have $42—yet obviously Bob wrote the note himself.",
      },
      {
        type: "paragraph",
        text: "In everyday life we fight forgery with ink signatures on paper checks, which anyone with tracing paper and ten spare minutes can imitate—and on a computer, copy-pasting an image of someone’s signature takes half a second. A normal website password fails even faster: if Alice typed her secret password onto the payment slip so Bob, Emma, and Alex could verify it was really her, all three friends would now **know** her password and could spend the rest of her balance before dessert.",
      },
      {
        type: "paragraph",
        text: "Alice needs a secret that everyone can **test** without ever **seeing**. When she sets up her app, it creates a mathematical **key pair**. Her **private key** stays hidden on her device, like a custom wax-seal stamp that never leaves her pocket. Its matching partner, the **public key**, is safe to hand out to the whole room. Anyone can use Alice’s public key to verify a proof stamped by her private key, yet the math refuses to run in reverse: staring at her public key gives Bob zero way to reconstruct the private key.",
      },
      {
        type: "paragraph",
        text: "When Alice approves **Alice pays Bob $22**, her private key produces a **digital signature** calculated from both her secret key and every character of this exact request. Unlike a pen autograph that looks the same on every check, this signature is custom-locked to those exact words. If Bob intercepts the signed request and nudges `$22` up to `$23`, the public-key check fails immediately on Emma’s and Alex’s copies. A valid signature proves two facts at once: **Alice** authorized this request, and **nothing inside it changed** along the way.",
      },
      {
        type: "paragraph",
        text: "Never one to quit early, Bob tries Plan B: “Fine, I won’t touch a single digit—I’ll just photocopy Alice’s genuine signed $22 slip and submit the exact copy again tomorrow to get paid twice!” Banks block that trick on mobile check deposits by printing a check number in the corner (#101, #102, #103). Blockchains attach the same kind of sequential counter: Alice’s first request is #1, her next is #2, and any number her account already used gets rejected on sight. Ethereum calls this per-account counter a **nonce**—the same vocabulary word miners used for their header guess number in Chapter 3, doing a completely different job here so Bob’s photocopy bounces.",
      },
      {
        type: "paragraph",
        text: "Nobody computes elliptic-curve math on the back of a receipt, so an app called a **wallet** manages the keys behind a clean screen showing Alice’s balance, Bob as the recipient, and a **Confirm** button. Here is the twist hidden in that everyday name: unlike a leather billfold, **a blockchain wallet holds zero coins**. Every dollar or token lives on the shared ledger from Chapter 1. The wallet is really a **keychain with a window**: it reads the public ledger to add up what Alice can spend and uses her private key when she taps Confirm. Drop the phone in a puddle or delete the app, and Alice’s balance is still sitting safely on the ledger; load that same private key onto a new phone, and she can sign again.",
      },
      {
        type: "list",
        items: [
          {
            label: "Private key",
            text: "The secret locked inside Alice’s wallet that signs “pay Bob $22.” Nobody else ever sees it—without it, Bob and Emma cannot forge a signature that passes as Alice’s.",
          },
          {
            label: "Public key",
            text: "The shareable half of the pair. Peers use it to verify Alice’s signature on a request, and seeing it gives them zero power to sign a new payment on her behalf.",
          },
          {
            label: "Address",
            text: "A shorter public account label derived from the public key—like an email address or IBAN on the shared notebook. Everyone can look up an address’s balance or send funds to it; only the matching private key can spend from it.",
          },
          {
            label: "Confirm",
            text: "The tap where Alice’s private key signs this exact request. Signing authorizes the proposal; an accepted block from Chapter 3 is still what makes it official.",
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
        title: "Two very different things people call a wallet",
        text: "Log into a big exchange app and it works like a hotel coat check: the **company** holds the private key, shows your balance on its own screen, can reset a forgotten password—and can also freeze your account, because the key was never solely yours. Apps like **MetaMask** (popular on Ethereum) and **Phantom** hand you the actual house keys: the private key stays on Alice’s device, nobody can lock her out, and if she loses that key without a backup, no support desk on earth can sign for her.",
      },
      {
        type: "disclosure",
        summary: "Backup words (seed phrase)",
        text: "When Alice creates a self-custody wallet, the app typically shows 12 or 24 ordinary words once and begs her to write them on paper offline. Those words are not a password—they are the master recipe that regenerates her exact private key on a replacement phone. Anyone who glimpses that list can sign as Alice, which is why it never belongs in a screenshot, cloud note, email, or “helpful” support chat.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — The path",
    title: "Five stops from Confirm to shared history",
    blocks: [
      {
        type: "paragraph",
        text: "Tapping **Confirm** on Alice’s phone is not the finish line—it is the starting gun. Her signed “pay Bob $22” still has to travel, get checked, and land in a block before Bob can treat the groceries as paid. Click **Next step** below and walk Alice’s payment through those five stops.",
      },
      {
        type: "create-transaction",
        asset: "$22",
        action: "Transfer value",
        from: "Alice",
        to: "Bob",
        signature: "8f3a…91c2",
        steps: [
          {
            title: "Created",
            short: "Created",
            text: "Alice’s wallet drafts the request: pay Bob $22. Right now it is just an unsigned form on her phone—nothing has been checked or shared.",
          },
          {
            title: "Signed",
            short: "Signed",
            text: "Alice’s private key stamps signature 8f3a…91c2 onto these exact fields: pay Bob $22. Signing proves she approved this request; rule checks and ledger acceptance are still ahead.",
          },
          {
            title: "Broadcast",
            short: "Broadcast",
            text: "The signed request hops from peer to peer, the way Chapter 1 passed updates across friends. Each node that hears it parks it in its own local waiting list of pending transactions—often called a **mempool**. Those waiting lists are separate clipboards, not one global room, and sitting in a mempool is not acceptance.",
          },
          {
            title: "Validated",
            short: "Validated",
            text: "Each node inspects the signature, the message format, and the balance rule—checking that Alice still has $22 to spend. Passing validation earns a green check locally while the request still waits for a block.",
          },
          {
            title: "Included in an accepted block",
            short: "Included",
            text: "A **proposer**—usually someone other than Alice—packs waiting requests into a candidate block. Because block space is limited like seats on a rush-hour train, public networks let senders attach a **fee** that the proposer keeps, so higher fees tend to board first. Once peers accept that block through Chapter 3’s consensus rules, Bob’s balance officially goes up.",
          },
        ],
      },
      {
        type: "callout",
        title: "Signed, checked, and recorded are separate moments",
        text: "**Signing** proves who asked. **Broadcasting** spreads the rumor to peers’ local mempools. **Validation** checks the rulebook against current state. Only **inclusion in an accepted block** writes the change into shared history.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Conflicts",
    title: "Two real signatures, one $42 balance",
    blocks: [
      {
        type: "paragraph",
        text: "Back in Chapter 3, we caught a double-spend after rival payments had already landed in two competing blocks. Collisions usually start much earlier—right on the requests themselves, before either one makes it onto a page. Picture having **$42** in your checking account on Saturday morning and writing two genuine **$22** paper checks: one to the grocery store and one to the pizza shop. Inspect either check alone and nothing looks forged—it is your real signature, and $22 fits comfortably under $42. Hand both to the teller together, though, and $44 refuses to squeeze out of $42.",
      },
      {
        type: "paragraph",
        text: "Watch what happens when Alice tries that exact move—accidentally or otherwise—from a **$42** balance, signing **$22 to Bob** and **$22 to Emma**. Both signatures come straight from Alice’s private key, so both pass signature verification with flying colors. Step through the check below to see where the rules draw the line.",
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
        note: "The same idea shows up with the Millennium Falcon Lego: two signed requests can both try to claim it, and the ledger can still accept only one.",
      },
      {
        type: "paragraph",
        text: "A valid signature only proves **what Alice asked for**; nodes still test every request against the live state it wants to change. Whichever $22 payment lands in an accepted block first trims Alice’s balance down to **$20**. When nodes check the remaining $22 request against that updated $20 balance, it fails the math on the spot and gets tossed out—no chain fork required. Chapter 3’s fork-choice rule only steps in on the rarer occasion where two proposers seal the rival payments into competing blocks at the same time.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Other changes",
    title: "PS5s, five alpacas, and banned karaoke",
    blocks: [
      {
        type: "paragraph",
        text: "Once you see a transaction as a **signed slip asking every copy to update one line under agreed rules**, you realize the ledger could not care less whether that line tracks $22, a game console, or farm animals. Anytime people refuse to rely on “Bob swore it’s mine now,” the exact same pattern works: someone authorized signs, every copy checks who is allowed to touch that line, and the record flips.",
      },
      {
        type: "paragraph",
        text: "Click through the five very serious emergencies below—rescuing the group PlayStation 5, re-homing five impulse-bought alpacas, cutting off a dangerous karaoke microphone, voting Bob’s skinny jeans into the donation bin, and finally voting pineapple off the pizza.",
      },
      {
        type: "state-requests",
        items: [
          {
            id: "asset",
            label: "Pass on the group PlayStation 5",
            effect:
              "Alex borrowed the group’s PlayStation 5 “just for Tuesday” four months ago. To hand custody over to Emma, Alex himself has to sign—Bob cannot sign the console onto his own couch while Alex is mid-boss-fight.",
            signer: "Alex",
            field: "Current PS5 babysitter",
            before: "Alex",
            after: "Emma",
            check: "Signer holds the PS5 right now",
          },
          {
            id: "record",
            label: "Put 5 alpacas in Bob’s name",
            effect:
              "Emma impulse-bought five fluffy alpacas at a county fair, remembered she lives in a third-floor walk-up, and signed the herd over to Bob. Zero coins move here—nodes only check that today’s listed alpaca owner signed the deed.",
            signer: "Emma",
            field: "Registered owner of 5 alpacas",
            before: "Emma",
            after: "Bob",
            check: "Signer owns the alpacas on record",
          },
          {
            id: "credential",
            label: "Revoke Bob’s VIP karaoke pass",
            effect:
              "After Bob’s 14-minute solo encore of “My Heart Will Go On,” the lounge submits a signed request canceling his VIP mic badge. Bob can mash Confirm on his own phone until sunrise—only the club that issued the pass may revoke it.",
            signer: "Karaoke club",
            field: "Bob’s unlimited-mic VIP pass",
            before: "Valid",
            after: "Revoked",
            check: "Signer issued this VIP pass",
          },
          {
            id: "vote",
            label: "Should we throw out Bob’s skinny jeans?",
            effect:
              "Alice and Emma have had enough of Bob’s 2012 skinny jeans. They propose a group vote to retire them forever. Bob votes NO, obviously. Alice and Emma vote YES. The majority wins: the jeans are officially sentenced to the donation bin.",
            signer: "Alice",
            field: "Bob’s skinny jeans",
            before: "Still in the closet",
            after: "Donation bin",
            check: "Majority of Alice, Bob, and Emma",
            note: "2 YES, 1 NO — majority rules.",
          },
          {
            id: "cashier",
            label: "Call a smart contract (pineapple vote)",
            effect:
              "Alice, Bob, and Emma each call the pizza program and vote NO. Every node runs the same code: it files the ballots, then returns without reading them. The person who wrote the contract loves pineapple on pizza, so the topping line was fixed to “on” at deploy, and a unanimous NO cannot move it.",
            signer: "Alice",
            field: "Pineapple on pizza",
            before: "Up for a vote",
            after: "Still on",
            check: "vote() saves every NO, then skips it",
            note: "Alice NO, Bob NO, Emma NO. The author likes pineapple.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "The jeans vote is majority rule on shared state: Alice’s signed proposal asks every copy to tally YES and NO, then flip the closet line only if the group clears the bar. The last button looks like the same kind of vote. Alice, Bob, and Emma all call a **smart contract**—a program on the ledger every honest node runs together—and vote NO on pineapple. The code takes every ballot and ignores it, because the person who wrote the contract loves pineapple on pizza. The button label is a promise; the deployed rules are the outcome. Chapter 5 opens that machine up.",
      },
    ],
  },
];
