import React from "react";
import { hydrateRoot } from "react-dom/client";
import { compileRoutePattern, matchRoute } from "@boringjs/boring-core";

type PageModule = {
  default: React.ComponentType<any>;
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

const match = matchRoute(manifest, window.location.pathname);
const pageModule = match ? pageModules[match.route.filePath] : null;

if (pageModule?.default) {
  const props = (window as any).__BORING_PROPS__ ?? {};
  hydrateRoot(
    document.getElementById("root") as HTMLElement,
    React.createElement(pageModule.default, props)
  );
}
