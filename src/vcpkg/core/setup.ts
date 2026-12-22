import * as path from "node:path";
import { existsSync } from "node:fs";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import { window, ProgressLocation, l10n } from "vscode";
import * as Logger from "../../logger";
import { execute } from "../../pkgmgr/execute";

function getDefaultPath(): string {
  const defaultWin = "C:\\vcpkg";
  const defaultUnix = path.join(os.homedir(), "vcpkg");
  return process.platform === "win32" ? defaultWin : defaultUnix;
}

export async function findRoot(): Promise<string | undefined> {
  if (process.env.VCPKG_ROOT && existsSync(process.env.VCPKG_ROOT)) {
    Logger.log(`Found at VCPKG_ROOT: ${process.env.VCPKG_ROOT}`);
    return process.env.VCPKG_ROOT;
  }

  const defaultPath = getDefaultPath();
  if (existsSync(defaultPath)) {
    Logger.log(`Found at default location: ${defaultPath}`);
    return defaultPath;
  }

  return undefined;
}

export async function ensureRoot(): Promise<string | undefined> {
  const root = await findRoot();
  if (root) {
    return root;
  }

  const install = await window.showInformationMessage(
    l10n.t("vcpkg.notFound"),
    l10n.t("vcpkg.install"),
    l10n.t("vcpkg.cancel"),
  );

  if (install === l10n.t("vcpkg.install")) {
    const defaultPath = getDefaultPath();

    try {
      Logger.show();
      Logger.log("Installing vcpkg...");
      await window.withProgress(
        {
          location: ProgressLocation.Notification,
          title: l10n.t("vcpkg.installing"),
          cancellable: false,
        },
        async (progress) => {
          progress.report({ message: l10n.t("vcpkg.cloning") });
          const parentDir = path.dirname(defaultPath);
          await fs.mkdir(parentDir, { recursive: true });

          Logger.log(`Cloning to ${defaultPath}...`);
          await execute(
            "git",
            ["clone", "https://github.com/microsoft/vcpkg.git", path.basename(defaultPath)],
            parentDir,
          );

          progress.report({ message: l10n.t("vcpkg.bootstrapping") });
          Logger.log("Bootstrapping...");
          if (process.platform === "win32") {
            await execute("cmd.exe", ["/d", "/c", "bootstrap-vcpkg.bat"], defaultPath);
          } else {
            await execute("./bootstrap-vcpkg.sh", [], defaultPath);
          }
        },
      );
      Logger.log("Installed successfully.");
      return defaultPath;
    } catch (err: any) {
      Logger.log(`Failed to install: ${err.message}`);
      window.showErrorMessage(l10n.t("vcpkg.installFailed", err.message));
      return undefined;
    }
  }

  return undefined;
}

export async function updateSelf(root: string): Promise<void> {
  try {
    Logger.log("Updating vcpkg itself...");
    await window.withProgress(
      {
        location: ProgressLocation.Notification,
        title: l10n.t("vcpkg.updatingSelf"),
        cancellable: false,
      },
      async (progress) => {
        progress.report({ message: l10n.t("vcpkg.updatingSelf") });
        await execute("git", ["pull"], root);
      },
    );
    Logger.log("vcpkg updated successfully.");
  } catch (err: any) {
    Logger.log(`Failed to update vcpkg: ${err.message}`);
    window.showWarningMessage(l10n.t("vcpkg.updateSelfFailed", err.message));
  }
}
