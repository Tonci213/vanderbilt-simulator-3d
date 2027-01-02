import {analyticsDashboard} from './analyticsDashboard.ts';
import {multiplayer} from "./multiplayer";
import template from "../game.html?raw";
import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

declare const __CAMPUS_ASSETS__: { main: string, css: string } | null;
const assets = __CAMPUS_ASSETS__;
const html = assets ? template
  .replace(/<link rel="stylesheet" href="[\w-]+\.css">/g, "")
  .replace("</head>", '<link rel="modulepreload" href="' + assets.main + '"><link rel="stylesheet" href="' + assets.css + '"></head>')
  .replace('src="app.js"', 'src="' + assets.main + '"') : template;
const worker = {
  fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const path = new URL(request.url).pathname;
    if (path === '/analytics' || path === '/analytics/') return analyticsDashboard(request,env.DB,env.ANALYTICS_OWNER_EMAIL);
    if (path === '/api/game-analytics-name' || path === '/api/game-analytics' || path === '/api/presence' || path === '/api/whisper' || path === '/api/visitor-record') return multiplayer(request,env.DB);
    if (path === '/' || path === '/index.html') return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}});
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    return runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
  },
};

export default worker;
