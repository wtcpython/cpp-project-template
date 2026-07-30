import { ExtensionContext } from "vscode";
import { AbstractProject, ProjectRenderVars, StandardProjectOptions } from "./abstract-project";
import { formatLanguageStandard, getMesonConfig, MesonLanguageConfig } from "./project-config";

interface MesonProjectOptions extends StandardProjectOptions<"Meson">, MesonLanguageConfig {
  mesonStandard: string;
  mesonTarget: "executable" | "library";
}

class MesonProject extends AbstractProject<MesonProjectOptions> {
  protected getProjectTypeLabel(): string {
    return "Meson";
  }

  protected async getProjectOptions(): Promise<MesonProjectOptions | undefined> {
    const options = await this.promptStandardProjectOptions(
      this.createLanguageItems("Meson"),
      "Meson",
    );
    if (!options) {
      return undefined;
    }

    return {
      ...options,
      ...getMesonConfig(options.langType),
      mesonStandard: formatLanguageStandard(options.langType, options.standardVersion),
      mesonTarget: options.isLibrary ? "library" : "executable",
    };
  }

  protected async renderTemplates(
    targetDir: string,
    vars: ProjectRenderVars<MesonProjectOptions>,
  ): Promise<void> {
    await this.composeTemplateFile(targetDir, ["meson/project.meson"], "meson.build", vars);
    await this.composeTemplateFile(targetDir, ["meson/target.meson"], "src/meson.build", vars);
    await this.composeSourceTemplate(targetDir, vars);
  }
}

export async function createMesonProject(context: ExtensionContext): Promise<void> {
  const project = new MesonProject(context);
  await project.create();
}
