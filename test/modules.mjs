import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempDisposableSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import Mustache from "mustache";

const template = new URL("../templates/cmake/cpp-module-exe/", import.meta.url);
const source = readFileSync(new URL("CMakeLists.txt", template), "utf8");

for (const standardVersion of [23, 26]) {
  test(`import std with C++${standardVersion}`, () => {
    using dir = mkdtempDisposableSync(join(tmpdir(), "cpp-modules-"));
    const cwd = dir.path;
    const projectName = "hello";
    cpSync(new URL("src/", template), join(cwd, "src"), { recursive: true });
    writeFileSync(
      join(cwd, "CMakeLists.txt"),
      Mustache.render(source, { projectName, standardVersion }),
    );
    execFileSync("cmake", ["-G", "Ninja", "-B", "build"], { cwd, stdio: "inherit" });
    execFileSync("cmake", ["--build", "build"], { cwd, stdio: "inherit" });
    const output = execFileSync(join(cwd, "build", projectName), { encoding: "utf8" });
    assert.equal(output.trim(), "Hello, CMake project!");
  });
}
