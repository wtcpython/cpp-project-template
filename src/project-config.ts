import rawProjectConfig from "./project-config.json";

export type BuildTool = keyof typeof rawProjectConfig.buildTools;
export type ProjectLanguage = keyof typeof rawProjectConfig.languages;
export type TestFramework = keyof typeof rawProjectConfig.testFrameworks;

export interface SourceComponentConfig {
  group: "c" | "cpp" | "apple";
  extension: string;
}

export interface CMakeLanguageConfig {
  languages: string;
  standards: string[];
  group: "project" | "apple";
  modules?: {
    minimumStandard: number;
    targets: Array<"exe" | "lib">;
  };
  testFrameworks?: boolean;
}

export interface MakefileLanguageConfig {
  compilerVariable: "CC" | "CXX";
  compiler: "gcc" | "g++";
  flagsVariable: "CFLAGS" | "CXXFLAGS";
}

export interface MesonLanguageConfig {
  language: string;
  standardOption: "c_std" | "cpp_std";
}

export interface LanguageConfig {
  label: string;
  versions: number[];
  extension: string;
  platforms: Array<NodeJS.Platform | "all">;
  standardPrefix: string;
  sourceComponent?: SourceComponentConfig;
  cmake?: CMakeLanguageConfig;
  makefile?: MakefileLanguageConfig;
  meson?: MesonLanguageConfig;
}

interface ProjectConfig {
  buildTools: Record<BuildTool, "cmake" | "makefile" | "meson">;
  languages: Record<ProjectLanguage, LanguageConfig>;
  testFrameworks: Record<
    TestFramework,
    {
      label: string;
      minimumStandard: number;
    }
  >;
}

const projectConfig = rawProjectConfig as ProjectConfig;

export function getLanguageConfig(language: ProjectLanguage): LanguageConfig {
  return projectConfig.languages[language];
}

function requireBuildConfig<T>(
  language: ProjectLanguage,
  buildTool: BuildTool,
  config: T | undefined,
): T {
  if (!config) {
    throw new Error(`Missing ${buildTool} configuration for ${language}`);
  }
  return config;
}

export function getCMakeConfig(language: ProjectLanguage): CMakeLanguageConfig {
  return requireBuildConfig(language, "CMake", getLanguageConfig(language).cmake);
}

export function getMakefileConfig(language: ProjectLanguage): MakefileLanguageConfig {
  return requireBuildConfig(language, "Makefile", getLanguageConfig(language).makefile);
}

export function getMesonConfig(language: ProjectLanguage): MesonLanguageConfig {
  return requireBuildConfig(language, "Meson", getLanguageConfig(language).meson);
}

export function formatLanguageStandard(language: ProjectLanguage, version: number): string {
  return `${getLanguageConfig(language).standardPrefix}${version}`;
}

export function getAvailableTestFrameworks(
  standardVersion: number,
): Array<{ label: string; value: TestFramework; minimumStandard: number }> {
  return (Object.keys(projectConfig.testFrameworks) as TestFramework[])
    .map((value) => ({ value, ...projectConfig.testFrameworks[value] }))
    .filter((framework) => standardVersion >= framework.minimumStandard);
}

export function getAvailableLanguages(
  buildTool: BuildTool,
): Array<[ProjectLanguage, LanguageConfig]> {
  const configKey = projectConfig.buildTools[buildTool];
  return (Object.keys(projectConfig.languages) as ProjectLanguage[])
    .map((language): [ProjectLanguage, LanguageConfig] => [
      language,
      projectConfig.languages[language],
    ])
    .filter(
      ([, language]) =>
        language[configKey] !== undefined &&
        (language.platforms.includes("all") || language.platforms.includes(process.platform)),
    );
}
