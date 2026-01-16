import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import express, { type Request, type Response } from "express";

export type ProdServerOptions = {
  root: string;
  port?: number;
};

type RenderFunction = (
  url: string,
  template: string,
  ctx: { req: Request; res: Response }
) => Promise<{ html: string; status?: number }>;

export async function startProdServer(options: ProdServerOptions): Promise<void> {
  const root = options.root;
  const port = options.port ?? 4173;
  const clientDist = path.join(root, "dist", "client");
  const serverEntry = path.join(root, "dist", "server", "entry-server.js");

  const templatePath = path.join(clientDist, "index.html");
  const template = fs.readFileSync(templatePath, "utf-8");

  const app = express();
  app.use(express.static(clientDist));

  const entryModule = await import(pathToFileURL(serverEntry).href);
  const render = entryModule.render as RenderFunction;

  if (!render) {
    throw new Error("Server entry does not export a render() function.");
  }

  app.use("*", async (req: Request, res: Response) => {
    try {
      const { html, status } = await render(req.originalUrl ?? "/", template, {
        req,
        res,
      });

      res.status(status ?? 200).set({ "Content-Type": "text/html" }).end(html);
    } catch (error) {
      console.error(error);
      res.status(500).send("Internal Server Error");
    }
  });

  app.listen(port, () => {
    console.log(`BoringJS production server running at http://localhost:${port}`);
  });
}
