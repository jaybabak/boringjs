#!/usr/bin/env node
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { Command } from "commander";
import { startDevServer, buildApp, startProdServer } from "@boringjs/boring-server";

const program = new Command();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveRoot(rootArg?: string): string {
  return rootArg ? path.resolve(process.cwd(), rootArg) : process.cwd();
}

program
  .name("boring")
  .description("BoringJS CLI")
  .version("0.1.0");

program
  .command("dev")
  .description("Start the dev server")
  .option("-p, --port <port>", "Port to run the dev server on", "5173")
  .argument("[root]", "Project root", ".")
  .action(async (root, options) => {
    const resolvedRoot = resolveRoot(root);
    const port = Number(options.port);
    await startDevServer({ root: resolvedRoot, port });
  });

program
  .command("build")
  .description("Build the client and server bundles")
  .option("--client-out <dir>", "Client output directory", "dist/client")
  .option("--server-out <dir>", "Server output directory", "dist/server")
  .option("--server-entry <file>", "Server entry file", "entry-server.tsx")
  .argument("[root]", "Project root", ".")
  .action(async (root, options) => {
    const resolvedRoot = resolveRoot(root);
    await buildApp({
      root: resolvedRoot,
      clientOutDir: options.clientOut,
      serverOutDir: options.serverOut,
      serverEntry: options.serverEntry,
    });
  });

program
  .command("start")
  .description("Start the production server")
  .option("-p, --port <port>", "Port to run the production server on", "4173")
  .argument("[root]", "Project root", ".")
  .action(async (root, options) => {
    const resolvedRoot = resolveRoot(root);
    const port = Number(options.port);
    await startProdServer({ root: resolvedRoot, port });
  });

program
  .command("new")
  .description("Create a new BoringJS project")
  .argument("<name>", "Project directory name")
  .action((name) => {
    const targetDir = path.resolve(process.cwd(), name);
    const templateDir = path.resolve(__dirname, "../templates/basic");

    if (fs.existsSync(targetDir)) {
      console.error(`Directory already exists: ${targetDir}`);
      process.exit(1);
    }

    fs.mkdirSync(targetDir, { recursive: true });
    copyDir(templateDir, targetDir);

    console.log(`Created BoringJS project in ${targetDir}`);
  });

function copyDir(fromDir: string, toDir: string): void {
  const entries = fs.readdirSync(fromDir, { withFileTypes: true });
  for (const entry of entries) {
    const src = path.join(fromDir, entry.name);
    const dest = path.join(toDir, entry.name);

    if (entry.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      copyDir(src, dest);
    } else {
      fs.copyFileSync(src, dest);
    }
  }
}

program.parse(process.argv);
