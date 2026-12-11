"use client";
import { useState } from "react";
import { Glyph } from "../../icons";
import type { Canvas } from "../../types";
import { Status } from "./Status";
import { Empty } from "./Empty";
import { ResourceIcon } from "./ResourceIcon";

export function Architecture({
  canvas,
  onSelect,
  compact = false,
}: {
  canvas: Canvas;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  const nodes = canvas.nodes.filter((n) =>
    ["service", "database", "volume", "job", "connection", "domain"].includes(
      n.type,
    ),
  );
  const mapped = nodes.map((n, i) => ({
    ...n,
    position: n.position || {
      x: 65 + (i % 3) * 330,
      y: 70 + Math.floor(i / 3) * 280,
    },
  }));
  const maxX = Math.max(1060, ...mapped.map((n) => n.position.x + 300)),
    maxY = Math.max(620, ...mapped.map((n) => n.position.y + 180));
  return (
    <div className={`in-architecture ${compact ? "compact" : ""}`}>
      <div className="in-canvas-bar">
        <span>
          <i className="in-live-dot" /> {canvas.name || "Environment"}{" "}
          <span className="in-separator">/</span> {nodes.length} resources
        </span>
        <span>
          Private network <Glyph name="shield" size={14} />
        </span>
      </div>
      {nodes.length ? (
        <div className="in-canvas-viewport">
          <div
            className="in-canvas-dimensions"
            style={{ width: maxX * zoom, height: maxY * zoom }}
          >
            <div
              className="in-canvas-stage"
              style={{ width: maxX, height: maxY, transform: `scale(${zoom})` }}
            >
              <svg
                className="in-connectors"
                width={maxX}
                height={maxY}
                aria-hidden="true"
              >
                {canvas.edges.map((edge) => {
                  const a = mapped.find((n) => n.id === edge.source),
                    b = mapped.find((n) => n.id === edge.target);
                  if (!a || !b) return null;
                  const x1 = a.position.x + 125,
                    y1 = a.position.y + 136,
                    x2 = b.position.x + 125,
                    y2 = b.position.y;
                  return (
                    <g key={edge.id}>
                      <path
                        d={`M${x1} ${y1} C${x1} ${y1 + 80},${x2} ${y2 - 80},${x2} ${y2}`}
                        className="in-edge"
                      />
                      <path
                        d={`M${x1} ${y1} C${x1} ${y1 + 80},${x2} ${y2 - 80},${x2} ${y2}`}
                        className="in-edge-flow"
                      />
                    </g>
                  );
                })}
              </svg>
              {mapped.map((node) => {
                const resource =
                  canvas.applications.find((x) => x.id === node.ref_id) ||
                  canvas.services.find((x) => x.id === node.ref_id);
                return (
                  <button
                    className={`in-node ${node.live ? "" : "staged"}`}
                    key={node.id}
                    style={{ left: node.position.x, top: node.position.y }}
                    onClick={() => onSelect(node.ref_id)}
                    aria-label={`Inspect ${node.label}`}
                  >
                    <span className="in-node-port top" />
                    <div>
                      <ResourceIcon
                        database={node.type === "database"}
                        name={node.label}
                        provider={node.sublabel.toLowerCase()}
                      />
                      <span>
                        <b>{node.label}</b>
                        <small>{node.sublabel || node.type}</small>
                      </span>
                      <Glyph name="chevron" size={15} />
                    </div>
                    <footer>
                      <Status
                        value={
                          node.staged_op
                            ? "staged"
                            : resource?.status || "active"
                        }
                      />
                      <span>
                        {node.type === "database" ? "Persistent" : "Connected"}
                      </span>
                    </footer>
                    <span className="in-node-port bottom" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <Empty
          title="A clean canvas."
          text="Add your first application or database to see how it connects."
        />
      )}
      <div className="in-canvas-tools">
        <span>Drag the scrollbar to explore</span>
        <div>
          <button
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}
          >
            <Glyph name="minus" size={16} />
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.4, z + 0.1))}
          >
            <Glyph name="plus" size={16} />
          </button>
          <button aria-label="Reset canvas zoom" onClick={() => setZoom(1)}>
            <Glyph name="focus" size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
