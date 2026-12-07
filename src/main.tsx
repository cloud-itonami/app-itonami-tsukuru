import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tsukuru-theme.css";
import { TsukuruApp } from "./components/TsukuruApp";
import { ItonamiOsdkRoot } from "./components/ItonamiOsdkRoot";
import { createTsukuruOsdkClient } from "./lib/tsukuru-osdk-client";

// Product entrypoint uses native Tauri IPC with zero caller-asserted principal and zero
// direct LocalFoundryV2Engine fallback. The Rust host owns session authentication and
// fails closed (403 MISSING_ACTOR_PRINCIPAL) until AWAI-4003 binds a verified host session.
const bundle = createTsukuruOsdkClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ItonamiOsdkRoot client={bundle.client}>
      <TsukuruApp bundle={bundle} />
    </ItonamiOsdkRoot>
  </StrictMode>,
);
