import { ExtensionContext } from "vscode";
import { AbstractProject, ProjectRenderVars, StandardProjectOptions } from "./abstract-project";
import {
  formatLanguageStandard,
  getMakefileConfig,
  MakefileLanguageConfig,
} from "./project-config";

interface MakefileProjectOptions
  extends StandardProjectOptions<"Makefile">, MakefileLanguageConfig {
  standardFlag: string;
}

class MakefileProject extends AbstractProject<MakefileProjectOptions> {
  protected getProjectTypeLabel(): string {
    return "Makefile";
  }

  protected async getProjectOptions(): Promise<MakefileProjectOptions | undefined> {
    const options = await this.promptStandardProjectOptions(
      this.createLanguageItems("Makefile"),
      "Makefile",
    );
    if (!options) {
      return undefined;
    }

    return {
      ...options,
      ...getMakefileConfig(options.langType),
      standardFlag: formatLanguageStandard(options.langType, options.standardVersion),
    };
  }

  protected async renderTemplates(
    targetDir: string,
    vars: ProjectRenderVars<MakefileProjectOptions>,
  ): Promise<void> {
    await this.composeTemplateFile(
      targetDir,
      ["makefile/project.mk", "makefile/target.mk"],
      "Makefile",
      vars,
    );
    await this.composeSourceTemplate(targetDir, vars);
  }
}

export async function createMakefileProject(context: ExtensionContext): Promise<void> {
  const project = new MakefileProject(context);
  await project.create();
}
