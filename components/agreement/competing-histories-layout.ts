import { TIMELINE } from "./competing-histories-model";

export const TOTAL_SEC = TIMELINE.total / 1000;

export const VIEW_W = 400;
export const VIEW_H = 204;

export type Box = { x: number; y: number; w: number; h: number };

export const SHARED: Box = { x: 46, y: 106, w: 58, h: 50 };
export const PROPOSAL_A: Box = { x: 164, y: 44, w: 86, h: 42 };
export const PROPOSAL_B: Box = { x: 164, y: 168, w: 86, h: 42 };
export const CONFIRM_W = 34;
export const CONFIRM_H = 42;
export const CONFIRM_X = [252, 294, 336, 378] as const;
export const CONFIRM_Y = PROPOSAL_A.y;
export const BRANCH_A = { x: PROPOSAL_A.x, y: PROPOSAL_A.y };
export const BRANCH_B = { x: PROPOSAL_B.x, y: PROPOSAL_B.y };
export const PERSON_X = [50, 150, 250, 350] as const;

export function edge(box: Box, side: "left" | "right" | "top") {
  if (side === "left") return { x: box.x - box.w / 2, y: box.y };
  if (side === "right") return { x: box.x + box.w / 2, y: box.y };
  return { x: box.x, y: box.y - box.h / 2 };
}

export const SHARED_LEFT = edge(SHARED, "left");
export const SHARED_RIGHT = edge(SHARED, "right");
export const SHARED_TOP = edge(SHARED, "top");
export const A_LEFT = edge(PROPOSAL_A, "left");
export const A_RIGHT = edge(PROPOSAL_A, "right");
export const B_LEFT = edge(PROPOSAL_B, "left");

export const PATH_A = `M ${SHARED_RIGHT.x} ${SHARED_RIGHT.y} C ${SHARED_RIGHT.x + 24} ${SHARED_RIGHT.y}, ${A_LEFT.x - 20} ${A_LEFT.y}, ${A_LEFT.x} ${A_LEFT.y}`;
export const PATH_B = `M ${SHARED_RIGHT.x} ${SHARED_RIGHT.y} C ${SHARED_RIGHT.x + 24} ${SHARED_RIGHT.y}, ${B_LEFT.x - 20} ${B_LEFT.y}, ${B_LEFT.x} ${B_LEFT.y}`;
export const PATH_EXTEND = `M ${A_RIGHT.x} ${CONFIRM_Y} H ${CONFIRM_X[3] - CONFIRM_W / 2}`;

export type Status = "idle" | "playing" | "paused" | "done";
