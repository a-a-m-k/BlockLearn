import type { ContentBlock } from "@/lib/content/blocks";

export const consensusBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — The problem of agreement",
    title: "Four notebooks, zero referees",
    blocks: [
      {
        type: "paragraph",
        text: "It is Friday night, pizza just arrived, and Bob owes Emma $15 for his half of the pie. He drops **Bob pays Emma $15** into the group chat. Emma writes it down before the cheese cools. Alice spots the message from the kitchen and adds it too. Alex’s phone is face-down on silent while he hunts for napkins, and Bob suddenly claims his Wi-Fi blinked right as he tapped send. Before anyone finishes a slice, four “identical” notebooks already disagree on how much money Bob has left.",
      },
      {
        type: "paragraph",
        text: "Even without midnight tampering, separate copies drift apart easily. Messages arrive late, phones lose signal in elevators, and—whenever Bob feels creative—two conflicting payments show up at the same time. If Alice and Emma seal that $15 onto their next page while Bob and Alex leave it off, every balance and block hash after tonight builds on two incompatible pasts.",
      },
      {
        type: "paragraph",
        text: "Back in Chapter 1, the friends fired Bob as the lone keeper and refused to put a company in the middle. Without a referee to bang a gavel, they need a rulebook fixed in advance for who may offer the next page and what counts as accepting it. That shared procedure is a **consensus protocol**: every participant runs the same rules on their own copy so separate checks still converge on one history.",
      },
      {
        type: "callout",
        title: "Hashes sound the alarm; consensus picks the winner",
        text: "Chapter 2’s fingerprints let everyone spot when two copies differ. Spotting a split, though, only tells you something went sideways—it does not choose which version the group keeps.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Proposals and validation",
    title: "How a rumor becomes shared history",
    blocks: [
      {
        type: "paragraph",
        text: "Shouting “Bob paid Emma $15!” across the table does not put ink in anyone’s notebook. Someone first packages waiting updates into a candidate **block** and offers it to the group, and every copy inspects it before anyone treats it as official. Press **Play** below as Alice proposes the page carrying Bob’s $15 payment.",
      },
      { type: "shared-history" },
      {
        type: "paragraph",
        text: "Notice the beat between the four green checkmarks and the final banner: **validation** and **acceptance** are two distinct steps. **Validation** is one copy doing its homework—checking that Bob actually authorized the $15 payment and has $15 left to spend (Chapter 4 unpacks both checks). **Acceptance** is the protocol’s decision that the proposed page now belongs to shared history. Emma’s copy can finish validating first and still be waiting on the rest of the protocol—here, all four approvals; in the next section, faster rules that need fewer votes or no roll call at all.",
      },
      {
        type: "callout",
        title: "The sender is not the proposer",
        text: "**Bob** created **Bob pays Emma $15**—he is the **sender**, and nobody is letting Bob seal his own pages alone. **Alice** has the turn to assemble this candidate block, making her the **proposer**. Then Alice, Bob, Emma, and Alex each check that block on their own copy as **validators** and **network participants**.",
      },
      {
        type: "list",
        items: [
          {
            label: "Transaction sender",
            text: "Creates and signs a single update. Writing the payment never grants the right to append the block.",
          },
          {
            label: "Block proposer",
            text: "The participant selected or authorized on this round to bundle pending records into the next proposed block.",
          },
          {
            label: "Validator",
            text: "Checks a proposed block against the protocol rules. One passed check is a local thumbs-up, not group acceptance.",
          },
          {
            label: "Network participant",
            text: "Anyone holding a copy and running the protocol—proposing on some rounds, validating on others, or simply keeping and verifying history.",
          },
        ],
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — How participants reach agreement",
    title: "From kitchen-table votes to open networks",
    blocks: [
      {
        type: "paragraph",
        text: "Requiring all four friends to say yes works for about five minutes—right up until Bob owes $15, flips his phone to airplane mode, and freezes the notebook all weekend. Engineers have designed **dozens of consensus protocols** to break deadlocks like that, each settling four practical questions: who gets a turn to propose, how everyone else checks that proposal, what makes cheating backfire, and how ties break when two valid blocks collide. Rather than memorizing every variant, let’s look at the **most popular approaches**—starting with how ordinary groups of people already make decisions.",
      },
      {
        type: "list",
        items: [
          {
            label: "Voting and quorum",
            text: "The everyday human approach: a known roster—four friends, a co-op board, a committee of banks—casts explicit votes and accepts a proposal once a set threshold is reached, such as three of four or two-thirds. Someone who is offline is not casting a “no” vote, yet their silence still leaves fewer hands available to clear the bar.",
          },
          {
            label: "Permissioned membership",
            text: "Not a separate voting formula, rather a guest list at the door. One organization or a consortium decides who is allowed into the room to validate in the first place, and those known members then typically run a quorum vote inside. Trust rests on vetting the members and how that club is governed.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Try the kitchen-table version below. With a **3-of-4 quorum**, put Bob on **Offline** (the Wi-Fi icon) while Alice, Emma, and Alex approve—Bob’s strategic nap can no longer hold the ledger hostage. Then put a second friend offline too: nobody voted to reject, yet the proposal stalls because fewer than three voices remain. Production quorum systems tune their own thresholds, vote weights, and timeout rules, yet the core idea stays this simple.",
      },
      { type: "quorum-agree" },
      {
        type: "paragraph",
        text: "Quorum voting works neatly as long as you can count the chairs around the table. Tear up the guest list on the open internet, though, and “one account, one vote” collapses before lunch: Bob could spin up five hundred free sockpuppet accounts in his pajamas and outvote the entire room by himself. Worse, why would a stranger burn time and hardware packaging blocks for people they have never met? Open networks pay the winning proposer a **block reward** of new coins plus the **fees** senders attach to their transactions.",
      },
      {
        type: "paragraph",
        text: "To be clear, **this is not a cryptocurrency course**—we are not here to watch coin prices or hype tokens. Still, public networks like **Bitcoin** and **Ethereum** had to solve that “millions of strangers, zero bouncers” puzzle in the wild, and the two intricate mechanisms they popularized are genuinely fascinating engineering.",
      },
      {
        type: "paragraph",
        text: "**Proof of Work (Bitcoin’s approach)** turns Chapter 2’s unpredictable hashes into a global lottery you can only enter by burning real electricity. To earn a shot at proposing the next block, hopefuls—called **miners**—tweak a **guess number** (a **nonce**) inside the candidate header and hash the block over and over, hoping the 64-character fingerprint lands below a strict **target** (for instance, starting with a long row of zeros). Because hashes cannot be predicted in advance, the only way to find a winner is brute-force trial and error across specialized chips. Spinning up five hundred free Bob accounts buys zero extra guesses per second—only real hardware and power buy tickets.",
      },
      {
        type: "paragraph",
        text: "Better still, that puzzle is wonderfully lopsided, like a combination padlock that takes hours to guess and one second to test. Once a miner broadcasts a winning nonce, every other node runs a single hash to confirm it works—and still checks every payment inside before accepting the block, so a cheating miner only burns their own electric bill for zero reward. That wasted-energy barrier is also what locks history down: if Bob edits an old block as in Chapter 2, he cannot re-stitch the later hashes in a blink anymore—he has to redo the entire guessing race for that block and every block after it faster than the rest of the world combined. **Bitcoin** runs this way, trading heavy energy and hardware costs for battle-tested simplicity.",
      },
      {
        type: "paragraph",
        text: "**Proof of Stake (Ethereum’s approach)** asks a natural follow-up question: why burn a small city’s worth of electricity to prove you have skin in the game when you could post a refundable security deposit instead? Rather than buying warehouse heaters that guess hashes, participants lock up real coins inside the ledger as **stake** (these networks call every staker a **validator**, a broader title that covers proposing when chosen and checking on other rounds). Splitting a hundred coins across five hundred fake Bob accounts gives Bob the exact same total stake as keeping them in one pile, so sockpuppets gain nothing—and the power bill drops by more than 99%.",
      },
      {
        type: "paragraph",
        text: "With deposits locked in, there is no hash-guessing race at all. Every round—every twelve seconds on **Ethereum**—the protocol uses weighted randomness to tap **one** validator to propose the next block while a committee of peers checks the rules. Locking up more stake buys more raffle tickets without letting the richest wallet win every turn. Where Proof of Work makes you pay the electric company **before** you propose, Proof of Stake punishes bad behavior **after**: an invalid block is simply rejected, and a validator caught signing two rival histories at once has part of their locked deposit destroyed—a penalty called **slashing**. The trade-off shifts from electricity and hardware to locked capital and much more intricate protocol rules.",
      },
      {
        type: "callout",
        title: "Not one ballot each",
        text: "Because fake online accounts are free, open protocols weigh scarce skin in the game—burned electricity or locked financial stake—where closed networks weigh vetted organizational membership. Even inside one network, proposing and checking stay separate jobs.",
      },
      {
        type: "consensus-compare",
        title: "A peek under the hood: Bitcoin vs. Ethereum",
        text: "Put those two designs side by side: **Bitcoin** makes hopefuls spend real electricity (**Proof of Work**), while **Ethereum** makes them put real collateral on the line (**Proof of Stake**). Switch tabs and play each demo to watch how a proposer gets picked.",
        proofOfWork: {
          title: "Proof of Work",
          subtitle: "Bitcoin — one block round, step by step",
          text: "Miners race through millions of guesses. Finding a valid answer earns the right to propose a block, not automatic acceptance—every other node still checks the block quickly.",
          items: [
            "**Pack a candidate page** — Alice, Bob, and Alex each bundle waiting payments into a block and drop a starting **nonce** into the header. No guest list—anyone with hardware and power can jump in.",
            "**Race through guesses** — All three hash their headers millions of times per second, bumping the nonce after every miss until **Alex** lands under the network’s **target** first.",
            "**Peers check in one hash** — Winning only earns Alex the right to propose. Alice and Bob run one quick hash to verify his answer and check every payment rule; a bad line means rejection and a wasted power bill.",
            "**Extend the chain** — Honest nodes add Alex’s checked block and he collects the reward plus fees. If another miner found a rival block at the same moment, nodes follow whichever branch stacks up more work.",
          ],
          minersTitle: "Miners are searching...",
          miners: [
            {
              name: "Alice",
              trying: "Trying hash...",
              hash: "8f2d4c19a7e30ba1",
              status: "Not solved",
              solved: false,
            },
            {
              name: "Bob",
              trying: "Trying hash...",
              hash: "3ac481290d4fe07b",
              status: "Not solved",
              solved: false,
            },
            {
              name: "Alex",
              trying: "Trying hash...",
              hash: "91bc6e2a8d15f0d3",
              status: "Solved!",
              solved: true,
            },
          ],
          result: {
            headline: "{name} found an answer",
            text: "That answer lets them propose. Other nodes still check the block.",
            waitingText: "Searching for an answer",
          },
          callout: {
            title: "Watch the counter at the bottom",
            text: "In the demo, miners burn through **12,481,204 attempts** before **Alex** hits a winning hash—yet once he shares that **nonce**, every other node checks it in a single step before the block joins shared history.",
          },
          footer: {
            attemptsLabel: "Attempts",
            attempts: 12_481_204,
            verifying: "Checking proposal...",
            status: "Proposal checked",
          },
        },
        proofOfStake: {
          title: "Proof of Stake",
          subtitle: "Ethereum — one block round, step by step",
          text: "Validators lock coins as collateral, and the protocol picks one to propose the next block—no hash-guessing race required. Selection is still separate from checking and acceptance.",
          items: [
            "**Post a security deposit** — Instead of firing up mining rigs, Alice (120), Emma (250), and Bob (80) lock coins in escrow as **stake** while they validate.",
            "**Draw one proposer** — When the twelve-second slot opens, the protocol’s weighted draw taps **Emma** to propose. Her bigger deposit bought better odds, never every turn.",
            "**Peers check the homework** — Emma broadcasts her candidate block, and Alice, Bob, and fellow validators check every payment rule inside. Winning the draw never skips verification.",
            "**Reward honesty, slash cheating** — Valid blocks earn rewards and bad ones get rejected; a validator caught signing two rival histories at once gets **slashed**, losing part of that locked deposit.",
          ],
          validatorsTitle: "Validators and their stake",
          validators: [
            { name: "Alice", stake: 120, winner: false },
            { name: "Emma", stake: 250, winner: true },
            { name: "Bob", stake: 80, winner: false },
          ],
          result: {
            headline: "{name} is selected!",
            text: "{name} may propose the next block. Others still check it.",
            waitingText: "Selecting a proposer",
          },
          callout: {
            title: "Notice who won the draw",
            text: "**Emma** holds **250 ETH**—more than twice **Alice’s** 120—and the draw picks her on this slot. More stake raises the odds; it still does not write every block. Notice the footer: **3 validators**, zero hash-guessing attempts.",
          },
          footer: {
            attemptsLabel: "Validators",
            attempts: 3,
            verifying: "Checking proposal...",
            status: "Proposal checked",
          },
        },
      },
      {
        type: "callout",
        title: "Key idea",
        text: "Consensus is how independent copies settle on one history. Only the anchor changes: accountable members in a known quorum, burned electricity in Proof of Work, or collateral at risk in Proof of Stake.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Governance",
    title: "Who gets to rewrite the rulebook?",
    blocks: [
      {
        type: "paragraph",
        text: "Having lost the 3-of-4 vote fair and square, Bob clears his throat and proposes a tiny update: “Starting tonight, anyone named Bob gets four votes.” The table laughs him down, yet Bob just stumbled onto the boundary between two very different powers. **Consensus** is how participants agree on the next block under today’s rules. **Governance** is how those rules get written or changed: who may join, who may validate, and how a software upgrade becomes official.",
      },
      {
        type: "paragraph",
        text: "On public networks like Bitcoin and Ethereum, there is no headquarters that can force an update onto everyone’s computer. Rule changes move slowly through public proposals and debates, taking effect only when independent node operators choose to run the new software.",
      },
      {
        type: "paragraph",
        text: "Compare the two private setups below. On the left, three organizations—**Harbor**, **Lab**, and **Archive**—form a consortium and share the rulebook: membership changes and protocol upgrades need joint approval, even if outside customers are allowed to read the ledger without a vote. On the right, a single **Warehouse** operator holds the master key: it decides alone who joins, who validates, and when the rules change. Copies may still check one another, yet control sits back in one pair of hands—just like the bank’s servers in Chapter 1.",
      },
      { type: "governance-split" },
      {
        type: "callout",
        title: "Rules and records are different questions",
        text: "Nodes can run a consensus check honestly while one operator still owns the power to rewrite the rulebook tomorrow. Consensus asks whether this block follows existing rules; governance asks who controls the rules themselves.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Conflicts, forks and finality",
    title: "Bob’s last $15 and the fork in the road",
    blocks: [
      {
        type: "paragraph",
        text: "Splits in the chain are not always malicious—network lag alone lets two honest proposers offer valid next blocks at almost the same moment. Of course, with Bob in the group, splits are not always innocent either. Down to his last $15 after Block 100, Bob tries a classic **double-spend**: he whispers **Bob pays Emma $15** to one side of the network for pizza and **Bob pays Alice $15** to the other side for concert snacks, hoping to walk off with both.",
      },
      {
        type: "paragraph",
        text: "Two **competing proposals** now claim to follow Block 100, splitting the chain into **conflicting histories**—a **fork**. **History A** pays Emma $15; **History B** pays Alice $15. Keeping both would spend the same $15 twice, and letting each friend keep whichever rumor reached their phone first would leave Alice and Alex on History A while Bob and Emma live on History B forever.",
      },
      {
        type: "paragraph",
        text: "To heal splits without a referee, every protocol fixes a **fork-choice rule** in advance—an objective yardstick that compares rival branches and tells every honest node which one to build on next, regardless of which message arrived first. Watch the tie-breaker settle Bob’s stunt below.",
      },
      { type: "competing-histories" },
      {
        type: "paragraph",
        text: "History A wins the comparison, so Blocks 101 through 104 stack onto History A while History B hits a dead end—Emma keeps her $15, Alice’s rival payment drops out of the record, and Bob owes Alice an awkward explanation. Which yardstick picked History A depends on the protocol:",
      },
      {
        type: "list",
        items: [
          {
            label: "Proof of Work",
            text: "Nodes extend whichever branch has accumulated more total computing work and abandon the lighter branch, as on Bitcoin.",
          },
          {
            label: "Proof of Stake",
            text: "While votes are arriving, nodes follow the branch backed by more attesting stake, as on Ethereum, before a later checkpoint locks it in.",
          },
          {
            label: "Quorum",
            text: "The proposal that clears the voting threshold continues and the rival proposal is dropped—often settling the choice immediately.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Each block stacked on top of the winning branch—Blocks 101 through 104 above—is a **confirmation**. On networks like Bitcoin, every added confirmation buries the payment deeper under computing work, making a reversal dramatically harder to afford. That safety stays probabilistic rather than absolute: a heavier rival branch remains theoretically possible, just increasingly out of reach.",
      },
      {
        type: "paragraph",
        text: "**Finality** is a stronger, point-of-no-return guarantee offered only by some protocols. Once enough stake has committed to an Ethereum checkpoint—or once a quorum threshold formally locks a block—the protocol treats that history as irreversible for honest nodes, something a confirmation count alone does not promise.",
      },
      {
        type: "paragraph",
        text: "Bob’s solo notebook failed in Chapter 1, his midnight hash-editing failed in Chapter 2, and both his airplane-mode stall and his two-faced $15 fork just hit consensus rules in Chapter 3. One mystery is still hiding in plain sight, though: when Emma’s computer checked **Bob pays Emma $15**, how did it know **Bob** actually wrote that payment—and that Alice didn’t type Bob’s name to buy herself pizza? Chapter 4 opens up a single transaction to see how wallets and digital signatures make forgery impossible.",
      },
    ],
  },
];
