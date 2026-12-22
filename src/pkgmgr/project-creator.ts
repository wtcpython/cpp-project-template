import { window, ExtensionContext, ProgressLocation, Progress, l10n } from "vscode";
import * as fs from "node:fs/promises";
import * as path from "node:path";
import { renderTemplateFiles } from "../template-files";
import { getProjectInfo, openProject } from "../project-dialogs";
import { TemplateType } from "../project-type";
import * as Logger from "../logger";
import { PackageManagerFactory } from "./manager-factory";
import { configs as vcpkgConfigs } from "../vcpkg/type";
import { configs as conanConfigs } from "../conan/type";

export async function createManagedProject(
  context: ExtensionContext,
  type: TemplateType,
): Promise<void> {
  Logger.show();
  Logger.log(`Starting creation of ${type} project...`);

  // 1. Select Package Manager
  const managers = PackageManagerFactory.getManagers();
  const managerChoice = await window.showQuickPick(
    managers.map((manager) => ({ label: manager.name, manager })),
    {
      placeHolder: l10n.t("pkgmgr.select"),
      ignoreFocusOut: true,
    },
  );

  if (!managerChoice) {
    Logger.log("Package manager selection cancelled.");
    return;
  }

  const packageManager = managerChoice.manager;

  // 2. Get Config
  const config =
    packageManager.name === "vcpkg"
      ? vcpkgConfigs[type]
      : packageManager.name === "conan"
        ? conanConfigs[type]
        : undefined;

  if (!config) {
    const msg = l10n.t("pkgmgr.noConfig", type, packageManager.name);
    Logger.log(msg);
    window.showErrorMessage(msg);
    return;
  }

  // 3. Get Project Info (Name, Location)
  const projectInfo = await getProjectInfo(type, /^[a-z0-9-]+$/);
  if (!projectInfo) {
    Logger.log("Project information collection cancelled.");
    return;
  }
  const { projectName, targetDir } = projectInfo;

  Logger.log(`Creating project "${projectName}" at ${targetDir}`);
  await fs.mkdir(targetDir, { recursive: true });

  try {
    await window.withProgress(
      {
        location: ProgressLocation.Notification,
        title: l10n.t("project.creating"),
        cancellable: false,
      },
      async (progress) => {
        // 4. Init Package Manager
        await packageManager.init({
          targetDir,
          projectName,
          dependencies: "ports" in config ? config.ports : config.requires,
          progress,
        });

        // 5. Generate Project Files
        await generateProjectFiles(context, targetDir, config.templateName, projectName, progress);
      },
    );

    Logger.log("Project created successfully.");
    await openProject(targetDir);
  } catch (err: any) {
    Logger.log(`Error creating project: ${err.message}`);
    window.showErrorMessage(l10n.t("project.createFailed", err.message));
  }
}

async function generateProjectFiles(
  context: ExtensionContext,
  targetDir: string,
  templateName: string,
  projectName: string,
  progress: Progress<{ message?: string }>,
) {
  Logger.log(`Generating project files from template: ${templateName}`);
  progress.report({ message: l10n.t("project.genFiles") });
  const templateDir = path.join(context.extensionPath, "templates", templateName);
  await fs.cp(templateDir, targetDir, { recursive: true, force: true });

  await renderTemplateFiles(targetDir, ["CMakeLists.txt", "src/main.cpp"], { projectName });
}
