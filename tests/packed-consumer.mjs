import { execFileSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const consumer = mkdtempSync(join(tmpdir(), "nxtl-types-consumer-"));
const npm = process.env.npm_execpath;
const tsc = fileURLToPath(import.meta.resolve("typescript/bin/tsc"));
function run(args, cwd = consumer) {
    execFileSync(process.execPath, args, { cwd, stdio: "inherit" });
}

try {
    run([npm, "pack", "--pack-destination", consumer], new URL("../", import.meta.url));
    const archive = readdirSync(consumer).find((name) => name.endsWith(".tgz"));
    writeFileSync(join(consumer, "package.json"), JSON.stringify({ private: true, type: "module" }));
    run([npm, "install", "--ignore-scripts", "--no-audit", "--no-fund", join(consumer, archive)]);

    for (const file of ["contracts.test.ts", "endpoint-registry.test.mjs"]) {
        copyFileSync(new URL(file, import.meta.url), join(consumer, file));
    }
    run([
        tsc, "--module", "NodeNext", "--strict", "--noEmit",
        "--exactOptionalPropertyTypes", "--noUncheckedIndexedAccess", "contracts.test.ts",
    ]);
    run(["endpoint-registry.test.mjs"]);
} finally {
    rmSync(consumer, { recursive: true, force: true });
}
