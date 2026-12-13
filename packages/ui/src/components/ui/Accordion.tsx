"use client";
import { useId, useState, type ReactNode } from "react";
export function Accordion({
  items,
  defaultOpen = -1,
}: {
  items: { question: string; answer: ReactNode }[];
  defaultOpen?: number;
}) {
  const [index, setIndex] = useState(defaultOpen),
    id = useId();
  return (
    <div className="ux-accordion">
      {items.map(({ question, answer }, i) => (
        <div key={question}>
          <button
            type="button"
            aria-expanded={index === i}
            aria-controls={id + i}
            onClick={() => setIndex(index === i ? -1 : i)}
          >
            {question}
            <span aria-hidden="true">{index === i ? "−" : "+"}</span>
          </button>
          <div id={id + i} hidden={index !== i}>
            {answer}
          </div>
        </div>
      ))}
    </div>
  );
}
