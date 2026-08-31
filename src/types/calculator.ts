export type CalculatorFieldType = "number" | "select";

export interface CalculatorFieldOption {
  value: string;
  label: string;
}

export interface CalculatorField {
  id: string;
  label: string;
  type: CalculatorFieldType;
  unit?: string;
  min?: number;
  max?: number;
  defaultValue?: number | string;
  options?: CalculatorFieldOption[];
}

export interface CalculatorRange {
  min?: number;
  max?: number;
  label: string;
  color: "red" | "orange" | "yellow" | "green" | "blue";
  recommendation?: string;
}

export interface CalculatorDefinition {
  id: string;
  title: string;
  description?: string;
  fields: CalculatorField[];
  formula: string;
  resultLabel: string;
  unit?: string;
  decimals?: number;
  ranges?: CalculatorRange[];
}
