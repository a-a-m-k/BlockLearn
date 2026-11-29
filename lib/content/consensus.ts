import type { ContentBlock } from "@/lib/content/blocks";

export const consensusBlocks: ContentBlock[] = [
  {
    type: "section",
    eyebrow: "01 — The problem of agreement",
    title: "Four copies, one proposed update",
    blocks: [
      {
        type: "paragraph",
        text: "Alice, Bob, Emma, and Alex each keep a copy of the same ledger. A new update is proposed: Bob pays Emma $15. The proposal can arrive on every copy. That does not, by itself, make it part of the history they share.",
      },
      {
        type: "paragraph",
        text: "Several copies create a coordination problem. If Alice adds the payment and Bob does not, the notebooks no longer describe one sequence of spends. A later update would then be built on two different pasts.",
      },
      {
        type: "paragraph",
        text: "The group needs a rule, agreed in advance, for who may propose an update and what counts as accepting it. That rule is a **consensus protocol**. It is a procedure the participants run. It is not a person in the middle who declares the official copy.",
      },
      {
        type: "paragraph",
        text: "Participants can still disagree. One copy may not have received the proposal yet. Another may see a second proposal that conflicts with the first. Honest participants can hold different views for a while. Without a rule for that case, the copies drift.",
      },
      {
        type: "callout",
        title: "Copies are not a decision",
        text: "Distributing the ledger lets everyone read it, and it lets them notice when copies differ. The previous chapter showed how a changed block can be detected. Detection shows a problem. It does not choose which version the group will keep.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "02 — Proposals and validation",
    title: "How a proposal becomes shared history",
    blocks: [
      {
        type: "paragraph",
        text: "A **block** is the package. The payment is the record inside it. Turning that package into shared history is a sequence of jobs, and they are not all done by the same person.",
      },
      { type: "shared-history" },
      {
        type: "paragraph",
        text: "The simulation separates the check from a later decision. **Validation** asks whether this proposal follows the rules. For a payment, those rules include a valid signature from the sender and enough balance to cover it. Chapter 4 shows how both are checked. **Acceptance** asks whether the protocol now treats the proposal as shared history. In this picture the update becomes shared history only after every participant shown has approved the check. That is the simplest rule. The next section shows rules that need fewer approvals, or no vote at all. One node can finish its check and still be waiting on that second decision. A competing proposal can also be the one the protocol keeps.",
      },
      {
        type: "callout",
        title: "The sender is not the proposer",
        text: "**Bob** prepared the payment: Bob pays Emma $15. He is the **sender** of that record. **Alice** is the **proposer** in this illustration: she packages that record. Bob, Emma, and Alex check it, and Alice’s copy checks it too. All four are **network participants**. Each holds a copy and follows the protocol, whether or not they propose on this round.",
      },
      {
        type: "list",
        items: [
          {
            label: "Transaction sender",
            text: "The person or system that created the record. Creating it does not grant the right to append the block.",
          },
          {
            label: "Block proposer",
            text: "The participant selected or authorized to package records into the next proposed block.",
          },
          {
            label: "Validator",
            text: "A participant who checks a proposal against the protocol rules. A passed check is not, by itself, the group’s acceptance.",
          },
          {
            label: "Network participant",
            text: "Anyone who holds a copy and runs the protocol. On another round they might propose, only validate, or only store the history.",
          },
        ],
      },
    ],
  },
  {
    type: "section",
    eyebrow: "03 — How participants reach agreement",
    title: "Different rules, different assumptions",
    blocks: [
      {
        type: "paragraph",
        text: "A consensus protocol has to answer four practical questions: who may propose, how others check that proposal, what makes a dishonest proposal costly or detectable, and what happens when two proposals conflict. The answers rest on different assumptions about trust. They are not four ways of saying “everyone casts the same vote.”",
      },
      {
        type: "paragraph",
        text: "Proposing takes work, so open networks pay for it. The proposer of an accepted block usually earns a **block reward** of new coins, plus the **fees** senders attached to their transactions. Chapter 4 shows where those fees come from.",
      },
      {
        type: "list",
        items: [
          {
            label: "Proof of Work",
            text: "Participation is open. Proposers, often called miners, spend computing work for a chance to propose. Other nodes check the result cheaply. The work is what makes the rebuild from chapter 2 expensive: an attacker who edits an old block has to redo the work for it and every block after it, faster than the rest of the network adds new ones. Bitcoin is one network that uses this. The cost is energy and machines.",
          },
          {
            label: "Proof of Stake",
            text: "Participants lock stake, and these networks call every staker a validator, a wider use of the word than the checking role above. The protocol selects one of them to propose. More stake can raise the chance. It does not mean the largest holder writes every block, and the other validators are not all doing that proposing job. A validator who signs two conflicting histories can lose stake. Ethereum is one network that uses this.",
          },
          {
            label: "Voting and quorum",
            text: "A known set of participants exchanges explicit votes. The protocol accepts a proposal when a stated threshold is met, such as a majority of a committee or two-thirds of the voting weight. Someone who is offline may still count against that threshold. The participants who vote are not always the ones who proposed.",
          },
          {
            label: "Permissioned membership",
            text: "Not a fourth way to agree, but a limit on who takes part. An operator, or a group of organizations, decides who may join and who may validate. Those known nodes then usually run a voting protocol. Trust sits in that membership and in how it is governed, not in an open race.",
          },
        ],
      },
      {
        type: "callout",
        title: "Not one ballot each",
        text: "A protocol can weigh computing work, locked stake, or organizational membership. Some participants propose. Others check or attest. Reaching a threshold is one design. It is not the definition of consensus, and validators do not all hold the same role.",
      },
      { type: "quorum-agree" },
      {
        type: "paragraph",
        text: "The simulation above is a simplified quorum among four known participants. It accepts the proposal only when at least three of the four approve. Abstaining is not a rejection, but that participant still counts against the threshold. Someone who is offline can count against a threshold the same way: absence is not an automatic rejection. Real quorum protocols differ in the threshold, in how they weight votes, and in what they do when messages are late. Reaching three approvals here is specific to this example. Proof of Work does not work this way. Proof of Stake does not reduce to this picture either.",
      },
      {
        type: "consensus-compare",
        title: "How do these two networks choose a proposer?",
        text: "An optional look at two public networks. **Bitcoin** is a Proof of Work example. **Ethereum** is a Proof of Stake example. They are separate ledgers. Each demo shows how that network offers a next block, not a second copy of Bob’s payment.",
        proofOfWork: {
          title: "Proof of Work",
          subtitle: "Bitcoin is one example — computing work decides who may propose",
          text: "Miners compete by trying many guesses. The first valid answer is a right to propose, not a finished decision. Everyone else can check that answer quickly.",
          items: [
            "**Who may propose** → Open participation. More computing work means more attempts, not a guaranteed turn.",
            "**How the update is checked** → Other nodes recompute the answer and check that the proposed block follows the rules. Checking is much cheaper than searching.",
            "**Why dishonesty is costly** → A rejected proposal has already spent electricity and machine time. The search does not become a reward.",
            "**Conflicting proposals** → Two valid answers can appear close together. Nodes follow the branch that accumulates more work. The other branch is left behind. That rule is not a vote in which every person has one ballot.",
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
            title: "What this race is showing",
            text: "Miners change a **guess number**, called a **nonce**, until the hash meets the network’s **target**. The hashes in the race are illustrative. Finding one is the right to propose. It is not yet shared history.",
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
          subtitle: "Ethereum is one example — the protocol selects a proposer",
          text: "Validators lock stake. The protocol then selects who may propose the next block. There is no computing race. Selection is not the same job as checking, and it is not acceptance.",
          items: [
            "**Who may propose** → The protocol selects one validator. More stake raises the chance. The largest stake does not win every round.",
            "**How the update is checked** → Other validators check the block against the rules. Being selected does not make the block shared history.",
            "**Why dishonesty is detectable** → A proposal that breaks the rules can be rejected. A validator who signs conflicting histories can lose stake, a penalty often called **slashing**.",
            "**Conflicting proposals** → A fork-choice rule picks one chain while votes are still arriving. On Ethereum, finality comes later, when enough stake has committed. In a given slot one validator proposes and others attest. Those are different roles.",
          ],
          validatorsTitle: "Validators and their stake",
          validators: [
            { name: "Alice", stake: 120, winner: true },
            { name: "Alex", stake: 250, winner: false },
            { name: "Bob", stake: 80, winner: false },
          ],
          result: {
            headline: "{name} is selected!",
            text: "{name} may propose the next block. Others still check it.",
            waitingText: "Selecting a proposer",
          },
          callout: {
            title: "What this selection is showing",
            text: "This run selects **Alice**. **Alex** locked more stake. More stake raises the chance, and the biggest stake still loses some rounds. The other validators are not proposing this block. They check it.",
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
        text: "Consensus is the protocol for one shared history. The security assumption changes with the design: the cost of computing work, the risk to locked stake, the honesty of a known voting set, or the membership an operator controls.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "04 — Governance",
    title: "Who makes the rules?",
    blocks: [
      {
        type: "paragraph",
        text: "**Consensus** is how participants agree while they follow the protocol they already have. **Governance** is how that protocol is maintained or changed: who may join, who may validate, who may propose a rule change, and how an upgrade becomes official.",
      },
      {
        type: "paragraph",
        text: "On many public networks, joining is open. Anyone may read the history and, if they meet the protocol’s cost, try to validate. Changing the rules is slow. Bitcoin and Ethereum have both changed their software over time, through public proposals and through which software the node operators actually run. No single office can ship an upgrade that every node must accept.",
      },
      {
        type: "paragraph",
        text: "A private network is the other end. Membership is closed, as it was for the four friends. Often one organization runs it and decides who may join, who may validate, and which version of the rules is in force. The copies can still check one another. When that one organization also decides which line counts, control is centralized again, like the bank’s computers in chapter 1.",
      },
      {
        type: "paragraph",
        text: "A consortium sits between them. Several organizations share the ledger. They agree, among themselves, who may operate a node and how a protocol change is approved. Customers of those organizations may be allowed to read. Reading does not give them a vote on the rules.",
      },
      { type: "governance-split" },
      {
        type: "callout",
        title: "Rules and records are different questions",
        text: "The copies can follow the protocol honestly and the rules can still be narrow. Governance asks who is allowed to write and change those rules. Consensus asks whether one proposal passes the rules that already exist.",
      },
    ],
  },
  {
    type: "section",
    eyebrow: "05 — Conflicts, forks and finality",
    title: "Two histories cannot both be the record",
    blocks: [
      {
        type: "paragraph",
        text: "A **competing proposal** is a second block that also claims to come next. If different participants accept different proposals, the ledger has **conflicting histories**: two sequences that share an earlier prefix and then diverge. That split is a **fork**.",
      },
      {
        type: "paragraph",
        text: "A fork is not proof that someone cheated. Messages arrive at different times. Two proposers can both be following the rules and still offer different next blocks. A fork can also be deliberate. Either way, the protocol has to name one branch to extend.",
      },
      {
        type: "paragraph",
        text: "The picture shows the deliberate kind. Bob signed two payments of the same $15 and sent them to different parts of the network. Each proposer saw only one of them. **History A** records Bob pays Emma $15. **History B** records Bob pays Alice $15. The ledger can keep one of those payments. Keeping both would record the same money spent twice.",
      },
      {
        type: "paragraph",
        text: "The choice is which branch the next block extends. A **fork-choice rule**, fixed before the fork, compares the two branches. Every participant who follows the protocol then builds on the branch that comparison selects. Alice and Alex may see History A first. Bob and Emma may see History B first. The rule still names one branch.",
      },
      { type: "competing-histories" },
      {
        type: "paragraph",
        text: "Here the rule keeps History A. Blocks 101 through 104 are built on A, so Bob pays Emma $15 stays in the record. History B stops, and Bob pays Alice $15 does not. Alice and Alex seeing A, while Bob and Emma see B, is not the comparison. The picture shows the outcome. What the rule measures depends on the protocol.",
      },
      {
        type: "list",
        items: [
          {
            label: "Proof of Work",
            text: "Nodes extend the branch that has accumulated more work. The other branch is left behind. Bitcoin uses this comparison.",
          },
          {
            label: "Proof of Stake",
            text: "While votes are still arriving, the rule follows the head with more attesting stake. Ethereum uses this comparison. A later checkpoint can become final when enough stake has committed.",
          },
          {
            label: "Quorum",
            text: "The proposal that reaches the threshold continues, and the other is dropped. That commitment can also be the moment the block is treated as final.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "**Confirmations** are the later blocks on the branch the rule already chose — 101 through 104 in the picture. On a network such as Bitcoin, each added block makes it more expensive to replace the branch underneath. People often treat a record as safer after several confirmations. That safety is probabilistic. A heavier branch can still appear.",
      },
      {
        type: "paragraph",
        text: "**Finality** is a stronger claim, and only some protocols make it. Once a block is finalized under those rules, the protocol does not expect honest participants to revert it. A confirmation count is not that proof. Ethereum’s checkpoint becomes final when enough stake has committed. A quorum protocol may treat a block as final as soon as its threshold commits.",
      },
      {
        type: "paragraph",
        text: "Independent participants can validate a proposal, follow a protocol until they share one history, and still need a separate process for who maintains the rules. The next chapter stays with the sender. It follows one payment from the moment that person creates it to the moment a block includes it. The rules in this chapter are what decide whether that block stays.",
      },
    ],
  },
];
