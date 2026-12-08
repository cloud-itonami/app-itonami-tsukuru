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

export default defineConfig(async () => {
  const plugins: PluginOption[] = [react(), ontologicUiuxBuildGate()];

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
    server: {
      proxy: {
        "/api": {
          target: "http://127.0.0.1:8788",
          changeOrigin: true,
        },
        "/ontologySubscriptions": {
          target: "http://127.0.0.1:8788",
          ws: true,
          changeOrigin: true,
        },
      },
    },
  };
});
