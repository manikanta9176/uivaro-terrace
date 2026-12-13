"use client";
import { useState } from "react";
import { Card } from "../ui/Card";
export type Plan = {
  name: string;
  monthly: number;
  annual: number;
  features: string[];
};
export function PricingSection({
  plans,
  onSelect,
  currency = "USD",
}: {
  plans: Plan[];
  onSelect: (plan: Plan, annual: boolean) => void;
  currency?: string;
}) {
  const [annual, setAnnual] = useState(false);
  const price = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  });
  return (
    <section>
      <div className="ux-row">
        {["Monthly", "Annual"].map((label, i) => (
          <button
            type="button"
            className="ux-btn"
            key={label}
            aria-pressed={annual === Boolean(i)}
            onClick={() => setAnnual(Boolean(i))}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="ux-grid">
        {plans.map((plan) => (
          <Card
            key={plan.name}
            title={plan.name}
            footer={
              <button
                type="button"
                className="ux-btn"
                onClick={() => onSelect(plan, annual)}
              >
                Choose {plan.name}
              </button>
            }
          >
            <strong>
              {price.format(annual ? plan.annual : plan.monthly)} /{" "}
              {annual ? "year" : "month"}
            </strong>
            <ul>
              {plan.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </section>
  );
}
