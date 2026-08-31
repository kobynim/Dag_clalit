"use client";

import { useMemo, useState } from "react";
import type { CalculatorDefinition, CalculatorRange } from "@/types/calculator";
import { evaluateFormula, type EvalScope } from "@/lib/calculator/evaluate";

const COLOR_CLASSES: Record<CalculatorRange["color"], string> = {
  red: "bg-red-50 border-red-300 text-red-800",
  orange: "bg-orange-50 border-orange-300 text-orange-800",
  yellow: "bg-yellow-50 border-yellow-300 text-yellow-800",
  green: "bg-emerald-50 border-emerald-300 text-emerald-800",
  blue: "bg-brand-50 border-brand-300 text-brand-800",
};

function findMatchingRange(
  ranges: CalculatorRange[] | undefined,
  value: number
): CalculatorRange | undefined {
  if (!ranges) return undefined;
  return ranges.find((r) => {
    const aboveMin = r.min === undefined || value >= r.min;
    const belowMax = r.max === undefined || value < r.max;
    return aboveMin && belowMax;
  });
}

export function CalculatorRenderer({ definition }: { definition: CalculatorDefinition }) {
  const initialValues = useMemo(() => {
    const values: Record<string, string> = {};
    for (const field of definition.fields) {
      values[field.id] =
        field.defaultValue !== undefined
          ? String(field.defaultValue)
          : field.type === "select"
          ? field.options?.[0]?.value ?? ""
          : "";
    }
    return values;
  }, [definition]);

  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [error, setError] = useState<string | null>(null);

  const result = useMemo(() => {
    setError(null);
    const scope: EvalScope = {};
    for (const field of definition.fields) {
      const raw = values[field.id];
      if (field.type === "number") {
        if (raw === "" || raw === undefined) return null;
        const num = Number(raw);
        if (Number.isNaN(num)) return null;
        scope[field.id] = num;
      } else {
        scope[field.id] = raw ?? "";
      }
    }
    try {
      const value = evaluateFormula(definition.formula, scope);
      return typeof value === "number" ? value : Number(value);
    } catch (err) {
      setError(err instanceof Error ? err.message : "שגיאה בחישוב");
      return null;
    }
  }, [values, definition]);

  const matchedRange =
    result !== null && !Number.isNaN(result)
      ? findMatchingRange(definition.ranges, result)
      : undefined;

  function updateField(id: string, value: string) {
    setValues((prev) => ({ ...prev, [id]: value }));
  }

  const decimals = definition.decimals ?? 1;

  return (
    <div className="my-6 rounded-xl border border-slate-200 bg-white p-4 sm:p-6" dir="rtl">
      <h3 className="mb-1 text-lg font-bold text-slate-800">{definition.title}</h3>
      {definition.description && (
        <p className="mb-4 text-sm text-slate-500">{definition.description}</p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {definition.fields.map((field) => (
          <div key={field.id}>
            <label className="mb-1 block text-sm font-medium text-slate-600">
              {field.label} {field.unit ? `(${field.unit})` : ""}
            </label>
            {field.type === "select" ? (
              <select
                value={values[field.id] ?? ""}
                onChange={(e) => updateField(field.id, e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                value={values[field.id] ?? ""}
                min={field.min}
                max={field.max}
                onChange={(e) => updateField(field.id, e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-6">
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!error && result !== null && !Number.isNaN(result) && (
          <div
            className={`rounded-lg border p-4 ${
              matchedRange ? COLOR_CLASSES[matchedRange.color] : "border-slate-200 bg-slate-50 text-slate-700"
            }`}
          >
            <div className="text-2xl font-bold">
              {result.toFixed(decimals)}
              {definition.unit ? ` ${definition.unit}` : ""}
            </div>
            <div className="text-sm text-slate-600">{definition.resultLabel}</div>
            {matchedRange && (
              <div className="mt-2 border-t border-current/20 pt-2">
                <div className="font-semibold">{matchedRange.label}</div>
                {matchedRange.recommendation && (
                  <p className="mt-1 text-sm">{matchedRange.recommendation}</p>
                )}
              </div>
            )}
          </div>
        )}
        {!error && (result === null || Number.isNaN(result)) && (
          <p className="text-sm text-slate-400">מלאו את כל השדות כדי לקבל תוצאה.</p>
        )}
      </div>
    </div>
  );
}
