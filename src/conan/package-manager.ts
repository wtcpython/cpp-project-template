import { InitOptions, IPackageManager } from "../pkgmgr/interface";
import * as fs from "node:fs/promises";
import { existsSync } from "node:fs";
import * as path from "node:path";
import { l10n } from "vscode";
import { execute } from "../pkgmgr/execute";

export class ConanPackageManager implements IPackageManager {
  name = "conan";

  async init(options: InitOptions): Promise<void> {
    options.progress.report({ message: l10n.t("conan.init") });

    // Generate conanfile.txt
    const conanfileContent = [
      "[requires]",
      ...options.dependencies,
      "",
      "[generators]",
      "CMakeDeps",
      "CMakeToolchain",
    ].join("\n");

    const conanfilePath = path.join(options.targetDir, "conanfile.txt");
    await fs.writeFile(conanfilePath, conanfileContent, "utf-8");
  }

  async install(projectDir: string): Promise<void> {
    await execute("conan", ["install", ".", "--build=missing"], projectDir);
  }

  async add(projectDir: string, packageName: string): Promise<void> {
    const conanfilePath = path.join(projectDir, "conanfile.txt");
    if (existsSync(conanfilePath)) {
      let content = await fs.readFile(conanfilePath, "utf-8");
      if (content.includes("[requires]")) {
        content = content.replace("[requires]", `[requires]\n${packageName}`);
        await fs.writeFile(conanfilePath, content, "utf-8");
      }
    }
  }
}
