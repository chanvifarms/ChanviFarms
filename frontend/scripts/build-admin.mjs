// Builds the admin panel (../admin, Vite base '/admin/') and copies it into
// frontend/dist/admin, so one static deploy serves the site at / and the
// admin panel at /admin/. Runs after `vite build` (see "build" in package.json).
//
// Hosting needs one rewrite so admin deep links work on refresh:
//   /admin/*  ->  /admin/index.html   (listed BEFORE the  /*  ->  /index.html  rule)
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const frontendDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const adminDir = resolve(frontendDir, "../admin");
const adminDist = resolve(adminDir, "dist");
const target = resolve(frontendDir, "dist/admin");

// Use the same npm that launched this build (npm_execpath), not whatever
// `npm` happens to be first on PATH inside node_modules/.bin folders.
const npm = process.env.npm_execpath
  ? `"${process.execPath}" "${process.env.npm_execpath}"`
  : "npm";
// ADMIN_BASE makes the admin build use /admin/ paths (its standalone build uses /)
const run = (args) =>
  execSync(`${npm} ${args}`, { cwd: adminDir, stdio: "inherit", env: { ...process.env, ADMIN_BASE: "/admin/" } });

if (!existsSync(resolve(adminDir, "package.json"))) {
  console.error(`[build-admin] admin app not found at ${adminDir}`);
  process.exit(1);
}

console.log("[build-admin] installing admin dependencies...");
// `npm ci` deletes node_modules first, which fails on Windows while a dev
// server holds its files; reuse an existing install, else do a clean one.
const hasModules = existsSync(resolve(adminDir, "node_modules"));
const hasLock = existsSync(resolve(adminDir, "package-lock.json"));
run(!hasModules && hasLock ? "ci --no-audit --no-fund" : "install --no-audit --no-fund");

console.log("[build-admin] building admin...");
run("run build");

rmSync(target, { recursive: true, force: true });
cpSync(adminDist, target, { recursive: true });
console.log(`[build-admin] copied admin build to ${target}`);
