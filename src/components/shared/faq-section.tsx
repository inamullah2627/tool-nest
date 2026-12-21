"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/design/icon";

type FaqSectionProps = {
  items: readonly (readonly string[])[];
  variant?: "default" | "pdf";
  idPrefix?: string;
};

export function FaqSection({ items, variant, idPrefix }: FaqSectionProps) {
  const groupId = useId();
  const [openIndex, setOpenIndex] = useState(0);
  const pdf = variant === "pdf";

  return (
    <div className={pdf ? "faq pdf-faq" : "faq"}>
      {items.map(([question, answer], index) => {
        const open = openIndex === index;
        const answerId = `${idPrefix ?? groupId}-${index}`;
        const toggle = () => setOpenIndex(open ? -1 : index);
        const label = (
          <>
            {question}
            <Icon name="plus" size={20} />
          </>
        );

        if (pdf) {
          return (
            <details className="qi" key={question} name={groupId} open={index === 0}>
              <summary>{label}</summary>
              <p>{answer}</p>
            </details>
          );
        }

        return (
          <div className={open ? "qi open" : "qi"} key={question}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={answerId}
              onClick={toggle}
            >
              {label}
            </button>
            <p className="qa" id={answerId}>
              {answer}
            </p>
          </div>
        );
      })}
    </div>
  );
}
