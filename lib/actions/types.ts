import type { z } from "zod";

export interface ActionState {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Record<string, string[]>;
  redirectTo?: string;
  data?: Record<string, unknown>;
}

export const idleState: ActionState = { status: "idle" };

export function successState(
  message?: string,
  extra?: Partial<ActionState>
): ActionState {
  return { status: "success", message, ...extra };
}

export function errorState(
  message: string,
  fieldErrors?: Record<string, string[]>
): ActionState {
  return { status: "error", message, fieldErrors };
}

export function zodFieldErrors(error: z.ZodError): Record<string, string[]> {
  const flattened: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.map(String).join(".") || "form";
    flattened[key] = [...(flattened[key] ?? []), issue.message];
  }
  return flattened;
}

export function formString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function formOptionalString(formData: FormData, key: string): string | undefined {
  const value = formString(formData, key);
  return value ? value : undefined;
}

export function formBoolean(formData: FormData, key: string): boolean {
  const value = formData.get(key);
  return value === "on" || value === "true" || value === "1";
}

export function formNumber(formData: FormData, key: string): number {
  return Number(formString(formData, key));
}
