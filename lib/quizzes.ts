import type { ChapterSlug } from "@/lib/course";

type QuizOption = {
  id: string;
  text: string;
};

export type QuizQuestion = {
  question: string;
  options: [QuizOption, QuizOption, QuizOption];
  correctOptionId: string;
  explanation?: string;
};

export type ChapterQuiz = {
  questions: QuizQuestion[];
};

const quizzesByChapterSlug: Record<ChapterSlug, ChapterQuiz> = {
  "what-is-blockchain": {
    questions: [
      {
        question:
          "Why is Bob’s single notebook a weak design for a shared financial record?",
        options: [
          {
            id: "a",
            text: "Because paper notebooks can’t store enough who-owes-whom entries for a large group.",
          },
          {
            id: "b",
            text: "Because if Bob changes a debt or loses the notebook, nobody else has the record.",
          },
          {
            id: "c",
            text: "Because Alice, Emma, and Alex are not allowed to read Bob’s notebook.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "One person with the only notebook can change it or lose it. The group keeps the same ledger instead.",
      },
      {
        question:
          "A bank keeps its ledger on servers in several cities and only the bank may approve an entry. What is accurate?",
        options: [
          {
            id: "a",
            text: "The system is decentralized because the data is not on one machine.",
          },
          {
            id: "b",
            text: "The system is distributed, and control is still centralized.",
          },
          {
            id: "c",
            text: "The system is a public blockchain because customers can read their balance.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Distribution describes where the machines are. Decentralization describes who may decide. One operator can run many servers.",
      },
      {
        question: "How does a public blockchain differ from a private one?",
        options: [
          {
            id: "a",
            text: "Anyone may join a public network and read its ledger. A private network restricts who may participate.",
          },
          {
            id: "b",
            text: "A public blockchain stores coins, and a private blockchain stores only text.",
          },
          {
            id: "c",
            text: "A private blockchain has no nodes, because one company keeps the only copy.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "The difference is who may participate. Bitcoin is public: anyone may join and read. The friends’ shared notebooks are private: only they were invited. That is different from Bob keeping the only notebook.",
      },
      {
        question:
          "The four friends keep private copies and accept new lines together. Is their ledger a blockchain?",
        options: [
          {
            id: "a",
            text: "No. Only public networks like Bitcoin count as blockchains.",
          },
          {
            id: "b",
            text: "Yes. Shared copies with a shared acceptance rule can be a blockchain even when membership is private.",
          },
          {
            id: "c",
            text: "No. A blockchain requires one company to approve every new line.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "A blockchain here is a shared ledger with a rule for which update counts. Private membership answers who may join. It is not the same as Bob keeping the only notebook, and it is not limited to public networks.",
      },
    ],
  },
  "blocks-and-hashes": {
    questions: [
      {
        question: "Why group records into a block?",
        options: [
          { id: "a", text: "So the ledger’s history can be handled as ordered batches." },
          { id: "b", text: "So each payment is encrypted and only Alice can read it." },
          { id: "c", text: "So every blockchain is required to use the same header." },
        ],
        correctOptionId: "a",
        explanation:
          "A block is a collection of records. Protocols differ in what else they store, but the batch is what gives the history a unit to order and check.",
      },
      {
        question: "What is true of a cryptographic hash?",
        options: [
          { id: "a", text: "It encrypts the record so it can be unlocked later." },
          {
            id: "b",
            text: "The same input always yields the same fixed-length fingerprint, and a small change yields a different one.",
          },
          { id: "c", text: "Every blockchain uses SHA-256 for this fingerprint." },
        ],
        correctOptionId: "b",
        explanation:
          "Hashing is deterministic and fixed-length, and it is not encryption. SHA-256 is one example of a hash function, not a rule for every protocol.",
      },
      {
        question: "What does a previous-block reference do, where a protocol uses one?",
        options: [
          { id: "a", text: "It commits the next block to the earlier block’s hash." },
          { id: "b", text: "It stores the name of the person who was paid the most." },
          { id: "c", text: "It guarantees every network will accept this copy." },
        ],
        correctOptionId: "a",
        explanation:
          "The reference is a fingerprint of the earlier block. If that block changes, the stored reference no longer matches. Not every protocol links blocks identically.",
      },
      {
        question: "What does a Merkle root summarize?",
        options: [
          { id: "a", text: "A single hash built by pairing hashes of the records." },
          { id: "b", text: "Only the first record in the block." },
          { id: "c", text: "The consensus rule that picks the next block." },
        ],
        correctOptionId: "a",
        explanation:
          "Leaves hash the records, parents hash pairs of those hashes, and the last hash is the root. Checking one record follows its path. The exact construction varies by protocol.",
      },
      {
        question: "After an earlier block’s data changes, what is true?",
        options: [
          { id: "a", text: "Its hash changes, and later references still holding the old hash no longer match." },
          { id: "b", text: "The hash stays the same, so nobody can see the edit." },
          { id: "c", text: "The network automatically accepts the edited copy as the new history." },
        ],
        correctOptionId: "a",
        explanation:
          "The mismatch shows that this copy was edited. Rebuilding later links is a separate step, and which history the network accepts is a consensus question.",
      },
    ],
  },
  consensus: {
    questions: [
      {
        question: "Why do distributed participants need consensus?",
        options: [
          {
            id: "a",
            text: "Each one holds a copy, so they need a shared rule for which proposed update becomes the one history.",
          },
          {
            id: "b",
            text: "So that each person can keep a private history the others never see.",
          },
          {
            id: "c",
            text: "Because once the data is copied, every notebook is guaranteed to stay identical.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "Copying the ledger lets people notice a difference. It does not decide which version they will keep. A private history is the drift consensus is there to prevent. The protocol is the shared rule that turns separate checks into one history.",
      },
      {
        question:
          "What is the difference between validating a proposal and agreeing to accept it?",
        options: [
          {
            id: "a",
            text: "They are the same action. If one validator approves, the group has agreed.",
          },
          {
            id: "b",
            text: "Validation is one participant checking the rules. Acceptance is the protocol’s decision that the proposal joins shared history.",
          },
          {
            id: "c",
            text: "Acceptance means the sender created the record. Validation means the proposer was paid.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "A sender creates a record. A proposer packages it. A validator checks it. None of those jobs, alone, makes the proposal the shared history. One approval is a check, not the group’s decision, and payment is not what validation means.",
      },
      {
        question: "How does governance differ from consensus?",
        options: [
          {
            id: "a",
            text: "Governance is another name for Proof of Work.",
          },
          {
            id: "b",
            text: "Consensus decides who may change the protocol. Governance only checks the next block.",
          },
          {
            id: "c",
            text: "Consensus is how participants agree under the current rules. Governance is how those rules are kept or changed, including who may join or validate.",
          },
        ],
        correctOptionId: "c",
        explanation:
          "Consensus runs inside the rules the network already has: who may propose, how a proposal is checked, and which history is kept. Governance is the process for membership and for changing those rules. Proof of Work is one consensus design, not a name for governance. Checking one block is a consensus step, not the whole of governance.",
      },
      {
        question:
          "In Proof of Work, a miner finds a valid answer first. What has that answer earned them?",
        options: [
          {
            id: "a",
            text: "The right to propose a block. Other nodes still check it, and it is not yet shared history.",
          },
          {
            id: "b",
            text: "Automatic acceptance of their block on every honest node, with no further check.",
          },
          {
            id: "c",
            text: "A vote from every participant, counted one ballot each.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "Finding the answer is a right to propose. Other nodes still recompute and check the block. Acceptance into shared history is a later step under the protocol’s fork-choice and validation rules.",
      },
      {
        question:
          "Two valid next blocks appear: History A pays Emma, History B pays Alice, both from the same $15. What does the protocol do?",
        options: [
          {
            id: "a",
            text: "Keep both payments, because each block was proposed under the rules.",
          },
          {
            id: "b",
            text: "Apply a fork-choice rule fixed in advance, extend one branch, and leave the other behind.",
          },
          {
            id: "c",
            text: "Ask Bob which payment he meant, then rewrite both histories to match.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Both payments cannot stay: that would spend the same money twice. A fork-choice rule names one branch to extend. The other stops. Who saw which history first is not the comparison.",
      },
      {
        question:
          "How do confirmations differ from finality?",
        options: [
          {
            id: "a",
            text: "Confirmations are later blocks on the chosen branch; they make a rewrite harder but not absolutely proven. Finality is a stronger claim some protocols make after enough commitment.",
          },
          {
            id: "b",
            text: "Confirmations and finality are the same word for the moment a miner finds a nonce.",
          },
          {
            id: "c",
            text: "Finality means the sender signed. Confirmations mean the wallet showed a balance.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "Each confirmation is another block built on the branch the fork-choice rule already chose. On networks like Bitcoin that safety stays probabilistic. Finality is a separate, stronger claim—only some protocols offer it—after enough stake or quorum has committed.",
      },
    ],
  },
  transactions: {
    questions: [
      {
        question: "What is a transaction on a blockchain?",
        options: [
          {
            id: "a",
            text: "Only a payment of cryptocurrency from one wallet to another.",
          },
          {
            id: "b",
            text: "A request to change the shared ledger, which the copies check before an accepted block can record it.",
          },
          {
            id: "c",
            text: "A private note that stays on one device until the owner exports it.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Alice’s $22 is one kind of transaction. The same request can move a Millennium Falcon Lego, update a record, or ask a program to run. The copies check it, and an accepted block is what records the change.",
      },
      {
        question: "What does a wallet in this chapter actually manage?",
        options: [
          {
            id: "a",
            text: "The coins themselves. Delete the app and the balance is gone.",
          },
          {
            id: "b",
            text: "Cryptographic keys used to authorize actions. The ledger keeps the records and the state.",
          },
          {
            id: "c",
            text: "A copy of every block, and nothing else.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "The wallet holds keys and can sign a request. Addresses and balances are readings of ledger state, not objects stored inside the app. This is the private-key model the chapter teaches; not every system authorizes actions the same way.",
      },
      {
        question: "Why does a transaction include a digital signature?",
        options: [
          {
            id: "a",
            text: "So the network can check that the key holder authorized this exact request.",
          },
          {
            id: "b",
            text: "So the transaction becomes final on every node at the moment of signing.",
          },
          {
            id: "c",
            text: "So anyone with the public address can edit the request and keep the proof.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "The signature is checked with public information and fails if the signed fields change. It authorizes the request. It does not, by itself, accept the request into the ledger.",
      },
      {
        question:
          "A warehouse signs a request to hand a Millennium Falcon Lego to a store and broadcasts it. Is its holder updated for the network?",
        options: [
          {
            id: "a",
            text: "Yes. Signing and broadcasting are confirmation.",
          },
          {
            id: "b",
            text: "Not yet. Nodes still validate it, and it becomes shared history when an accepted block includes it.",
          },
          {
            id: "c",
            text: "Yes, but only on the warehouse’s own node.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Signed is not validated, and broadcast is not accepted. Inclusion in a block the network accepts is the step that records the change. That inclusion is not always immediate absolute finality.",
      },
      {
        question: "What are nodes doing when they validate a transaction?",
        options: [
          {
            id: "a",
            text: "Trusting the signature alone and writing the change into the ledger.",
          },
          {
            id: "b",
            text: "Checking authorization, format, and the rules for that action against current state.",
          },
          {
            id: "c",
            text: "Waiting until a single global mempool approves it for every node at once.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Validation applies the network’s rules. A mempool, where one exists, is a node’s own list of pending transactions it knows about — not one waiting room shared identically by everyone. Passing validation still does not guarantee inclusion.",
      },
      {
        question:
          "Alice has $42 and signs two $22 payments that would spend the same funds. A second pair of requests both try to claim the same Millennium Falcon Lego. What can the network accept?",
        options: [
          {
            id: "a",
            text: "Both payments, and both Millennium Falcon Lego transfers, because each signature verifies.",
          },
          {
            id: "b",
            text: "At most one of each conflicting pair. The rules cannot apply two incompatible updates to the same state.",
          },
          {
            id: "c",
            text: "Whichever request was typed into a wallet first, with no further check.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "A valid signature does not make a conflicting update acceptable. Two spends can overlap the same balance, and two transfers can claim the same Millennium Falcon Lego. The state rules keep one consistent result.",
      },
    ],
  },
  "smart-contracts": {
    questions: [
      {
        question:
          "Alice confirms a swap in her wallet: 0.1 ETH to a swap contract with the rule if (ethIn >= 0.1) sendUSDC(). What happens?",
        options: [
          {
            id: "a",
            text: "A support agent reviews the trade and sends USDC by hand.",
          },
          {
            id: "b",
            text: "The contract checks the condition and sends USDC automatically for everyone running the same rules.",
          },
          {
            id: "c",
            text: "Nothing—smart contracts only store text, they never change state.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Smart contracts execute predefined rules on-chain. Same signed call, same code, same result for every honest node.",
      },
      {
        question: "Why isn’t a “smart” contract actually smart?",
        options: [
          {
            id: "a",
            text: "It invents fair outcomes when the code looks unfair.",
          },
          {
            id: "b",
            text: "It only executes the deployed code—bugs and all—without understanding intent.",
          },
          {
            id: "c",
            text: "It refuses to run unless a human approves each line.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "Contracts don’t think. They run whatever was deployed. Once consensus accepts a buggy result, that history sticks.",
      },
      {
        question:
          "Alice confirms a swap whose rule is if (ethIn >= 0.1) sendUSDC(), but she sends 0.05 ETH. What does the contract do?",
        options: [
          {
            id: "a",
            text: "Sends USDC anyway, because she confirmed in her wallet.",
          },
          {
            id: "b",
            text: "Does not send USDC — the condition fails.",
          },
          {
            id: "c",
            text: "Asks a person to decide whether 0.05 is close enough.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "The rule needs 0.1 ETH or more. 0.05 is below that, so sendUSDC() does not run. The call can still be included, and Alice still pays the fee.",
      },
      {
        question:
          "A crop-insurance contract pays when the oracle reports under 10 mm of rain. Heavy rain falls, but the oracle reports 4 mm. What happens?",
        options: [
          {
            id: "a",
            text: "The contract measures the field itself and refuses to pay.",
          },
          {
            id: "b",
            text: "The nodes notice the mistake and vote to cancel the payout.",
          },
          {
            id: "c",
            text: "The contract pays, because it can only act on the value the oracle submitted.",
          },
        ],
        correctOptionId: "c",
        explanation:
          "A contract cannot see the weather. It runs its rule on the reading it received, so a wrong reading leads to a wrong payout.",
      },
      {
        question:
          "A site asks Alice to confirm “Allow this contract to spend your USDC.” What does confirming do?",
        options: [
          {
            id: "a",
            text: "It gives the contract permission to pull her USDC later, without asking again.",
          },
          {
            id: "b",
            text: "Nothing yet. No USDC can move until she signs each payment.",
          },
          {
            id: "c",
            text: "It sends a fixed amount of USDC once, and the permission ends.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "An approval is not a payment yet. It lets the contract move her tokens later. If the contract belongs to a scammer, the code spends them.",
      },
    ],
  },
  "beyond-blockchain": {
    questions: [
      {
        question:
          "Three independent clinics need one history of which lab result was released. None of them will let another clinic keep the only official copy. What fits?",
        options: [
          {
            id: "a",
            text: "A database run by one clinic, because a single writer is always the simpler system.",
          },
          {
            id: "b",
            text: "A shared ledger each clinic can verify, because no one of them should own the only history.",
          },
          {
            id: "c",
            text: "A public coin network, because a medical record is a kind of digital money.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "The clinics need a history each of them can check. A shared ledger is a fit when no participant should control the only authoritative copy.",
      },
      {
        question:
          "Why might several organizations keep copies of the same shipment record?",
        options: [
          {
            id: "a",
            text: "So each can check a proposed update instead of trusting one company’s log.",
          },
          {
            id: "b",
            text: "So the record is encrypted and only the first company can read it.",
          },
          {
            id: "c",
            text: "So the shipment moves faster than it would in one database.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "Copies exist so the other organizations can verify a proposal. A shared ledger is often slower than one company’s database, and the record is still readable by the participants.",
      },
      {
        question:
          "The three clinics share a ledger. How should they handle each patient’s lab result?",
        options: [
          {
            id: "a",
            text: "Store the result in full on the ledger. The block hash encrypts it.",
          },
          {
            id: "b",
            text: "Keep the result off the ledger and store only its fingerprint, because every copy can read what the ledger holds.",
          },
          {
            id: "c",
            text: "Store it in full. A shared ledger hides records from the other participants by default.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "A hash is not encryption, and every participant can read the shared copies. Storing a fingerprint lets the clinics check a result without putting it in front of everyone.",
      },
      {
        question:
          "What does a blockchain add, compared with one organization’s database?",
        options: [
          {
            id: "a",
            text: "Shared copies, a rule for which update counts, and the cost of coordinating the participants.",
          },
          {
            id: "b",
            text: "Faster writes, and a guarantee that every update is cheaper to store.",
          },
          {
            id: "c",
            text: "A way for one operator to skip governance and remain the only authority.",
          },
        ],
        correctOptionId: "a",
        explanation:
          "The shared copies and the acceptance rule are the point. They cost coordination, and they are slower than one operator writing a database.",
      },
      {
        question:
          "Häagen-Dazs tracks stock inside its own warehouse. Only Häagen-Dazs’s staff update the counts. Which choice fits?",
        options: [
          {
            id: "a",
            text: "A blockchain, because every inventory system should be shared with other companies.",
          },
          {
            id: "b",
            text: "A conventional database Häagen-Dazs controls, because one trusted operator already exists and the updates need to stay simple.",
          },
          {
            id: "c",
            text: "Copies run by Häagen-Dazs’s competitors, so the warehouse count cannot be changed.",
          },
        ],
        correctOptionId: "b",
        explanation:
          "One organization already writes and trusts the record. A database keeps those updates fast. A shared ledger would add participants who do not need to verify this count.",
      },
    ],
  },
};

export function getQuizByChapterSlug(slug: ChapterSlug) {
  return quizzesByChapterSlug[slug];
}
