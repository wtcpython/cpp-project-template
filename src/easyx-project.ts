import { ExtensionContext } from "vscode";
import * as path from "path";
import { AbstractProject, ProjectRenderVars } from "./abstract-project";

interface EasyXProjectOptions {
  mingw: boolean;
}

class EasyXProject extends AbstractProject<EasyXProjectOptions> {
  protected getProjectTypeLabel(): string {
    return "EasyX";
  }

  protected async getProjectOptions(): Promise<EasyXProjectOptions> {
    return { mingw: process.platform !== "win32" };
  }

  protected getTemplateDir(_options: EasyXProjectOptions): string {
    return path.join(this.context.extensionPath, "templates", "easyx");
  }

  protected async renderTemplates(
    targetDir: string,
    vars: ProjectRenderVars<EasyXProjectOptions>,
  ): Promise<void> {
    await this.renderExistingTemplates(targetDir, ["CMakeLists.txt"], vars);

    if (vars.mingw) {
      await this.copyTemplateComponent(targetDir, "cmake/mingw-w64.cmake");
    }
  }
}

export async function createEasyXProject(context: ExtensionContext): Promise<void> {
  const project = new EasyXProject(context);
  await project.create();
}
