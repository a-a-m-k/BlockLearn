"use client";

import { useEffect, useMemo, useRef, type ComponentProps, type RefObject } from "react";
import {
  Handle,
  Position,
  ReactFlow,
  useReactFlow,
  type EdgeTypes,
  type NodeTypes,
  type Edge,
  type Node,
} from "@xyflow/react";

import { cn } from "@/lib/utils";

import "@xyflow/react/dist/style.css";

/** Invisible handles so a straight edge meets the middle of a node. */
export function CenterHandles() {
  const style = {
    left: "50%",
    top: "50%",
    width: 0,
    height: 0,
    minWidth: 0,
    minHeight: 0,
    opacity: 0,
    border: "none",
    transform: "translate(-50%, -50%)",
  };
  return (
    <>
      <Handle
        type="source"
        position={Position.Top}
        className="size-0 border-0 bg-transparent"
        style={style}
      />
      <Handle
        type="target"
        position={Position.Top}
        className="size-0 border-0 bg-transparent"
        style={style}
      />
    </>
  );
}

export function straightEdge(
  source: string,
  target: string,
  style: { stroke: string; strokeWidth: number; strokeDasharray?: string },
): Edge {
  return {
    id: `${source}-${target}`,
    source,
    target,
    type: "straight",
    style,
  };
}

type FlowFitOptions = NonNullable<ComponentProps<typeof ReactFlow>["fitViewOptions"]>;

type StaticFlowProps = {
  nodes: Node[];
  edges: Edge[];
  nodeTypes: NodeTypes;
  edgeTypes?: EdgeTypes;
  label: string;
  className?: string;
  /** Remounts the canvas so fitView runs again after the graph shape changes. */
  fitKey?: string;
  /** Pixel or percent padding around the fitted graph. Ignored when `fitViewOptions` is set. */
  fitPadding?: number;
  fitViewOptions?: FlowFitOptions;
  /** Fit again after nodes are measured and whenever the canvas changes size. */
  refit?: boolean;
  /** Remove the React Flow credit from a learner-facing canvas. */
  hideAttribution?: boolean;
  minZoom?: number;
  maxZoom?: number;
};

const DEFAULT_FIT = { padding: 0.2 } as const;

/** React Flow treats a bare number as pixels. Fractions keep the older ratio meaning. */
function fitPaddingValue(padding: number): number | `${number}%` {
  if (padding > 0 && padding < 1) return `${padding * 100}%`;
  return padding;
}

function KeepFitted({
  panelRef,
  options,
}: {
  panelRef: RefObject<HTMLDivElement | null>;
  options: FlowFitOptions;
}) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    const fit = () => {
      fitView({ duration: 0, ...options });
    };
    const frame = requestAnimationFrame(fit);
    const timers = [60, 240, 600].map((ms) => window.setTimeout(fit, ms));
    const panel = panelRef.current;
    if (!panel) {
      return () => {
        cancelAnimationFrame(frame);
        for (const timer of timers) window.clearTimeout(timer);
      };
    }
    const observer = new ResizeObserver(fit);
    observer.observe(panel);
    return () => {
      cancelAnimationFrame(frame);
      for (const timer of timers) window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [fitView, options, panelRef]);

  return null;
}

/** Fixed teaching graph: no pan, zoom, or drag. */
export function StaticFlow({
  nodes,
  edges,
  nodeTypes,
  edgeTypes,
  label,
  className,
  fitKey,
  fitPadding,
  fitViewOptions,
  refit = false,
  hideAttribution = false,
  minZoom,
  maxZoom,
}: StaticFlowProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const fit = useMemo(
    () =>
      fitViewOptions ??
      (fitPadding == null ? DEFAULT_FIT : { padding: fitPaddingValue(fitPadding) }),
    [fitPadding, fitViewOptions],
  );
  return (
    <div
      ref={panelRef}
      className={cn(
        "flow-canvas relative min-w-0 isolate",
        "[&_.react-flow__edges]:z-0 [&_.react-flow__edges_svg]:!z-0",
        "[&_.react-flow__nodes]:z-[1] [&_.react-flow__edgelabel-renderer]:z-[2]",
        className,
      )}
    >
      <ReactFlow
        key={fitKey}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={fit}
        minZoom={minZoom}
        maxZoom={maxZoom}
        proOptions={hideAttribution ? { hideAttribution: true } : undefined}
        nodeOrigin={[0.5, 0.5]}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        panOnDrag={false}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        deleteKeyCode={null}
        aria-label={label}
      >
        {refit ? <KeepFitted panelRef={panelRef} options={fit} /> : null}
      </ReactFlow>
    </div>
  );
}
