// Updating OpenCode v2 in place: an npm install is updated in its own prefix.
import assert from "node:assert/strict";
import { join } from "node:path";
import test from "node:test";
import { npmPrefixOf, updateCommand } from "./support/host-api.js";

const windows = process.platform === "win32";
const npm = windows ? "npm.cmd" : "npm";

// The real executable path uses the platform's separators, as realpath returns it.
const npmExecutable = (prefix: string) =>
  join(
    prefix,
    "lib",
    "node_modules",
    "@opencode",
    "cli",
    "bin",
    "opencode.exe",
  );

test("a separate npm prefix is updated in that prefix", () => {
  const prefix = join("/home/u/.local/share/opencode2-npm");
  const real = npmExecutable(prefix);
  assert.equal(npmPrefixOf(real), prefix);
  // Windows paths carry backslashes, which the shown command quotes.
  const shown = windows ? `'${prefix}'` : prefix;
  assert.deepEqual(updateCommand("/home/u/.local/bin/opencode2", real), {
    command: npm,
    args: ["install", "-g", "@opencode/cli@latest", "--prefix", prefix],
    displayCommand: `${npm} install -g @opencode/cli@latest --prefix ${shown}`,
  });
});

test("npm's global prefix is named too, so the update lands where opencode2 points", () => {
  const prefix = join("/opt/homebrew");
  const real = npmExecutable(prefix);
  assert.deepEqual(
    updateCommand("/opt/homebrew/bin/opencode2", real).args.slice(-2),
    ["--prefix", prefix],
  );
});

test("a prefix with spaces is quoted in the shown command", () => {
  const prefix = join("/Users/a b/npm");
  const real = npmExecutable(prefix);
  assert.equal(
    updateCommand("/x/opencode2", real).displayCommand,
    `${npm} install -g @opencode/cli@latest --prefix '${prefix}'`,
  );
});

test("anything not installed by npm keeps `opencode2 upgrade`", () => {
  assert.equal(npmPrefixOf("/home/u/.opencode/bin/opencode"), null);
  assert.deepEqual(
    updateCommand(
      "/home/u/.opencode/bin/opencode2",
      "/home/u/.opencode/bin/opencode",
    ),
    {
      command: "/home/u/.opencode/bin/opencode2",
      args: ["upgrade"],
      displayCommand: "opencode2 upgrade",
    },
  );
  assert.deepEqual(updateCommand(null, null).args, ["upgrade"]);
});
