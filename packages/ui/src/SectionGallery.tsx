"use client";
import { useState } from "react";
import { site } from "./site.config";
import { pages } from "./routes";
import { Tabs } from "./components/ui/Tabs";
import { DropdownMenu } from "./components/ui/DropdownMenu";
import { Accordion } from "./components/ui/Accordion";
import { NavigationMenu } from "./components/ui/NavigationMenu";
import { AnnouncementBar } from "./components/sections/AnnouncementBar";
import { FeatureGrid } from "./components/sections/FeatureGrid";
import { Hero } from "./components/sections/Hero";
import { Comparison } from "./components/sections/Comparison";
import { PricingSection } from "./components/sections/PricingSection";
import { Newsletter } from "./components/sections/Newsletter";
import { MetricChart } from "./components/sections/MetricChart";
import { Notifications } from "./components/sections/Notifications";
import { FilterPanel } from "./components/sections/FilterPanel";
import "./components/sections/sections.css";

export function SectionGallery({ base }: { base: string }) {
  const [subscribed, setSubscribed] = useState(false);
  const [plan, setPlan] = useState("");
  const [message, setMessage] = useState("");
  const [example, setExample] = useState(false);
  const links = pages
    .filter((p) => p.group === "business")
    .map((p) => ({
      title: p.title,
      description: p.description,
      href: base + p.path,
    }));
  const dashboard = site.backend === "dflow" || site.id === "console";
  const groups = ["business", "auth", "account", "legal", "public"];
  const counts = groups.map((group) => ({
    label:
      group === "business"
        ? "Site"
        : group === "account"
          ? "Profile"
          : group[0].toUpperCase() + group.slice(1),
    value: pages.filter((p) => p.group === group).length,
  }));
  const snippet =
    '<Hero headline="' +
    site.name +
    '" description="Welcome" action={<a href="/">Home</a>} />';
  const layout = (
    <>
      <AnnouncementBar>
        <a href={base + "/docs"}>Read the {site.name} guide ↗</a>
      </AnnouncementBar>
      <NavigationMenu
        label={site.name}
        links={links
          .slice(0, 3)
          .map((link) => ({ label: link.title, href: link.href }))}
      />
      <Hero
        headline={site.tagline}
        description={site.description}
        action={<a href={base + "/"}>Open {site.name} →</a>}
      />
      <FeatureGrid features={links.slice(0, 2)} />
      <Accordion
        items={[
          {
            question: "How do I change the design?",
            answer:
              "Edit the color and radius tokens in components/ui/kit.css. Components inherit the theme.",
          },
          {
            question: "Where do I change the content?",
            answer:
              "Pass your own links and copy into the section props. The examples here use site.config.json and routes.ts.",
          },
        ]}
      />
    </>
  );
  const workspace = (
    <>
      <MetricChart title="Pages by category" values={counts} />
      <FilterPanel label="Find a page" items={links} />
      <Notifications
        items={links.slice(0, 3).map((item) => ({
          id: item.href,
          title: item.title + " is available to preview",
          href: item.href,
        }))}
      />
    </>
  );
  const offers = (
    <>
      <p>
        Sample plans for a subscription page. Choosing a plan updates this
        example locally.
      </p>
      <PricingSection
        plans={[
          {
            name: "Individual",
            monthly: 8,
            annual: 80,
            features: ["One member", "Private projects"],
          },
          {
            name: "Team",
            monthly: 24,
            annual: 240,
            features: ["Five members", "Shared workspace"],
          },
        ]}
        onSelect={(item, annual) =>
          setPlan(
            item.name +
              " selected · billed " +
              (annual ? "annually" : "monthly"),
          )
        }
      />
      <p role="status">{plan}</p>
      <Comparison
        caption="Plan comparison"
        columns={["Individual", "Team"]}
        rows={[
          { feature: "Members", values: ["1", "5"] },
          { feature: "Projects", values: ["Private", "Shared"] },
        ]}
      />
      {subscribed ? (
        <div role="status">
          <p>Subscribed in this preview. No email was sent.</p>
          <button
            className="ux-btn"
            type="button"
            onClick={() => setSubscribed(false)}
          >
            Unsubscribe
          </button>
        </div>
      ) : (
        <Newsletter
          title="Newsletter example"
          subscribe={async () => setSubscribed(true)}
          success="Subscription preview saved."
        />
      )}
    </>
  );
  const tabs = [
    { name: "Website", content: layout },
    { name: "Workspace", content: workspace },
  ];
  if (dashboard) tabs.reverse();
  return (
    <section className="ux-kit ux-sections">
      <div className="ux-section-head">
        <h2>Page sections</h2>
        <DropdownMenu
          label="Source"
          actions={[
            {
              label: example ? "Hide example" : "Show example",
              onSelect: () => setExample(!example),
            },
            {
              label: "Copy Hero example",
              onSelect: async () => {
                try {
                  await navigator.clipboard.writeText(snippet);
                  setMessage("Example copied.");
                } catch {
                  setExample(true);
                  setMessage("Select the example below to copy it.");
                }
              },
            },
          ]}
        />
      </div>
      {message && <p role="status">{message}</p>}
      {example && (
        <pre tabIndex={0} aria-label="Hero code example">
          <code>
            {'import { Hero } from "./components/sections/Hero";\n\n' + snippet}
          </code>
        </pre>
      )}
      <Tabs
        label="Section examples"
        tabs={[...tabs, { name: "Pricing & signup", content: offers }]}
      />
    </section>
  );
}
