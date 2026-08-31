import path from "path";
import { CALCULATORS_DIR, fileExists, listFiles, readTextFile } from "./fs";
import type { CalculatorDefinition } from "@/types/calculator";

function calculatorPath(id: string): string {
  return path.join(CALCULATORS_DIR, `${id}.json`);
}

export async function listCalculatorIds(): Promise<string[]> {
  const files = await listFiles(CALCULATORS_DIR, ".json");
  return files.map((f) => f.replace(/\.json$/, ""));
}

export async function getCalculatorDefinition(
  id: string
): Promise<CalculatorDefinition | null> {
  const filePath = calculatorPath(id);
  if (!(await fileExists(filePath))) return null;
  const raw = await readTextFile(filePath);
  try {
    return JSON.parse(raw) as CalculatorDefinition;
  } catch {
    return null;
  }
}
