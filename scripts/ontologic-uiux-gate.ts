/**
 * Ontologic OSDK React UI/UX Build-Time Gate (`osdk-react-uiux-gate`)
 *
 * Replaces legacy Figma-first design blocking with deterministic, build-time ontologic
 * evaluation of Palantir `@osdk/react` & `@osdk/react-components` UI/UX architecture
 * grounded in https://palantir.github.io/osdk-ts/llms.txt.
 *
 * Usage:
 *   node scripts/ontologic-uiux-gate.mts [--cwd <appDir>] [--json] [--warn-only] [--emit-osdk <out.json>]
 */
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export type UiuxRuleSeverity = "error" | "warn";

export interface UiuxRuleSpecRow {
  ruleId: string;
  title: string;
  category: "reactivity" | "actions" | "foundry-contract" | "a11y-security" | "architecture";
  severity: UiuxRuleSeverity;
  llmsRef: string;
  description: string;
}

export interface UiuxViolationFindingRow {
  findingId: string;
  evaluationId: string;
  ruleId: string;
  severity: UiuxRuleSeverity;
  filePath: string;
  lineNumber: number;
  evidence: string;
  remediation: string;
}

export interface UiuxOntologicReport {
  ontologyRid: "ri.ontology.yataverse.ontology.osdk-react-uiux-gate";
  surface: {
    surfaceId: string;
    appName: string;
    repoPath: string;
    osdkReactVersion: string;
    ontologyRid: string;
    objectTypeCount: number;
    actionTypeCount: number;
    lastVerdict: "pass" | "fail";
    lastScore: number;
    updatedAt: string;
  };
  evaluation: {
    evaluationId: string;
    surfaceId: string;
    appName: string;
    verdict: "pass" | "fail";
    score: number;
    errorCount: number;
    warnCount: number;
    reactHookHits: number;
    componentHits: number;
    gitHead: string;
    evaluatedAt: string;
  };
  rules: UiuxRuleSpecRow[];
  findings: UiuxViolationFindingRow[];
  receipt: {
    receiptId: string;
    evaluationId: string;
    verdict: "pass" | "fail";
    score: number;
    artifactSha256: string;
    recordedAt: string;
  };
}

export const UIUX_RULES: readonly UiuxRuleSpecRow[] = [
  {
    ruleId: "osdk-provider-root",
    title: "OsdkProvider Root Mounted",
    category: "reactivity",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/client.md",
    description: "React tree must mount <OsdkProvider> (or <ItonamiOsdkRoot> wrapping OsdkProvider) so all hooks share one normalized cache.",
  },
  {
    ruleId: "osdk-react-hooks-active",
    title: "Active @osdk/react Hooks Usage",
    category: "reactivity",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/react.md",
    description: "Apps installing @osdk/react must actively query/mutate via useOsdkObjects/useOsdkObject/useLinks/useObjectSet/useOsdkAggregation/useOsdkAction instead of shell-only provider wrappers.",
  },
  {
    ruleId: "no-raw-engine-getrows-in-ui",
    title: "No Manual engine.getRows / fetchPage Loops in React UI",
    category: "reactivity",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/react/objects.md",
    description: "React UI components (src/components, src/shell) must not bypass @osdk/react normalized cache with bundle.engine.getRows(), revisionTick hacks, or manual bundle.client(...).fetchPage() loops.",
  },
  {
    ruleId: "no-raw-client-applyaction-in-ui",
    title: "No Raw client(action).applyAction in React UI",
    category: "actions",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/react/actions.md",
    description: "React UI components must trigger mutations via useOsdkAction or ActionForm so the shared cache updates automatically.",
  },
  {
    ruleId: "osdk-foundry-v2-fullmetadata-contract",
    title: "Local Foundry v2 ObservableClient Contract",
    category: "foundry-contract",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/concepts/caching.md",
    description: "local-foundry-v2.ts must return real properties, icon, and status:'ACTIVE' from /objectTypes/{name}/fullMetadata and return edits from /actions/{name}/apply so @osdk/react ObservableClient hydrates and invalidates cleanly.",
  },
  {
    ruleId: "no-dangerously-set-inner-html",
    title: "XSS-Safe Pure React Rendering",
    category: "a11y-security",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/components.md",
    description: "Zero dangerouslySetInnerHTML in React UI components.",
  },
  {
    ruleId: "no-jp-go-dds-legacy",
    title: "Zero Legacy jp-go-dds",
    category: "architecture",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/components/prerequisites.md",
    description: "Zero jp-go-dds, dds.css, or dads-* legacy styles; use @osdk/react-components + OsdkThemeProvider.",
  },
  {
    ruleId: "no-figma-first-rule-leak",
    title: "Legacy Figma-First Blocker Pruned",
    category: "architecture",
    severity: "error",
    llmsRef: "https://palantir.github.io/osdk-ts/llms.txt",
    description: "App source and build scripts must not enforce legacy figma-first blocking rules.",
  },
  {
    ruleId: "uiux-a11y-and-theme-surface",
    title: "OsdkThemeProvider + A11y Landmarks & Alert Surface",
    category: "a11y-security",
    severity: "warn",
    llmsRef: "https://palantir.github.io/osdk-ts/concepts/loading-and-errors.md",
    description: "UI should wire OsdkThemeProvider/useOsdkTheme, semantic landmarks (<main> / aria-label), and role='alert' / role='status' feedback.",
  },
];

const SKIP_DIRS = new Set(["node_modules", ".git", "dist", "target", "build", "sdk", "generated", "src-tauri", "test", "__tests__"]);

function collectFiles(rootDir: string, exts: RegExp): string[] {
  const out: string[] = [];
  function walk(dir: string) {
    let entries;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name.startsWith(".")) continue;
      const full = join(dir, e.name);
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name)) continue;
        walk(full);
      } else if (e.isFile() && exts.test(e.name) && !e.name.endsWith(".d.ts") && !/\.test\.(ts|tsx|mts)$/.test(e.name)) {
        out.push(full);
      }
    }
  }
  if (existsSync(rootDir) && statSync(rootDir).isDirectory()) walk(rootDir);
  return out;
}

function findLineNumber(content: string, re: RegExp): number {
  const idx = content.search(re);
  if (idx < 0) return 1;
  return content.slice(0, idx).split(/\r?\n/).length;
}

function getGitHead(cwd: string): string {
  try {
    return execSync("git rev-parse --short HEAD", { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return "no-git";
  }
}

export function evaluateOsdkReactUiux(appDirInput: string): UiuxOntologicReport {
  const appDir = resolve(appDirInput);
  const nowIso = new Date().toISOString();
  const pkgPath = join(appDir, "package.json");
  const pkg = existsSync(pkgPath)
    ? (JSON.parse(readFileSync(pkgPath, "utf8")) as {
        name?: string;
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      })
    : {};
  const appName = pkg.name ?? basename(appDir);
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };
  const osdkReactVersion = deps["@osdk/react"] ?? "none";

  // Read Ontology IR summary if present
  let ontologyRid = "unknown";
  let objectTypeCount = 0;
  let actionTypeCount = 0;
  const ontJsonPath = join(appDir, "ontology", "ontology.json");
  if (existsSync(ontJsonPath)) {
    try {
      const ir = JSON.parse(readFileSync(ontJsonPath, "utf8")) as {
        ontology?: {
          ontologyRid?: string;
          objectTypes?: Record<string, unknown>;
          actionTypes?: Record<string, unknown>;
        };
      };
      ontologyRid = ir.ontology?.ontologyRid ?? ontologyRid;
      objectTypeCount = Object.keys(ir.ontology?.objectTypes ?? {}).length;
      actionTypeCount = Object.keys(ir.ontology?.actionTypes ?? {}).length;
    } catch {
      // ignore malformed IR
    }
  }

  const srcDir = join(appDir, "src");
  const srcFiles = collectFiles(srcDir, /\.(ts|tsx|mts|css)$/);
  const uiFiles = srcFiles.filter((f) => {
    const rel = relative(appDir, f).replace(/\\/g, "/");
    return /\.(tsx)$/.test(rel) && !rel.startsWith("src/lib/") && !rel.startsWith("src/consent/");
  });

  const evaluationId = `uiux-eval-${createHash("sha256").update(`${appName}:${nowIso}`).digest("hex").slice(0, 12)}`;
  const surfaceId = `surface:${appName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const findings: UiuxViolationFindingRow[] = [];
  let findingSeq = 0;
  const addFinding = (
    ruleId: string,
    severity: UiuxRuleSeverity,
    filePath: string,
    lineNumber: number,
    evidence: string,
    remediation: string,
  ) => {
    findingSeq += 1;
    findings.push({
      findingId: `${evaluationId}:f${findingSeq}`,
      evaluationId,
      ruleId,
      severity,
      filePath,
      lineNumber,
      evidence,
      remediation,
    });
  };

  let hasProvider = false;
  let hasTheme = false;
  let hasLandmark = false;
  let hasAlertOrStatus = false;
  let reactHookHits = 0;
  let componentHits = 0;

  const HOOK_RE = /\b(useOsdkObjects|useOsdkObject|useLinks|useObjectSet|useStableObjectSet|useOsdkAggregation|useOsdkAction|useObservableClient|useOsdkMetadata)\b/g;
  const COMP_RE = /\b(ObjectTable|FilterList|ActionForm|BaseMarkdownViewer|BaseImageViewer|BaseXmlViewer|BaseAipAgentChat|AipAgentChat)\b/g;

  for (const file of srcFiles) {
    const rel = relative(appDir, file).replace(/\\/g, "/");
    const txt = readFileSync(file, "utf8");

    if (/\bOsdkProvider\b|\bItonamiOsdkRoot\b/.test(txt)) hasProvider = true;
    if (/\bOsdkThemeProvider\b|\buseOsdkTheme\b/.test(txt)) hasTheme = true;
    if (/<main\b|role=["']main["']|aria-label=/.test(txt)) hasLandmark = true;
    if (/role=["'](alert|status)["']/.test(txt)) hasAlertOrStatus = true;

    const hookMatches = txt.match(HOOK_RE);
    if (hookMatches) reactHookHits += hookMatches.length;
    const compMatches = txt.match(COMP_RE);
    if (compMatches) componentHits += compMatches.length;

    if (/\bdangerouslySetInnerHTML\b/.test(txt)) {
      addFinding(
        "no-dangerously-set-inner-html",
        "error",
        rel,
        findLineNumber(txt, /\bdangerouslySetInnerHTML\b/),
        "dangerouslySetInnerHTML detected",
        "Render structured React elements (or BaseMarkdownViewer) instead of dangerouslySetInnerHTML.",
      );
    }

    if (/\bjp-go-dds\b|dds\.css|dads-[a-z]/.test(txt)) {
      addFinding(
        "no-jp-go-dds-legacy",
        "error",
        rel,
        findLineNumber(txt, /\bjp-go-dds\b|dds\.css|dads-[a-z]/),
        "Legacy jp-go-dds reference detected",
        "Migrate styling to @osdk/react-components/styles.css + OsdkThemeProvider.",
      );
    }

    if (/figma[\s-]?first|Figma\s*設計ファースト/i.test(txt)) {
      addFinding(
        "no-figma-first-rule-leak",
        "error",
        rel,
        findLineNumber(txt, /figma[\s-]?first|Figma\s*設計ファースト/i),
        "Legacy Figma-first rule reference detected",
        "Prune legacy Figma-first rule and use osdk-react-uiux-gate ontologic build evaluation.",
      );
    }
  }

  // UI-component-specific reactivity & action checks
  for (const file of uiFiles) {
    const rel = relative(appDir, file).replace(/\\/g, "/");
    const txt = readFileSync(file, "utf8");

    if (/\.engine\.getRows\s*\(/.test(txt)) {
      addFinding(
        "no-raw-engine-getrows-in-ui",
        "error",
        rel,
        findLineNumber(txt, /\.engine\.getRows\s*\(/),
        "Direct bundle.engine.getRows(...) in React UI component",
        "Replace manual engine.getRows(...) + revisionTick with useOsdkObjects(ObjectType) from @osdk/react.",
      );
    }
    if (/\bclient\s*\([^)]+\)\s*\.fetchPage\s*\(/.test(txt)) {
      addFinding(
        "no-raw-engine-getrows-in-ui",
        "error",
        rel,
        findLineNumber(txt, /\bclient\s*\([^)]+\)\s*\.fetchPage\s*\(/),
        "Direct client(...).fetchPage(...) in React UI component",
        "Replace manual fetchPage() + useEffect with useOsdkObjects(...) from @osdk/react.",
      );
    }
    if (/\bclient\s*\([^)]+\)\s*\.applyAction\s*\(/.test(txt)) {
      addFinding(
        "no-raw-client-applyaction-in-ui",
        "error",
        rel,
        findLineNumber(txt, /\bclient\s*\([^)]+\)\s*\.applyAction\s*\(/),
        "Direct client(action).applyAction(...) in React UI component",
        "Replace raw client(action).applyAction with useOsdkAction(action) (validateAction + applyAction) from @osdk/react.",
      );
    }
  }

  if (!hasProvider) {
    addFinding(
      "osdk-provider-root",
      "error",
      "src/main.tsx",
      1,
      "Missing <OsdkProvider> / <ItonamiOsdkRoot>",
      "Wrap the root React tree in <OsdkProvider client={client}> (via ItonamiOsdkRoot).",
    );
  }

  if (reactHookHits === 0 && componentHits === 0) {
    addFinding(
      "osdk-react-hooks-active",
      "error",
      "src/",
      1,
      "Zero @osdk/react hooks or @osdk/react-components usages found",
      "Wire useOsdkObjects / useOsdkAction (and ObjectTable / ActionForm where appropriate) per https://palantir.github.io/osdk-ts/llms.txt.",
    );
  }

  // Local Foundry v2 ObservableClient contract check
  const localFoundryPath = join(appDir, "src", "lib", "local-foundry-v2.ts");
  if (existsSync(localFoundryPath)) {
    const lfTxt = readFileSync(localFoundryPath, "utf8");
    const hasEmptyProps = /properties:\s*\{\s*\}\s*,/.test(lfTxt);
    const hasIcon = /icon:\s*\{\s*type:\s*["']blueprint["']/.test(lfTxt);
    const hasEdits = /type:\s*["']edits["']/.test(lfTxt);
    if (hasEmptyProps || !hasIcon) {
      addFinding(
        "osdk-foundry-v2-fullmetadata-contract",
        "error",
        "src/lib/local-foundry-v2.ts",
        findLineNumber(lfTxt, /fullMetadata/),
        `fullMetadata missing ${[hasEmptyProps ? "non-empty properties" : "", !hasIcon ? "icon:{type:'blueprint',...}" : ""].filter(Boolean).join(" & ")}`,
        "Populate objectType.properties from ontology.json and include icon:{type:'blueprint',color:'#2D72D2',name:'cube'} + status:'ACTIVE' so @osdk/react ObservableClient hydrates objects.",
      );
    }
    if (!hasEdits) {
      addFinding(
        "osdk-foundry-v2-fullmetadata-contract",
        "error",
        "src/lib/local-foundry-v2.ts",
        findLineNumber(lfTxt, /apply/),
        "actions/{action}/apply response missing edits payload",
        "Return edits:{type:'edits',edits:[...],...} on VALIDATE_AND_EXECUTE so useOsdkAction invalidates the @osdk/react cache automatically.",
      );
    }
  }

  if (!hasTheme || !hasLandmark || !hasAlertOrStatus) {
    const missing = [
      !hasTheme ? "OsdkThemeProvider/useOsdkTheme" : "",
      !hasLandmark ? "<main>/aria-label landmark" : "",
      !hasAlertOrStatus ? "role='alert'|'status'" : "",
    ].filter(Boolean);
    addFinding(
      "uiux-a11y-and-theme-surface",
      "warn",
      "src/",
      1,
      `Missing UI/UX surface checks: ${missing.join(", ")}`,
      "Ensure OsdkThemeProvider, semantic landmarks, and role='alert'/'status' live regions are present.",
    );
  }

  const errorCount = findings.filter((f) => f.severity === "error").length;
  const warnCount = findings.filter((f) => f.severity === "warn").length;
  const score = Math.max(0, Math.min(100, 100 - errorCount * 18 - warnCount * 6));
  const verdict: "pass" | "fail" = errorCount === 0 ? "pass" : "fail";
  const gitHead = getGitHead(appDir);

  const canonicalPayload = JSON.stringify({ appName, verdict, score, errorCount, warnCount, findings });
  const artifactSha256 = createHash("sha256").update(canonicalPayload).digest("hex");

  return {
    ontologyRid: "ri.ontology.yataverse.ontology.osdk-react-uiux-gate",
    surface: {
      surfaceId,
      appName,
      repoPath: appDir,
      osdkReactVersion,
      ontologyRid,
      objectTypeCount,
      actionTypeCount,
      lastVerdict: verdict,
      lastScore: score,
      updatedAt: nowIso,
    },
    evaluation: {
      evaluationId,
      surfaceId,
      appName,
      verdict,
      score,
      errorCount,
      warnCount,
      reactHookHits,
      componentHits,
      gitHead,
      evaluatedAt: nowIso,
    },
    rules: [...UIUX_RULES],
    findings,
    receipt: {
      receiptId: `rcpt-uiux-${artifactSha256.slice(0, 12)}`,
      evaluationId,
      verdict,
      score,
      artifactSha256,
      recordedAt: nowIso,
    },
  };
}

export function formatReportText(report: UiuxOntologicReport): string {
  const lines: string[] = [
    `[osdk-react-uiux-gate] ${report.surface.appName} -> ${report.evaluation.verdict.toUpperCase()} (score ${report.evaluation.score}/100, errors=${report.evaluation.errorCount}, warns=${report.evaluation.warnCount}, hooks=${report.evaluation.reactHookHits}, components=${report.evaluation.componentHits}, receipt=${report.receipt.receiptId})`,
  ];
  for (const f of report.findings) {
    lines.push(`  [${f.severity.toUpperCase()}] ${f.ruleId} (${f.filePath}:${f.lineNumber}) — ${f.evidence}`);
    lines.push(`    -> ${f.remediation}`);
  }
  return lines.join("\n");
}

// CLI entrypoint (handles spaces in paths via pathToFileURL)
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  let targetDir = process.cwd();
  let jsonMode = false;
  let warnOnly = false;
  let emitPath: string | null = null;

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--cwd" && args[i + 1]) targetDir = args[++i];
    else if (args[i] === "--json") jsonMode = true;
    else if (args[i] === "--warn-only") warnOnly = true;
    else if (args[i] === "--emit-osdk" && args[i + 1]) emitPath = args[++i];
  }

  const report = evaluateOsdkReactUiux(targetDir);
  if (emitPath) {
    writeFileSync(emitPath, JSON.stringify(report, null, 2) + "\n", "utf8");
  }
  if (jsonMode) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatReportText(report));
  }
  if (report.evaluation.verdict === "fail" && !warnOnly) {
    process.exit(1);
  }
}
