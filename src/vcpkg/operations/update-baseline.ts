import { l10n, ProgressLocation, window } from "vscode";
import * as Logger from "../../logger";
import { Wrapper } from "../core/wrapper";
import { UpdateBaselineOptions } from "../type";

export async function updateBaseline(
  wrapper: Wrapper,
  options: UpdateBaselineOptions,
): Promise<void> {
  Logger.show();
  Logger.log("Updating baseline...");

  try {
    await window.withProgress(
      {
        location: ProgressLocation.Notification,
        title: l10n.t("vcpkg.updatingBase"),
        cancellable: false,
      },
      async (progress) => {
        progress.report({ message: l10n.t("vcpkg.runningUpdateBase") });
        const output = await wrapper.updateBaseline(options.projectDir);
        Logger.log(output);
      },
    );

    window.showInformationMessage(l10n.t("vcpkg.updateBaseSucceeded"));
  } catch (err: any) {
    Logger.log(`Failed to update baseline: ${err.message}`);
    window.showErrorMessage(l10n.t("vcpkg.updateBaseOnlyFailed", err.message));
    throw err;
  }
}
