import { l10n } from "vscode";

export function checkCppQualifiedName(value: string): string {
  if (!value || !value.trim()) {
    return l10n.t("Name cannot be empty");
  }

  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(value)) {
    return l10n.t("Invalid name");
  }

  return "";
}
