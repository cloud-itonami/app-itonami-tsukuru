import { fileURLToPath } from "node:url";
import { defineConfig, type PluginOption } from "vite";
import react from "@vitejs/plugin-react";
import { evaluateOsdkReactUiux, formatReportText } from "./scripts/ontologic-uiux-gate";

function ontologicUiuxBuildGate(): PluginOption {
  let rootDir = process.cwd();
  let isBuild = false;
  return {
    name: "itonami-osdk-react-uiux-gate",
    configResolved(config) {
      rootDir = config.root;
      isBuild = config.command === "build";
    },
    buildStart() {
      const report = evaluateOsdkReactUiux(rootDir);
      const summary = formatReportText(report);
      if (report.evaluation.verdict === "fail") {
        if (isBuild) this.error(summary);
        else this.warn(summary);
      } else if (isBuild) {
        console.log(summary);
      }
    },
  };
}

function resolveDevProxyTarget(rawTarget?: string): string | null {
  const trimmed = rawTarget?.trim();
  if (!trimmed) {
    return null;
  }
  const parsed = new URL(trimmed);
  if (parsed.username || parsed.password) {
    throw new Error(
      "URL_CREDENTIALS_FORBIDDEN: VITE_TSUKURU_OSDK_PROXY_TARGET must not embed credentials.",
    );
  }
  const host = parsed.hostname.toLowerCase();
  if (host === "gftd.co.jp" || host.endsWith(".gftd.co.jp") || host.includes(".gftd.")) {
    throw new Error(
      `GFTD_HOST_FORBIDDEN: VITE_TSUKURU_OSDK_PROXY_TARGET cannot target excluded host '${host}'.`,
    );
  }
  if (parsed.port === "8788") {
    throw new Error(
      "YATAVERSE_PORT_8788_FORBIDDEN: Port 8788 is reserved for local OSDK server isolation and must never be targeted.",
    );
  }
  return trimmed.replace(/\/+$/, "");
}

export default defineConfig(async () => {
  const plugins: PluginOption[] = [react(), ontologicUiuxBuildGate()];
  const proxyTarget = resolveDevProxyTarget(process.env.VITE_TSUKURU_OSDK_PROXY_TARGET);

  if (process.env.VITE_OSDK_DEVTOOLS === "1") {
    const { osdkDevTools } = await import("@osdk/react-devtools/vite");
    plugins.push(osdkDevTools({ enabled: true }));
  }

  if (process.env.VITE_OSDK_OAC === "1") {
    const { ontologyAsCode } = await import("@osdk/vite-plugin-oac");
    plugins.push(
      ontologyAsCode({
        ontologyDir: fileURLToPath(new URL("./ontology", import.meta.url)),
      }),
    );
  }

  return {
    plugins,
    resolve: {
      alias: {
        "@itonami/tsukuru-sdk": fileURLToPath(
          new URL("./ontology/sdk/dist/index.js", import.meta.url),
        ),
      },
    },
    ...(proxyTarget
      ? {
          server: {
            proxy: {
              "/api": {
                target: proxyTarget,
                changeOrigin: true,
              },
              "/ontologySubscriptions": {
                target: proxyTarget,
                ws: true,
                changeOrigin: true,
              },
            },
          },
        }
      : {}),
  };
});
