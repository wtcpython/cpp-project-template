import { ExtensionContext } from "vscode";
import * as path from "node:path";
import { renderTemplateFiles } from "./template-files";
import { AbstractProject, ProjectRenderVars } from "./abstract-project";

interface Win32ProjectOptions {
  mingw: boolean;
}

class Win32Project extends AbstractProject<Win32ProjectOptions> {
  protected getProjectTypeLabel(): string {
    return process.platform === "win32" ? "Win32" : "MinGW";
  }

  protected async getProjectOptions(): Promise<Win32ProjectOptions> {
    return { mingw: process.platform !== "win32" };
  }

  protected getTemplateDir(_options: Win32ProjectOptions): string {
    return path.join(this.context.extensionPath, "templates", "win32");
  }

  protected async renderTemplates(
    targetDir: string,
    vars: ProjectRenderVars<Win32ProjectOptions>,
  ): Promise<void> {
    await renderTemplateFiles(targetDir, ["CMakeLists.txt", "src/main.cpp"], vars);

    if (vars.mingw) {
      await this.copyTemplateComponent(targetDir, "cmake/mingw-w64.cmake");
    }
  }
}

export async function createWin32Project(context: ExtensionContext): Promise<void> {
  const project = new Win32Project(context);
  await project.create();
}
