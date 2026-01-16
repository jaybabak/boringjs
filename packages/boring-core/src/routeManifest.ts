import fs from "node:fs";
import path from "node:path";

const PAGE_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);

export type RoutePattern = {
  regex: RegExp;
  paramNames: string[];
};

export type RouteEntry = {
  routePath: string;
  filePath: string;
  pattern: RoutePattern;
};

export type RouteMatch = {
  route: RouteEntry;
  params: Record<string, string>;
};

function isPageFile(filePath: string): boolean {
  return PAGE_EXTENSIONS.has(path.extname(filePath));
}

export function normalizeRoute(filePath: string): string {
  const withoutExt = filePath.replace(path.extname(filePath), "");
  const segments = withoutExt.split(path.sep).map((segment) => {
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

function walkPagesDir(pagesDir: string, currentDir = ""): RouteEntry[] {
  const dirPath = path.join(pagesDir, currentDir);
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  const routes: RouteEntry[] = [];

  for (const entry of entries) {
    const entryPath = path.join(dirPath, entry.name);
    const relativePath = path.join(currentDir, entry.name);

    if (entry.isDirectory()) {
      routes.push(...walkPagesDir(pagesDir, relativePath));
      continue;
    }

    if (!isPageFile(entryPath)) {
      continue;
    }

    const routePath = normalizeRoute(relativePath);

    routes.push({
      routePath,
      filePath: entryPath,
      pattern: compileRoutePattern(routePath),
    });
  }

  return routes;
}

export function buildRouteManifest(pagesDir: string): RouteEntry[] {
  const routes = walkPagesDir(pagesDir);

  return routes.sort((a, b) => a.routePath.localeCompare(b.routePath));
}

export function compileRoutePattern(routePath: string): RoutePattern {
  const paramNames: string[] = [];
  const pattern = routePath
    .split("/")
    .map((segment) => {
      if (segment.startsWith(":")) {
        paramNames.push(segment.slice(1));
        return "([^/]+)";
      }

      return segment.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    })
    .join("/");

  return {
    regex: new RegExp(`^${pattern}$`, "u"),
    paramNames,
  };
}

export function matchRoute(manifest: RouteEntry[], urlPath: string): RouteMatch | null {
  const cleanPath = urlPath.replace(/\/+/gu, "/");

  for (const route of manifest) {
    const match = route.pattern.regex.exec(cleanPath);

    if (!match) {
      continue;
    }

    const params: Record<string, string> = {};
    route.pattern.paramNames.forEach((name, index) => {
      params[name] = match[index + 1];
    });

    return {
      route,
      params,
    };
  }

  return null;
}
