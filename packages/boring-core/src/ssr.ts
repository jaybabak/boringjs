import type { IncomingMessage, ServerResponse } from "node:http";
import type { ComponentType } from "react";
import React from "react";
import { renderToString } from "react-dom/server";

export type PageModule = {
  default: ComponentType<any>;
  getServerSideProps?: (ctx: RenderContext) => Promise<{ props: any }> | { props: any };
};

export type RenderContext = {
  params: Record<string, string>;
  req?: IncomingMessage;
  res?: ServerResponse;
};

export type RenderResult = {
  html: string;
  props: any;
};

const SSR_MARKER = "<!-- SSR output goes here -->";
const ROOT_DIV_PATTERN = /<div\s+id=["']root["']\s*>\s*<\/div>/u;

export function serializeProps(props: any): string {
  return JSON.stringify(props).replace(/</gu, "\\u003c");
}

export function injectHtml(template: string, appHtml: string, props: any): string {
  let html = template;
  const serializedProps = serializeProps(props);
  const propsScript = `<script>window.__BORING_PROPS__=${serializedProps}</script>`;

  if (html.includes(SSR_MARKER)) {
    html = html.replace(SSR_MARKER, appHtml);
  } else if (ROOT_DIV_PATTERN.test(html)) {
    html = html.replace(ROOT_DIV_PATTERN, `<div id="root">${appHtml}</div>`);
  } else {
    html = html.replace("</body>", `<div id="root">${appHtml}</div></body>`);
  }

  if (html.includes("</body>")) {
    html = html.replace("</body>", `${propsScript}</body>`);
  } else {
    html += propsScript;
  }

  return html;
}

export async function renderPage(
  pageModule: PageModule,
  template: string,
  ctx: RenderContext
): Promise<RenderResult> {
  if (!pageModule?.default) {
    throw new Error("Page module is missing a default export component.");
  }

  const getServerSideProps = pageModule.getServerSideProps;
  const data = getServerSideProps ? await getServerSideProps(ctx) : { props: {} };
  const props = data?.props ?? {};

  const element = React.createElement(pageModule.default, props);
  const appHtml = renderToString(element);
  const html = injectHtml(template, appHtml, props);

  return { html, props };
}
