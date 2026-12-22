import * as path from "node:path";
import * as Logger from "../../logger";
import { Package } from "../type";
import { execute } from "../../pkgmgr/execute";

export { ensureRoot } from "./setup";

export class Wrapper {
  private readonly executable: string;

  constructor(readonly root: string) {
    this.executable = path.join(root, process.platform === "win32" ? "vcpkg.exe" : "vcpkg");
  }

  private exec(args: string[], cwd: string): Promise<string> {
    return execute(this.executable, args, cwd);
  }

  async search(keyword: string, cwd: string): Promise<Package[]> {
    try {
      const result = await this.exec(["search", "--x-full-desc", keyword], cwd);

      const lines = result.split(/\r?\n/).filter((line) => line.trim() && !line.startsWith("["));

      const packages: Package[] = [];
      for (const line of lines) {
        const parts = line
          .trim()
          .split(/\s{2,}/)
          .filter((p) => p.trim());
        if (parts.length >= 3) {
          packages.push({
            name: parts[0].trim(),
            version: parts[1].trim(),
            description: parts[2].trim(),
          });
        }
      }

      return packages;
    } catch (error) {
      Logger.log(`Search error: ${error}`);
      throw error;
    }
  }

  install(cwd: string) {
    return this.exec(["install"], cwd);
  }

  updateBaseline(cwd: string) {
    return this.exec(["x-update-baseline"], cwd);
  }

  addPort(port: string, cwd: string) {
    return this.exec(["add", "port", port], cwd);
  }

  newProject(name: string, cwd: string, application: boolean = true) {
    const args = ["new", "--name", name];
    if (application) {
      args.push("--application");
    }
    return this.exec(args, cwd);
  }
}
