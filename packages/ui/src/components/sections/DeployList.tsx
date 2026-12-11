"use client";
import { Glyph } from "../../icons";
import type { Deployment } from "../../types";
import { statusTone } from "../../data/statusTone";
import { Status } from "./Status";
import { age } from "../../lib/age";
import { Empty } from "./Empty";

export function DeployList({
  items,
  onSelect,
  short = false,
}: {
  items: Deployment[];
  onSelect: (d: Deployment) => void;
  short?: boolean;
}) {
  return (
    <div className="in-deploy-list">
      {items.slice(0, short ? 4 : items.length).map((d) => (
        <button
          key={d.id}
          className="in-deploy-row"
          onClick={() => onSelect(d)}
        >
          <span className={`in-deploy-icon ${statusTone(d.status)}`}>
            <Glyph
              name={
                statusTone(d.status) === "good"
                  ? "check"
                  : statusTone(d.status) === "bad"
                    ? "close"
                    : "refresh"
              }
              size={17}
            />
          </span>
          <span className="in-deploy-summary">
            <b>
              {d.commit?.message ||
                `${d.kind.replaceAll("_", " ")} · ${d.service_name}`}
            </b>
            <small>
              {d.service_name} <span>·</span> <Glyph name="branch" size={12} />
              {d.commit?.branch || d.kind}
              {d.commit && <code>{d.commit.sha.slice(0, 7)}</code>}
            </small>
          </span>
          <Status value={d.status} />
          <span className="in-deploy-time">
            {age(d.created_at)}
            <small>
              {d.duration_ms === null
                ? "In progress"
                : `${Math.round(d.duration_ms / 1000)}s`}
            </small>
          </span>
          <Glyph name="chevron" size={16} />
        </button>
      ))}
      {!items.length && (
        <Empty
          title="Your next release starts here."
          text="Deploy a staged change and its progress will appear here."
        />
      )}
    </div>
  );
}
