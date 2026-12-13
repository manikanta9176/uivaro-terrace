import { Card } from "../ui/Card";
export function FeatureGrid({
  features,
}: {
  features: { title: string; description: string; href: string }[];
}) {
  return (
    <div className="ux-grid">
      {features.map((f) => (
        <Card
          key={f.href}
          title={f.title}
          footer={<a href={f.href}>Explore {f.title} ↗</a>}
        >
          <p>{f.description}</p>
        </Card>
      ))}
    </div>
  );
}
