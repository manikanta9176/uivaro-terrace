"use client";
import { useState, useCallback } from "react";
import { Tabs } from "./Tabs";
import { Sheet } from "./Sheet";
import { CommandMenu } from "./CommandMenu";
import { DataTable } from "./DataTable";
import { Avatar } from "./Avatar";
import { Progress } from "./Progress";
import { RadioGroup } from "./RadioGroup";
import { Range } from "./Range";
import { Toast } from "./Toast";
import { Popover } from "./Popover";
import { Tooltip } from "./Tooltip";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "./Skeleton";
import { Alert } from "./Alert";
import { Separator } from "./Separator";
import { Timeline } from "./Timeline";
import { FileField } from "./FileField";
import { Breadcrumb } from "./Breadcrumb";
import "./kit.css";
export function Patterns({
  name,
  items,
  base = "",
}: {
  name: string;
  items: string[];
  base?: string;
}) {
  const [surface, setSurface] = useState(""),
    [density, setDensity] = useState("Comfortable"),
    [amount, setAmount] = useState(60),
    [file, setFile] = useState(""),
    [toast, notify] = useState(""),
    [state, setState] = useState("Ready");
  const dismiss = useCallback(() => notify(""), []);
  const controls = (
    <>
      <p>
        Try a different layout density or inspect a file before attaching it.
      </p>
      <RadioGroup
        label="Row density"
        choices={["Compact", "Comfortable"]}
        value={density}
        onChange={setDensity}
      />
      <Range label="Preview scale" value={amount} onChange={setAmount} />
      <Progress label="Current scale" value={amount} />
      <FileField
        label="Select a local image"
        accept="image/*"
        onChange={(f) => setFile(f?.name || "")}
      />
      {file && <p role="status">{file} · local preview only</p>}
    </>
  );
  const records = (
    <>
      <div className="ux-row">
        <Avatar name={name} />
        <strong>{name} pages</strong>
      </div>
      <DataTable
        caption="Page directory"
        columns={["Page", "Type"]}
        rows={items.map((i) => [
          i,
          i.startsWith("/auth")
            ? "Authentication"
            : i.startsWith("/account")
              ? "Account"
              : "Website",
        ])}
        pageSize={density === "Compact" ? 6 : 3}
      />
    </>
  );
  const actions = (
    <>
      <div className="ux-row">
        {["Command menu", "Side panel", "Bottom drawer"].map((k) => (
          <button
            type="button"
            className="ux-btn"
            key={k}
            onClick={e => { e.currentTarget.focus(); setSurface(k); }}
          >
            {k}
          </button>
        ))}
        <Popover label="Usage notes">
          <strong>{name} source</strong>
          <p>
            Import an individual module from components/ui. Its props control
            data and state.
          </p>
        </Popover>
        <Tooltip
          label="Keyboard help"
          tip="Use arrow keys within a tab list or selector."
        />
      </div>
      <Separator />
      <Breadcrumb
        items={[{ label: name, href: base + "/" }, { label: "Components" }]}
      />
    </>
  );
  const states = (
    <>
      <RadioGroup
        label="Preview state"
        choices={["Ready", "Loading", "Empty", "Error"]}
        value={state}
        onChange={setState}
      />
      {state === "Loading" ? (
        <Skeleton label="Loading page directory" />
      ) : state === "Empty" ? (
        <EmptyState
          title="No pages selected"
          description="Choose a different state to preview the directory."
        />
      ) : state === "Error" ? (
        <Alert title="Preview unavailable" severity="error">
          This example shows how a failed operation is reported.
        </Alert>
      ) : (
        <Timeline
          entries={[
            {
              title: "Source included",
              detail: "Typed components are part of the project.",
            },
            {
              title: "Ready to customize",
              detail: "Adjust the theme tokens and supply your own data.",
            },
          ]}
        />
      )}
      <button
        type="button"
        className="ux-btn"
        onClick={() => notify("Notification preview delivered.")}
      >
        Preview toast
      </button>
    </>
  );
  return (
    <section className="ux-kit">
      <h2>Interaction patterns</h2>
      <Tabs
        label="Pattern families"
        tabs={[
          { name: "Navigation", content: actions },
          { name: "Data display", content: records },
          { name: "Inputs", content: controls },
          { name: "Feedback", content: states },
        ]}
      />
      {surface === "Command menu" ? (
        <CommandMenu
          actions={items.map((i) => ({
            label: i,
            run: () => location.assign(base + i),
          }))}
          onClose={() => setSurface("")}
        />
      ) : (
        surface && (
          <Sheet
            title={surface}
            side={surface === "Bottom drawer" ? "bottom" : "right"}
            onClose={() => setSurface("")}
          >
            {controls}
          </Sheet>
        )
      )}
      {toast && <Toast message={toast} onDismiss={dismiss} />}
    </section>
  );
}
