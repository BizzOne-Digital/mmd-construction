"use client";

import { useMemo, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Simple searchable checkbox list for assigning customers/projects. */
export function MultiSelect({ options, value, onChange, label, empty = "Nothing to select" }: {
  options: { id: string; label: string; sub?: string }[];
  value: string[];
  onChange: (v: string[]) => void;
  label: string;
  empty?: string;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => options.filter((o) => (o.label + " " + (o.sub ?? "")).toLowerCase().includes(q.toLowerCase())), [options, q]);
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]);
  return (
    <fieldset>
      <legend className="field-label">
        {label} <span className="font-normal text-muted">({value.length} selected)</span>
      </legend>
      {options.length > 6 && <input className="field mb-2" placeholder="Filter..." value={q} onChange={(e) => setQ(e.target.value)} aria-label={`Filter ${label}`} />}
      <ul className="max-h-56 overflow-y-auto rounded-md border border-line">
        {filtered.length === 0 && <li className="p-3 text-sm text-muted">{empty}</li>}
        {filtered.map((o) => {
          const on = value.includes(o.id);
          return (
            <li key={o.id}>
              <button type="button" onClick={() => toggle(o.id)} aria-pressed={on} className={cn("flex w-full items-center gap-3 border-b border-line px-3 py-2 text-left text-sm last:border-0", on ? "bg-navy/5" : "hover:bg-mist")}>
                <span className={cn("inline-flex size-4 shrink-0 items-center justify-center rounded border", on ? "border-navy bg-navy text-white" : "border-slate-300")}>{on && <Check className="size-3" />}</span>
                <span className="min-w-0">
                  <span className="block truncate font-medium text-ink">{o.label}</span>
                  {o.sub && <span className="block truncate text-xs text-muted">{o.sub}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
