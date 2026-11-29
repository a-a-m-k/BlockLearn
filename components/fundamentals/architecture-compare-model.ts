import type { Edge, Node } from "@xyflow/react";

export type ArchitectureId = "centralized" | "distributed" | "decentralized";

export const ICON_STROKE = 1.75;

export const ARCHITECTURES: {
  id: ArchitectureId;
  label: string;
  summary: string;
}[] = [
  {
    id: "centralized",
    label: "Centralized",
    summary:
      "Clients talk to one authority. That operator stores the official record and decides which updates are accepted. The design is simple, and the authority is a single point of failure and control.",
  },
  {
    id: "distributed",
    label: "Distributed",
    summary:
      "Several machines keep copies of the record, but they can still belong to one organization. That organization can control the system even though the data is replicated.",
  },
  {
    id: "decentralized",
    label: "Decentralized",
    summary:
      "Independent peers keep their own copies and exchange updates directly. No single participant is the central authority. Receiving an update is not the same as accepting it into the ledger.",
  },
];

export const SHORT_SUMMARY: Record<ArchitectureId, string> = {
  centralized: "A single authority receives, processes and records transactions in an official ledger.",
  distributed: "Copies sit on several machines, and one organization still controls them.",
  decentralized: "Peers exchange updates directly. No one is the central authority.",
};

export const STEPS: Record<ArchitectureId, readonly string[]> = {
  centralized: ["Alice sends", "To authority", "Authority processes", "Ledger records"],
  distributed: ["Server receives", "Copies sync", "Databases match"],
  decentralized: ["Alex broadcasts", "Neighbors get it", "Neighbors relay", "Everyone receives"],
};

export type Point = { x: number; y: number };

export const CAST: Record<ArchitectureId, Record<"alice" | "bob" | "emma" | "alex", Point>> = {
  centralized: {
    alice: { x: 179, y: 68 },
    bob: { x: 329, y: 68 },
    emma: { x: 479, y: 68 },
    alex: { x: 629, y: 68 },
  },
  distributed: {
    alice: { x: 179, y: 68 },
    bob: { x: 329, y: 68 },
    emma: { x: 479, y: 68 },
    alex: { x: 629, y: 68 },
  },
  decentralized: {
    alice: { x: 220, y: 120 },
    bob: { x: 540, y: 120 },
    emma: { x: 220, y: 360 },
    alex: { x: 540, y: 360 },
  },
};

export const SERVERS = [
  { id: "server-1", label: "Server 1", position: { x: 179, y: 280 } },
  { id: "server-2", label: "Server 2", position: { x: 375, y: 280 } },
  { id: "server-3", label: "Server 3", position: { x: 571, y: 280 } },
] as const;

export const SERVER_W = 148;
export const SERVER_H = 156;
export const ORG = { id: "org", position: { x: 375, y: 271 }, width: 604, height: 218 };
export const AUTHORITY_AT = { x: 404, y: 290 };
export const AUTHORITY_W = 168;
export const AUTHORITY_H = 168;
export const AUTH_FRAME = { id: "auth-frame", position: { x: 404, y: 282 }, width: 260, height: 220 };
export const PEER_W = 156;
export const PEER_H = 180;

export const MOBILE_AUTHORITY = { x: 176, y: 210, w: 112, h: 120 };
export const MOBILE_AUTH_FRAME = { position: { x: 176, y: 205 }, width: 168, height: 152 };
export const MOBILE_CAST: Record<ArchitectureId, Record<"alice" | "bob" | "emma" | "alex", Point>> = {
  centralized: {
    alice: { x: 64, y: 46 },
    bob: { x: 148, y: 46 },
    emma: { x: 232, y: 46 },
    alex: { x: 316, y: 46 },
  },
  distributed: {
    alice: { x: 64, y: 46 },
    bob: { x: 148, y: 46 },
    emma: { x: 232, y: 46 },
    alex: { x: 316, y: 46 },
  },
  decentralized: {
    alice: { x: 96, y: 86 },
    bob: { x: 260, y: 86 },
    emma: { x: 96, y: 240 },
    alex: { x: 260, y: 240 },
  },
};
export const MOBILE_SERVERS = [
  { id: "server-1", label: "Server 1", position: { x: 64, y: 210 } },
  { id: "server-2", label: "Server 2", position: { x: 176, y: 210 } },
  { id: "server-3", label: "Server 3", position: { x: 288, y: 210 } },
] as const;
export const MOBILE_SERVER_W = 96;
export const MOBILE_SERVER_H = 112;
export const MOBILE_ORG = { position: { x: 176, y: 203 }, width: 344, height: 150 };
export const MOBILE_PEER_W = 108;
export const MOBILE_PEER_H = 132;

/** Distance from a node center to the edge of its box, along the line toward `to`. */
export function boxGap(from: Point, to: Point, halfW: number, halfH: number, pad = 10) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  const ux = Math.abs(dx) / length;
  const uy = Math.abs(dy) / length;
  const alongX = ux < 0.001 ? Number.POSITIVE_INFINITY : halfW / ux;
  const alongY = uy < 0.001 ? Number.POSITIVE_INFINITY : halfH / uy;
  return Math.min(alongX, alongY) + pad;
}

export type Beat = {
  ms: number;
  step: number;
  status: string;
  /** Directed hops, written `from>to`. */
  travel: readonly string[];
  /** Undirected links that stay emphasized, written `a--b` in source/target order. */
  hotEdges: readonly string[];
  updated: readonly string[];
  received: readonly string[];
  /** Peers briefly marked as receiving. Separate from an accepted ledger copy. */
  highlight?: readonly string[];
  processing: boolean;
  proposing: string | null;
  /** Servers that are briefly unreachable. Copies on the others stay. */
  down?: readonly string[];
};

export const BEATS: Record<ArchitectureId, readonly Beat[]> = {
  centralized: [
    {
      ms: 900,
      step: 0,
      status: "Alice has a transaction ready for the central authority.",
      travel: [],
      hotEdges: [],
      updated: [],
      received: [],
      processing: false,
      proposing: "alice",
    },
    {
      ms: 1200,
      step: 1,
      status: "The transaction travels from Alice to that authority.",
      travel: ["alice>authority"],
      hotEdges: ["alice--authority"],
      updated: [],
      received: [],
      processing: false,
      proposing: null,
    },
    {
      ms: 900,
      step: 2,
      status: "The authority processes the incoming request.",
      travel: [],
      hotEdges: ["alice--authority"],
      updated: [],
      received: [],
      processing: true,
      proposing: null,
    },
    {
      ms: 1600,
      step: 3,
      status: "The official ledger records that accepted update.",
      travel: [],
      hotEdges: ["alice--authority"],
      updated: ["authority"],
      received: [],
      processing: false,
      proposing: null,
    },
  ],
  distributed: [
    {
      ms: 1400,
      step: 0,
      status: "One server receives the incoming update first.",
      travel: ["alice>server-1"],
      hotEdges: ["alice--server-1"],
      updated: [],
      received: [],
      processing: false,
      proposing: null,
    },
    {
      ms: 800,
      step: 0,
      status: "Server 1 stores that update on its local database.",
      travel: [],
      hotEdges: ["alice--server-1"],
      updated: ["server-1"],
      received: [],
      processing: false,
      proposing: null,
    },
    {
      ms: 1500,
      step: 1,
      status: "That update then propagates across the other servers.",
      travel: ["server-1>server-2", "server-2>server-3"],
      hotEdges: ["alice--server-1", "server-1--server-2", "server-2--server-3"],
      updated: ["server-1"],
      received: [],
      processing: false,
      proposing: null,
    },
    {
      ms: 1400,
      step: 2,
      status:
        "All three machines show Alice → Bob. Replication alone does not make them independent authorities.",
      travel: [],
      hotEdges: ["server-1--server-2", "server-2--server-3"],
      updated: ["server-1", "server-2", "server-3"],
      received: [],
      processing: false,
      proposing: null,
    },
  ],
  decentralized: [
    {
      ms: 1000,
      step: 0,
      status: "Alex broadcasts the update, but no ledger copy has accepted it yet.",
      travel: [],
      hotEdges: [],
      updated: [],
      received: [],
      highlight: ["alex"],
      processing: false,
      proposing: null,
    },
    {
      ms: 1400,
      step: 1,
      status: "The update reaches nearby peers while the other links stay quiet.",
      travel: ["alex>bob", "alex>emma"],
      hotEdges: [],
      updated: [],
      received: [],
      highlight: ["alex"],
      processing: false,
      proposing: null,
    },
    {
      ms: 800,
      step: 1,
      status: "Bob and Emma receive it, but their own ledger copies stay unchanged.",
      travel: [],
      hotEdges: [],
      updated: [],
      received: [],
      highlight: ["bob", "emma"],
      processing: false,
      proposing: null,
    },
    {
      ms: 1400,
      step: 2,
      status: "Those peers relay it onward. This is one possible route, not the only one.",
      travel: ["bob>alice", "emma>alice"],
      hotEdges: [],
      updated: [],
      received: [],
      highlight: ["bob", "emma"],
      processing: false,
      proposing: null,
    },
    {
      ms: 900,
      step: 3,
      status: "Everyone has received the update. Receiving it is not acceptance.",
      travel: [],
      hotEdges: [],
      updated: [],
      received: ["alice", "bob", "emma", "alex"],
      highlight: [],
      processing: false,
      proposing: null,
    },
    {
      ms: 2000,
      step: 3,
      status:
        "Each peer's ledger copy now shows the update. That still depends on acceptance rules.",
      travel: [],
      hotEdges: [],
      updated: ["alice", "bob", "emma", "alex"],
      received: ["alice", "bob", "emma", "alex"],
      highlight: [],
      processing: false,
      proposing: null,
    },
  ],
};

export function peerGap(from: Point, to: Point, narrow: boolean) {
  const halfW = (narrow ? MOBILE_PEER_W : PEER_W) / 2;
  const halfH = (narrow ? MOBILE_PEER_H : PEER_H) / 2;
  return boxGap(from, to, halfW, halfH, narrow ? 4 : 6);
}

/** source, target, source gap, target gap, secondary (participant spokes). */
export const LINKS: Record<ArchitectureId, readonly (readonly [string, string, number, number, boolean])[]> = {
  centralized: (["alice", "bob", "emma", "alex"] as const).map(
    (id) =>
      [
        id,
        "authority",
        boxGap(CAST.centralized[id], AUTHORITY_AT, 48, 56, 6),
        boxGap(AUTHORITY_AT, CAST.centralized[id], AUTHORITY_W / 2, AUTHORITY_H / 2),
        false,
      ] as const,
  ),
  distributed: [
    ["server-1", "server-2", boxGap(SERVERS[0].position, SERVERS[1].position, SERVER_W / 2, SERVER_H / 2), boxGap(SERVERS[1].position, SERVERS[0].position, SERVER_W / 2, SERVER_H / 2), false],
    ["server-2", "server-3", boxGap(SERVERS[1].position, SERVERS[2].position, SERVER_W / 2, SERVER_H / 2), boxGap(SERVERS[2].position, SERVERS[1].position, SERVER_W / 2, SERVER_H / 2), false],
    ["alice", "server-1", boxGap(CAST.distributed.alice, SERVERS[0].position, 48, 56, 6), boxGap(SERVERS[0].position, CAST.distributed.alice, SERVER_W / 2, SERVER_H / 2), false],
    ["bob", "server-2", boxGap(CAST.distributed.bob, SERVERS[1].position, 48, 56, 6), boxGap(SERVERS[1].position, CAST.distributed.bob, SERVER_W / 2, SERVER_H / 2), true],
    ["emma", "server-3", boxGap(CAST.distributed.emma, SERVERS[2].position, 48, 56, 6), boxGap(SERVERS[2].position, CAST.distributed.emma, SERVER_W / 2, SERVER_H / 2), true],
    ["alex", "server-3", boxGap(CAST.distributed.alex, SERVERS[2].position, 48, 56, 6), boxGap(SERVERS[2].position, CAST.distributed.alex, SERVER_W / 2, SERVER_H / 2), true],
  ],
  decentralized: (
    [
      ["alice", "bob"],
      ["alice", "emma"],
      ["bob", "alex"],
      ["emma", "alex"],
      ["alice", "alex"],
      ["bob", "emma"],
    ] as const
  ).map(
    ([a, b]) =>
      [
        a,
        b,
        peerGap(CAST.decentralized[a], CAST.decentralized[b], false),
        peerGap(CAST.decentralized[b], CAST.decentralized[a], false),
        false,
      ] as const,
  ),
};

export type PersonData = {
  name: string;
  proposing: boolean;
  received: boolean;
  updated: boolean;
  highlight: boolean;
  copy: boolean;
  quiet: boolean;
  compact: boolean;
};
export type AuthorityData = { processing: boolean; updated: boolean; compact: boolean };
export type ServerData = { label: string; updated: boolean; down: boolean; compact: boolean };
export type OrgData = { compact: boolean; label: string };
export type PacketData = {
  travel: boolean;
  reverse: boolean;
  hot: boolean;
  secondary: boolean;
  /** Marching dash. Peer links stay solid so only the moving update reads as active. */
  dash: boolean;
  /** A linked server is briefly unreachable. */
  muted: boolean;
  travelMs: number;
  paused: boolean;
  sourceGap: number;
  targetGap: number;
};

export type PersonNode = Node<PersonData, "person">;
export type AuthorityNode = Node<AuthorityData, "authority">;
export type ServerNode = Node<ServerData, "server">;
export type OrgNode = Node<OrgData, "org">;
export type PacketEdge = Edge<PacketData, "packet">;

export function peopleNodes(active: ArchitectureId, beat: Beat, narrow: boolean): PersonNode[] {
  const places = narrow ? MOBILE_CAST[active] : CAST[active];
  const peer = active === "decentralized";
  const width = peer ? (narrow ? MOBILE_PEER_W : PEER_W) : narrow ? 76 : 96;
  const height = peer ? (narrow ? MOBILE_PEER_H : PEER_H) : narrow ? 100 : 112;
  return (["alice", "bob", "emma", "alex"] as const).map((id) => ({
    id,
    type: "person",
    position: places[id],
    width,
    height,
    style: { width, height },
    data: {
      name: id.charAt(0).toUpperCase() + id.slice(1),
      proposing: beat.proposing === id,
      received: beat.received.includes(id),
      updated: beat.updated.includes(id),
      highlight: beat.highlight?.includes(id) ?? false,
      copy: peer,
      quiet: false,
      compact: narrow,
    },
    draggable: false,
    selectable: false,
    zIndex: 2,
  }));
}

export function mobileLinks(active: ArchitectureId): readonly (readonly [string, string, number, number, boolean])[] {
  if (active === "centralized") {
    const auth = { x: MOBILE_AUTHORITY.x, y: MOBILE_AUTHORITY.y };
    return (["alice", "bob", "emma", "alex"] as const).map(
      (id) =>
        [
          id,
          "authority",
          boxGap(MOBILE_CAST.centralized[id], auth, 38, 50, 4),
          boxGap(auth, MOBILE_CAST.centralized[id], MOBILE_AUTHORITY.w / 2, MOBILE_AUTHORITY.h / 2, 6),
          false,
        ] as const,
    );
  }
  if (active === "distributed") {
    const halfW = MOBILE_SERVER_W / 2;
    const halfH = MOBILE_SERVER_H / 2;
    const [first, second, third] = MOBILE_SERVERS;
    const cast = MOBILE_CAST.distributed;
    return [
      ["server-1", "server-2", boxGap(first.position, second.position, halfW, halfH, 4), boxGap(second.position, first.position, halfW, halfH, 4), false],
      ["server-2", "server-3", boxGap(second.position, third.position, halfW, halfH, 4), boxGap(third.position, second.position, halfW, halfH, 4), false],
      ["alice", "server-1", boxGap(cast.alice, first.position, 38, 50, 4), boxGap(first.position, cast.alice, halfW, halfH, 4), false],
      ["bob", "server-2", boxGap(cast.bob, second.position, 38, 50, 4), boxGap(second.position, cast.bob, halfW, halfH, 4), true],
      ["emma", "server-3", boxGap(cast.emma, third.position, 38, 50, 4), boxGap(third.position, cast.emma, halfW, halfH, 4), true],
      ["alex", "server-3", boxGap(cast.alex, third.position, 38, 50, 4), boxGap(third.position, cast.alex, halfW, halfH, 4), true],
    ];
  }
  const cast = MOBILE_CAST.decentralized;
  return (
    [
      ["alice", "bob"],
      ["alice", "emma"],
      ["bob", "alex"],
      ["emma", "alex"],
      ["alice", "alex"],
      ["bob", "emma"],
    ] as const
  ).map(
    ([a, b]) =>
      [a, b, peerGap(cast[a], cast[b], true), peerGap(cast[b], cast[a], true), false] as const,
  );
}

export function packetEdges(active: ArchitectureId, beat: Beat, paused: boolean, narrow: boolean): PacketEdge[] {
  const links = narrow ? mobileLinks(active) : LINKS[active];
  return links.map(([source, target, sourceGap, targetGap, secondary]) => {
    const id = `${source}--${target}`;
    const forward = `${source}>${target}`;
    const backward = `${target}>${source}`;
    const travelForward = beat.travel.includes(forward);
    const travelBackward = beat.travel.includes(backward);
    return {
      id,
      source,
      target,
      type: "packet",
      data: {
        travel: travelForward || travelBackward,
        reverse: travelBackward,
        hot: beat.hotEdges.includes(id),
        secondary,
        dash:
          active !== "decentralized" &&
          (secondary || ((travelForward || travelBackward) && !beat.hotEdges.includes(id))),
        muted: (beat.down?.includes(source) || beat.down?.includes(target)) === true,
        travelMs: Math.max(480, beat.ms - 80),
        paused,
        sourceGap,
        targetGap,
      },
    };
  });
}

export function graphFor(active: ArchitectureId, beat: Beat, paused: boolean, narrow: boolean) {
  const people = peopleNodes(active, beat, narrow);
  const edges = packetEdges(active, beat, paused, narrow);
  if (active === "centralized") {
    const frameBox = narrow ? MOBILE_AUTH_FRAME : AUTH_FRAME;
    const frame: OrgNode = {
      id: AUTH_FRAME.id,
      type: "org",
      position: frameBox.position,
      width: frameBox.width,
      height: frameBox.height,
      data: { compact: narrow, label: "Central authority" },
      style: { width: frameBox.width, height: frameBox.height, pointerEvents: "none" },
      draggable: false,
      selectable: false,
      zIndex: 1,
    };
    const authority: AuthorityNode = {
      id: "authority",
      type: "authority",
      position: narrow ? { x: MOBILE_AUTHORITY.x, y: MOBILE_AUTHORITY.y } : AUTHORITY_AT,
      width: narrow ? MOBILE_AUTHORITY.w : AUTHORITY_W,
      height: narrow ? MOBILE_AUTHORITY.h : AUTHORITY_H,
      style: {
        width: narrow ? MOBILE_AUTHORITY.w : AUTHORITY_W,
        height: narrow ? MOBILE_AUTHORITY.h : AUTHORITY_H,
      },
      data: {
        processing: beat.processing,
        updated: beat.updated.includes("authority"),
        compact: narrow,
      },
      draggable: false,
      selectable: false,
      zIndex: 2,
    };
    return { nodes: [frame, ...people, authority], edges };
  }
  if (active === "distributed") {
    const orgBox = narrow ? MOBILE_ORG : ORG;
    const org: OrgNode = {
      id: ORG.id,
      type: "org",
      position: orgBox.position,
      width: orgBox.width,
      height: orgBox.height,
      data: { compact: narrow, label: "One organization" },
      style: { width: orgBox.width, height: orgBox.height, pointerEvents: "none" },
      draggable: false,
      selectable: false,
      zIndex: 1,
    };
    const serverList = narrow ? MOBILE_SERVERS : SERVERS;
    const serverW = narrow ? MOBILE_SERVER_W : SERVER_W;
    const serverH = narrow ? MOBILE_SERVER_H : SERVER_H;
    const servers: ServerNode[] = serverList.map((server) => ({
      id: server.id,
      type: "server",
      position: server.position,
      width: serverW,
      height: serverH,
      style: { width: serverW, height: serverH },
      data: {
        label: server.label,
        updated: beat.updated.includes(server.id),
        down: beat.down?.includes(server.id) === true,
        compact: narrow,
      },
      draggable: false,
      selectable: false,
      zIndex: 2,
    }));
    return { nodes: [org, ...people, ...servers], edges };
  }
  return { nodes: people, edges };
}
