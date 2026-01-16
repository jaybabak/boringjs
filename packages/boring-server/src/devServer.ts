import fs from "node:fs";
import path from "node:path";
import type { AddressInfo } from "node:net";
import express, { type NextFunction, type Request, type Response } from "express";
import type { ViteDevServer } from "vite";
import { createServer as createViteServer } from "vite";
import react from "@vitejs/plugin-react";
import { buildRouteManifest, matchRoute, renderPage, type PageModule } from "@boringjs/boring-core";

export type DevServerOptions = {
  root: string;
  port?: number;
};

export async function startDevServer(options: DevServerOptions): Promise<ViteDevServer> {
  const root = options.root;
  const port = options.port ?? 5173;

  const app = express();
  const vite = await createViteServer({
    root,
    server: { middlewareMode: true },
    appType: "custom",
    plugins: [react()],
  });

  app.use(vite.middlewares);

  app.use("*", async (req: Request, res: Response, next: NextFunction) => {
    try {
      const url = req.originalUrl ?? "/";
      const { pathname } = new URL(url, "http://localhost");
      const pagesDir = path.join(root, "pages");
      const templatePath = path.join(root, "index.html");

      const manifest = buildRouteManifest(pagesDir);
      const match = matchRoute(manifest, pathname);

      if (!match) {
        res.status(404).send("Not found");
        return;
      }

      const rawTemplate = fs.readFileSync(templatePath, "utf-8");
      const template = await vite.transformIndexHtml(pathname, rawTemplate);

      const pageModule = (await vite.ssrLoadModule(match.route.filePath)) as PageModule;
      const { html } = await renderPage(pageModule, template, {
        params: match.params,
        req,
        res,
      });

      res.status(200).set({ "Content-Type": "text/html" }).end(html);
    } catch (error) {
      vite.ssrFixStacktrace(error as Error);
      next(error);
    }
  });

  const server = app.listen(port);
  const address = server.address() as AddressInfo | null;
  const resolvedPort = address?.port ?? port;

  console.log(`BoringJS dev server running at http://localhost:${resolvedPort}`);

  return vite;
}
