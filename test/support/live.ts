import assert from "node:assert/strict";
import { execFile as execFileCallback } from "node:child_process";
import { mkdir, readdir } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

import { isString } from "../../src/core.ts";

export const execFile = promisify(execFileCallback);
export const enabled = process.env["NEW_LIVE_TEST"] === "1";
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

// Installs NEW_PACKAGE_ARCHIVE, or a pack of this checkout, the way npm installs a published
// package, and returns its executable.
export async function installCandidate(root: string): Promise<string> {
  let archive = process.env["NEW_PACKAGE_ARCHIVE"];
  if (archive === undefined) {
    await execFile("npm", ["run", "build"], { cwd: projectRoot });
    const packDir = join(root, "pack");
    await mkdir(packDir);
    await execFile(
      "npm",
      ["pack", "--pack-destination", packDir, "--allow-directory=all", "--ignore-scripts"],
      { cwd: projectRoot },
    );
    const [filename] = await readdir(packDir);
    assert.ok(isString(filename));
    archive = join(packDir, filename);
  }
  assert.ok(isAbsolute(archive), "NEW_PACKAGE_ARCHIVE must be an absolute path.");

  await execFile("tar", ["-xzf", archive, "-C", root]);
  const packageDir = join(root, "package");
  await execFile(
    "npm",
    ["install", "--omit=dev", "--ignore-scripts", "--no-package-lock", "--no-audit", "--no-fund"],
    { cwd: packageDir },
  );
  return join(packageDir, "bin", "new.js");
}

export function timestamp(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}${pad(date.getHours())}${pad(date.getMinutes())}`;
}
