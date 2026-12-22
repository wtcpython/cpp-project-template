import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import * as Mustache from "mustache";

export async function renderTemplateFiles(dir: string, files: string[], vars: object) {
  for (const file of files) {
    const target = join(dir, file);
    const template = await readFile(target, "utf8");
    await writeFile(target, Mustache.render(template, vars));
  }
}
