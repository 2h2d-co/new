import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

import { enabled, execFile, installCandidate, timestamp } from "./support/live.ts";

// Creates a private throwaway repository named 2h2d-co/new-live-test-<YYYYMMDDHHMM> through the
// packaged CLI and archives it. Run it with `npm run test:live:github`. It uses the user's own Git
// configuration, because the organization requires signed commits.

test(
  "the packaged CLI creates a GitHub repository with automatic head branch deletion",
  {
    skip: enabled ? false : "set NEW_LIVE_TEST=1 to create a throwaway GitHub repository",
    timeout: 600_000,
  },
  async () => {
    const root = await mkdtemp(join(tmpdir(), "new-live-test-"));
    const repository = `2h2d-co/new-live-test-${timestamp(new Date())}`;
    const repoName = repository.slice("2h2d-co/".length);
    console.log(`Live test repository: ${repository}`);
    let created = false;

    try {
      const cli = await installCandidate(root);
      const templateSource = join(root, "templates");
      await createGithubLiveTemplate(templateSource);
      const workDir = join(root, "work");
      await mkdir(workDir);

      const result = spawnSync(
        process.execPath,
        [
          cli,
          "live-repository",
          repoName,
          "--template-source",
          templateSource,
          "--yes",
          "--github-owner",
          "2h2d-co",
          "--github-repo",
          repoName,
          "--github-private",
        ],
        {
          cwd: workDir,
          encoding: "utf8",
          maxBuffer: 16 * 1024 * 1024,
          stdio: ["ignore", "pipe", "pipe"],
          timeout: 540_000,
        },
      );
      console.log(`${result.stdout}${result.stderr}`);
      created = repositoryExists(repository);

      assert.equal(result.status, 0, "new did not complete.");
      assert.equal(
        await ghOutput(["api", `repos/${repository}`, "--jq", ".delete_branch_on_merge"]),
        "true",
      );
    } finally {
      if (created) {
        await execFile("gh", [
          "api",
          "--method",
          "PATCH",
          `repos/${repository}`,
          "-F",
          "archived=true",
        ]);
        console.log(`Archived ${repository}`);
      }
      await rm(root, { recursive: true, force: true });
    }
  },
);

async function createGithubLiveTemplate(templateSource: string): Promise<void> {
  const templateDir = join(templateSource, "live-repository");
  await mkdir(join(templateDir, "files"), { recursive: true });
  await writeFile(join(templateSource, "new.toml"), 'name = "new live test templates"\n');
  await writeFile(join(templateDir, "template.toml"), 'name = "Live test repository"\n');
  await writeFile(
    join(templateDir, "files", "README.md.eta"),
    "# <%= it.projectName %>\n\nThrowaway live test repository for @2h2d/new. Do not use.\n",
  );
}

async function ghOutput(args: string[]): Promise<string> {
  const { stdout } = await execFile("gh", args, { encoding: "utf8" });
  return stdout.trim();
}

function repositoryExists(repository: string): boolean {
  return (
    spawnSync("gh", ["repo", "view", repository, "--json", "name"], { stdio: "ignore" }).status ===
    0
  );
}
