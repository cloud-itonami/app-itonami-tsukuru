import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/tsukuru-theme.css";
import { TsukuruApp } from "./components/TsukuruApp";
import { ItonamiOsdkRoot } from "./components/ItonamiOsdkRoot";
import { createTsukuruOsdkClient } from "./lib/tsukuru-osdk-client";

const bundle = createTsukuruOsdkClient();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ItonamiOsdkRoot client={bundle.client}>
      <TsukuruApp bundle={bundle} />
    </ItonamiOsdkRoot>
  </StrictMode>,
);
