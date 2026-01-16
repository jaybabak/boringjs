import path from "node:path";
import { build } from "vite";
import react from "@vitejs/plugin-react";

export type BuildOptions = {
  root: string;
  serverEntry?: string;
  clientOutDir?: string;
  serverOutDir?: string;
};

export async function buildApp(options: BuildOptions): Promise<void> {
  const root = options.root;
  const serverEntry = options.serverEntry ?? "entry-server.tsx";
  const clientOutDir = options.clientOutDir ?? "dist/client";
  const serverOutDir = options.serverOutDir ?? "dist/server";

  await build({
    root,
    plugins: [react()],
    build: {
      outDir: clientOutDir,
      rollupOptions: {
        input: path.join(root, "index.html"),
      },
    },
  });

  await build({
    root,
    plugins: [react()],
    build: {
      outDir: serverOutDir,
      ssr: path.join(root, serverEntry),
    },
  });
}
