export function isMissingSchemaError(message: string | undefined): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return (
    (lower.includes("does not exist") && !lower.includes("does not exist in the storage")) ||
    lower.includes("could not find the table") ||
    lower.includes("schema cache") ||
    lower.includes("relation") ||
    lower.includes("column") && lower.includes("does not exist")
  );
}

export function isPermissionError(message: string | undefined): boolean {
  if (!message) return false;
  const lower = message.toLowerCase();
  return lower.includes("permission denied") || lower.includes("row-level security");
}
