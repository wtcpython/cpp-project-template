import { ExtensionContext, window, l10n } from "vscode";
import * as path from "path";
import { AbstractProject, ProjectRenderVars, StandardProjectOptions } from "./abstract-project";
import {
  getAvailableTestFrameworks,
  getCMakeConfig,
  getLanguageConfig,
  SourceComponentConfig,
  TestFramework,
} from "./project-config";

interface CMakeStandard {
  language: string;
  version: number;
}

interface CMakeProjectOptions extends StandardProjectOptions<"CMake"> {
  enableModules: boolean;
  testFramework?: TestFramework;
  cmakeGroup: "project" | "apple";
  sourceComponent?: SourceComponentConfig;
  appleLanguageName?: string;
  cmakeLanguages: string;
  cmakeStandards: CMakeStandard[];
}

class CMakeProject extends AbstractProject<CMakeProjectOptions> {
  protected getProjectTypeLabel(): string {
    return "CMake";
  }

  protected async getProjectOptions(): Promise<CMakeProjectOptions | undefined> {
    const options = await this.promptStandardProjectOptions(
      this.createLanguageItems("CMake"),
      "CMake",
    );
    if (!options) {
      return undefined;
    }
    const language = getLanguageConfig(options.langType);
    const cmake = getCMakeConfig(options.langType);
    const selectedVersion = options.standardVersion;
    let enableModules = false;
    let testFramework: TestFramework | undefined;

    if (
      cmake.modules &&
      selectedVersion >= cmake.modules.minimumStandard &&
      cmake.modules.targets.includes(options.targetType)
    ) {
      const moduleChoice = await window.showQuickPick(
        [
          { label: l10n.t("cmake.enableModulesYes"), value: "yes" },
          { label: l10n.t("cmake.enableModulesNo"), value: "no" },
        ],
        {
          placeHolder: l10n.t("cmake.enableModulesQuestion"),
          ignoreFocusOut: true,
        },
      );
      if (!moduleChoice) {
        return undefined;
      }
      enableModules = moduleChoice.value === "yes";
    }

    if (cmake.testFrameworks && !enableModules) {
      const testFrameworkChoice = await window.showQuickPick(
        [
          {
            label: l10n.t("cmake.testFrameworkNone"),
            value: undefined,
          },
          ...getAvailableTestFrameworks(selectedVersion),
        ],
        {
          placeHolder: l10n.t("cmake.selectTestFramework"),
          ignoreFocusOut: true,
        },
      );
      if (!testFrameworkChoice) {
        return undefined;
      }
      testFramework = testFrameworkChoice.value;
    }

    return {
      ...options,
      enableModules,
      testFramework,
      cmakeGroup: cmake.group,
      sourceComponent: language.sourceComponent,
      appleLanguageName: cmake.group === "apple" ? language.label : undefined,
      cmakeLanguages: cmake.languages,
      cmakeStandards: cmake.standards.map((standardLanguage) => ({
        language: standardLanguage,
        version: selectedVersion,
      })),
    };
  }

  protected getTemplateDir(options: CMakeProjectOptions): string | undefined {
    const base = path.join(this.context.extensionPath, "templates", "cmake");
    if (options.langType === "cpp" && options.enableModules) {
      return path.join(base, `${options.langType}-module-${options.targetType}`);
    }
    if (options.sourceComponent) {
      return undefined;
    }
    return path.join(base, `${options.langType}-${options.targetType}`);
  }

  protected async renderTemplates(
    targetDir: string,
    vars: ProjectRenderVars<CMakeProjectOptions>,
  ): Promise<void> {
    if (vars.enableModules) {
      await this.renderExistingTemplates(targetDir, ["CMakeLists.txt"], {
        ...vars,
        cppVersion: vars.standardVersion,
      });
      return;
    }

    const cmakeGroup = `cmake/${vars.cmakeGroup}`;
    const components = [
      `${cmakeGroup}/base.cmake`,
      "cmake/project/standards.cmake",
      `${cmakeGroup}/target.cmake`,
      ...(vars.testFramework
        ? ["cmake/testing/base.cmake", `cmake/testing/${vars.testFramework}.cmake`]
        : []),
    ];

    await this.composeTemplateFile(targetDir, components, "CMakeLists.txt", vars);

    if (vars.sourceComponent) {
      await this.composeSourceTemplate(targetDir, vars, vars.sourceComponent);
    }

    if (vars.testFramework) {
      await this.copyTemplateComponent(
        targetDir,
        `testing/${vars.testFramework}/main_test.cpp`,
        "tests/main_test.cpp",
      );
    }
  }
}

export async function createCMakeProject(context: ExtensionContext): Promise<void> {
  const project = new CMakeProject(context);
  await project.create();
}
