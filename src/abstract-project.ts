import { window, commands, Uri, ExtensionContext, l10n } from "vscode";
import * as fs from "fs/promises";
import { existsSync } from "fs";
import * as path from "path";
import * as Mustache from "mustache";
import { Utility } from "./utility";
import { BuildTool, getAvailableLanguages, ProjectLanguage } from "./project-config";

export type { BuildTool, ProjectLanguage } from "./project-config";
export type ProjectTarget = "exe" | "lib";

export interface ProjectLanguageItem {
  label: string;
  value: ProjectLanguage;
  versions: number[];
  extension: string;
}

export interface StandardProjectOptions<TBuildTool extends BuildTool = BuildTool> {
  langType: ProjectLanguage;
  targetType: ProjectTarget;
  standardVersion: number;
  buildTool: TBuildTool;
  isLibrary: boolean;
  sourceExtension: string;
  sourceFileName: string;
  sourceFile: string;
}

export type ProjectRenderVars<TOptions extends object> = TOptions & {
  projectName: string;
};

export abstract class AbstractProject<TOptions extends object> {
  constructor(protected context: ExtensionContext) {}

  public async create(): Promise<void> {
    if (!(await this.preCheck())) {
      return;
    }

    const workspaceFolder = Utility.getDefaultWorkspaceFolder();
    const location: Uri[] | undefined = await window.showOpenDialog({
      defaultUri: workspaceFolder && workspaceFolder.uri,
      canSelectFiles: false,
      canSelectFolders: true,
      openLabel: l10n.t("project.selectLocation"),
    });

    if (!location || !location.length) {
      return;
    }

    const basePath: string = location[0].fsPath;
    const projectName: string | undefined = await window.showInputBox({
      prompt: l10n.t("project.inputName", this.getProjectTypeLabel()),
      ignoreFocusOut: true,
      validateInput: async (name: string): Promise<string> => {
        if (name && !name.match(/^[^*~\\/]+$/)) {
          return l10n.t("project.invalidName");
        }
        if (name && existsSync(path.join(basePath, name))) {
          return l10n.t("project.nameExists");
        }
        return "";
      },
    });

    if (!projectName) {
      return;
    }

    const options = await this.getProjectOptions();
    if (options === undefined) {
      return; // User cancelled options selection
    }

    const templateDir = this.getTemplateDir(options);
    const targetDir = path.join(basePath, projectName);
    const renderVars: ProjectRenderVars<TOptions> = { ...options, projectName };

    try {
      await fs.mkdir(targetDir, { recursive: true });
      if (templateDir) {
        await fs.cp(templateDir, targetDir, { recursive: true, force: true });
      }

      await this.renderTemplates(targetDir, renderVars);

      const open = await window.showInformationMessage(
        l10n.t("project.created", targetDir),
        l10n.t("project.open"),
      );
      if (open === l10n.t("project.open")) {
        commands.executeCommand("vscode.openFolder", Uri.file(targetDir), true);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : l10n.t("project.createFailed", String(error));
      window.showErrorMessage(message);
    }
  }

  protected async preCheck(): Promise<boolean> {
    return true;
  }

  protected abstract getProjectTypeLabel(): string;
  protected abstract getProjectOptions(): Promise<TOptions | undefined>;

  protected getTemplateDir(_options: TOptions): string | undefined {
    return undefined;
  }

  protected createLanguageItems(buildTool: BuildTool): ProjectLanguageItem[] {
    return getAvailableLanguages(buildTool).map(([value, language]) => ({
      label: language.label,
      value,
      versions: language.versions,
      extension: language.extension,
    }));
  }

  protected async promptStandardProjectOptions<TBuildTool extends BuildTool>(
    items: ProjectLanguageItem[],
    buildTool: TBuildTool,
  ): Promise<StandardProjectOptions<TBuildTool> | undefined> {
    const langType = await window.showQuickPick(
      items.map((item) => ({
        label: item.label,
        value: item.value,
        versions: item.versions,
        extension: item.extension,
        description: l10n.t("project.createProject", item.label),
      })),
      {
        ignoreFocusOut: true,
      },
    );
    if (!langType) {
      return undefined;
    }

    const version = await window.showQuickPick(
      langType.versions.map((value) => ({
        label: value.toString(),
        value,
      })),
      {
        placeHolder: l10n.t("project.selectStandard"),
        ignoreFocusOut: true,
      },
    );
    if (!version) {
      return undefined;
    }

    const targetItems: Array<{
      label: string;
      value: ProjectTarget;
      description: string;
    }> = [
      {
        label: l10n.t("project.executable"),
        value: "exe",
        description: l10n.t("project.createExe"),
      },
      {
        label: l10n.t("project.library"),
        value: "lib",
        description: l10n.t("project.createLib"),
      },
    ];
    const targetType = await window.showQuickPick(targetItems, {
      ignoreFocusOut: true,
      placeHolder: l10n.t("project.selectTarget"),
    });
    if (!targetType) {
      return undefined;
    }

    const isLibrary = targetType.value === "lib";
    const sourceFileName = `${isLibrary ? "lib" : "main"}${langType.extension}`;
    return {
      langType: langType.value,
      targetType: targetType.value,
      standardVersion: version.value,
      buildTool,
      isLibrary,
      sourceExtension: langType.extension,
      sourceFileName,
      sourceFile: `src/${sourceFileName}`,
    };
  }

  protected async renderExistingTemplates(
    targetDir: string,
    relativePaths: string[],
    vars: object,
  ): Promise<void> {
    for (const relativePath of relativePaths) {
      const fullPath = path.join(targetDir, ...relativePath.split("/"));
      if (existsSync(fullPath)) {
        let content = await fs.readFile(fullPath, "utf-8");
        content = Mustache.render(content, vars);
        await fs.writeFile(fullPath, content, "utf-8");
      }
    }
  }

  protected async copyTemplateComponent(
    targetDir: string,
    relativePath: string,
    targetRelativePath: string = relativePath,
  ): Promise<void> {
    const sourcePath = path.join(
      this.context.extensionPath,
      "templates",
      "components",
      ...relativePath.split("/"),
    );
    const targetPath = path.join(targetDir, ...targetRelativePath.split("/"));

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.cp(sourcePath, targetPath, { force: true });
  }

  protected async composeTemplateFile(
    targetDir: string,
    relativePaths: string[],
    targetRelativePath: string,
    vars: object,
  ): Promise<void> {
    const targetPath = path.join(targetDir, ...targetRelativePath.split("/"));
    const components = await Promise.all(
      relativePaths.map(async (relativePath) => {
        const sourcePath = path.join(
          this.context.extensionPath,
          "templates",
          "components",
          ...relativePath.split("/"),
        );
        const content = await fs.readFile(sourcePath, "utf-8");
        return Mustache.render(content, vars).trim();
      }),
    );

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, `${components.join("\n\n")}\n`, "utf-8");
  }

  protected async composeSourceTemplate<TBuildTool extends BuildTool>(
    targetDir: string,
    vars: ProjectRenderVars<StandardProjectOptions<TBuildTool>>,
    component: { group: string; extension: string } = {
      group: vars.langType,
      extension: vars.sourceExtension,
    },
  ): Promise<void> {
    const componentFile = `${vars.isLibrary ? "lib" : "main"}${component.extension}`;
    await this.composeTemplateFile(
      targetDir,
      [`source/${component.group}/${componentFile}`],
      vars.sourceFile,
      vars,
    );
  }

  protected async renderTemplates(
    targetDir: string,
    vars: ProjectRenderVars<TOptions>,
  ): Promise<void> {
    // Default implementation renders CMakeLists.txt if it exists
    await this.renderExistingTemplates(targetDir, ["CMakeLists.txt"], vars);
  }
}
