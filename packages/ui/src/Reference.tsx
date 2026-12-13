"use client";
import { useState } from "react";
import { SectionGallery } from "./SectionGallery";
import { Patterns } from "./components/ui/Patterns";
import { pages } from "./routes";
import { site } from "./site.config";
import { Button } from "./components/ui/Button";
import { Panel } from "./components/ui/Panel";
import { Badge } from "./components/ui/Badge";
import { Disclosure } from "./components/ui/Disclosure";
import { Switch } from "./components/ui/Switch";
import { Field } from "./components/ui/Field";
import { Notice } from "./components/ui/Notice";
import { Select } from "./components/ui/Select";
import { Textarea } from "./components/ui/Textarea";
import { Checkbox } from "./components/ui/Checkbox";
import { Dialog } from "./shared";
import "./reference.css";
export default function Reference({ base = "" }: { base?: string }) {
  const [open, setOpen] = useState(false),
    [enabled, setEnabled] = useState(true),
    [saved, setSaved] = useState(false);
  return (
    <main
      className="reference" data-design={site.id}
      style={{ backgroundColor: site.theme.background }}
    >
      <div className="reference-body">
        <a href={base + "/"}>← {site.name}</a>
        <h1>Component reference</h1>
        <p>
          Use the controls below to try the components shipped in this edition.
        </p>
        <Patterns
          name={site.name}
          base={base}
          items={["/", ...pages.map((page) => page.path)]}
        />
        <SectionGallery base={base} />
        <Panel title="Actions">
          <div className="ref-row">
            <Button onClick={() => setOpen(true)}>Open dialog</Button>
            <Button variant="secondary" onClick={() => setSaved(true)}>
              Show notice
            </Button>
            <Button disabled>Unavailable</Button>
            <Badge>Demo</Badge>
          </div>
          {saved && (
            <Notice onDismiss={() => setSaved(false)}>
              Preferences saved for this preview.
            </Notice>
          )}
        </Panel>
        <Panel title="Form controls">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(true);
            }}
          >
            <Field
              label="Display name"
              name="name"
              placeholder="Your name"
              required
            />
            <Select label="Density" choices={["Comfortable", "Compact"]} />
            <Textarea label="Description" rows={2} />
            <Checkbox label="Show descriptions" defaultChecked />
            <Switch
              label="Weekly digest"
              checked={enabled}
              onChange={setEnabled}
            />
            <Button type="submit">Save preview</Button>
            {saved && <span role="status">Saved in this preview.</span>}
          </form>
        </Panel>
        <Panel title="Disclosure">
          <Disclosure label="Where do the components live?">
            Import the named exports from src/ui/components/ui in the standalone
            starter. Each component accepts native properties or typed
            composition props.
          </Disclosure>
        </Panel>
        {open && (
          <Dialog title="Preview dialog" onClose={() => setOpen(false)}>
            <p>
              Press Escape or use the close control to return to the reference.
            </p>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </Dialog>
        )}
      </div>
    </main>
  );
}
