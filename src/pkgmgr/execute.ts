import { execFile } from "node:child_process";
import { promisify } from "node:util";
import * as Logger from "../logger";

const run = promisify(execFile);

export async function execute(file: string, args: string[], cwd: string): Promise<string> {
  const result = run(file, args, { cwd, encoding: "utf8", windowsHide: true });
  const log = (data: string) => Logger.log(data.trim());
  result.child.stdout?.on("data", log);
  result.child.stderr?.on("data", log);
  return (await result).stdout;
}
