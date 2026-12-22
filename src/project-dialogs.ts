import { existsSync } from "node:fs";
import * as path from "node:path";
import { commands, l10n, Uri, window } from "vscode";
import { Utility } from "./utility";

export async function getProjectInfo(
  type: string,
  namePattern: RegExp,
): Promise<{ projectName: string; targetDir: string } | undefined> {
  const location = await window.showOpenDialog({
    defaultUri: Utility.getDefaultWorkspaceFolder()?.uri,
    canSelectFiles: false,
    canSelectFolders: true,
    canSelectMany: false,
    openLabel: l10n.t("project.selectLocation"),
  });
  if (!location?.length) {
    return undefined;
  }

  const basePath = location[0].fsPath;
  const projectName = await window.showInputBox({
    prompt: l10n.t("project.inputName", type),
    ignoreFocusOut: true,
    validateInput: (name) => {
      if (name && !namePattern.test(name)) {
        return l10n.t("project.invalidName");
      }
      if (name && existsSync(path.join(basePath, name))) {
        return l10n.t("project.nameExists");
      }
      return "";
    },
  });

  if (!projectName) {
    return undefined;
  }

  return {
    projectName,
    targetDir: path.join(basePath, projectName),
  };
}

export async function openProject(targetDir: string) {
  const open = await window.showInformationMessage(
    l10n.t("project.created", targetDir),
    l10n.t("project.open"),
  );
  if (open === l10n.t("project.open")) {
    await commands.executeCommand("vscode.openFolder", Uri.file(targetDir), true);
  }
}
