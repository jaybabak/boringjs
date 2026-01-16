import type { ComponentType } from "react";
import type { Request, Response } from "express";
import { compileRoutePattern, matchRoute, renderPage } from "@boringjs/boring-core";

type PageModule = {
  default: ComponentType<any>;
  getServerSideProps?: (ctx: {
    params: Record<string, string>;
    req?: Request;
    res?: Response;
  }) => Promise<{ props: any }> | { props: any };
};

type RouteEntry = {
  routePath: string;
  filePath: string;
  pattern: ReturnType<typeof compileRoutePattern>;
};

const pageModules = import.meta.glob<PageModule>("./pages/**/*.{js,jsx,ts,tsx}", {
  eager: true,
});

function normalizeGlobRoute(relativePath: string): string {
  const withoutExt = relativePath.replace(/\.[^/.]+$/u, "");
  const segments = withoutExt.split("/").map((segment) => {
    if (segment.startsWith("[") && segment.endsWith("]")) {
      return `:${segment.slice(1, -1)}`;
    }

    return segment;
  });

  let routePath = `/${segments.join("/")}`;
  routePath = routePath.replace(/\/index$/u, "");
  routePath = routePath.replace(/\/+/gu, "/");

  return routePath === "" ? "/" : routePath;
}

const manifest: RouteEntry[] = Object.keys(pageModules)
  .map((filePath) => {
    const relativePath = filePath.replace(/^\.\/pages\//u, "");
    const routePath = normalizeGlobRoute(relativePath);

    return {
      routePath,
      filePath,
      pattern: compileRoutePattern(routePath),
    };
  })
  .sort((a, b) => a.routePath.localeCompare(b.routePath));

export async function render(
  url: string,
  template: string,
  ctx: { req: Request; res: Response }
): Promise<{ html: string; status?: number }> {
  const { pathname } = new URL(url, "http://localhost");
  const match = matchRoute(manifest, pathname);

  if (!match) {
    return { html: "Not found", status: 404 };
  }

  const pageModule = pageModules[match.route.filePath];
  if (!pageModule) {
    return { html: "Not found", status: 404 };
  }

  const { html } = await renderPage(pageModule, template, {
    params: match.params,
    req: ctx.req,
    res: ctx.res,
  });

  return { html, status: 200 };
}
