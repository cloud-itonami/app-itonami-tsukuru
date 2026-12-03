import type { Client } from "@osdk/client";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { TsukuruRoute } from "../lib/tsukuru-osdk-client";

export interface TsukuruValidationPreview {
  valid: boolean;
  reason?: string;
  previewLines?: string[];
}

export interface TsukuruActionConfirmDialogProps<TParams> {
  title: string;
  triggerLabel: string;
  confirmLabel?: string;
  cancelLabel?: string;
  initialText?: string;
  textLabel?: string;
  textPlaceholder?: string;
  showTextInput?: boolean;
  buildParameters: (inputText: string) => TParams;
  validateDryRun: (params: TParams, boundClient?: Client) => Promise<TsukuruValidationPreview>;
  applyAction: (params: TParams, boundClient?: Client) => Promise<void>;
  getCurrentRoute?: () => TsukuruRoute;
  runWithBoundRoute?: <T>(
    route: TsukuruRoute,
    fn: (boundClient: Client) => Promise<T>,
  ) => Promise<T>;
  disabled?: boolean;
  triggerVariant?: "default" | "primary" | "danger";
  onCommitted?: () => void;
}

export function TsukuruActionConfirmDialog<TParams>({
  title,
  triggerLabel,
  confirmLabel = "実行を確定",
  cancelLabel = "キャンセル",
  initialText = "",
  textLabel = "パラメータ / 対象",
  textPlaceholder = "入力してください",
  showTextInput = true,
  buildParameters,
  validateDryRun,
  applyAction,
  getCurrentRoute,
  runWithBoundRoute,
  disabled = false,
  triggerVariant = "primary",
  onCommitted,
}: TsukuruActionConfirmDialogProps<TParams>) {
  const inputId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const confirmRef = useRef<HTMLButtonElement | null>(null);
  const alertRef = useRef<HTMLDivElement | null>(null);

  const [inputText, setInputText] = useState(initialText);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "validating" | "submitting" | "success" | "error">("idle");
  const [preview, setPreview] = useState<TsukuruValidationPreview | null>(null);
  const [validatedBinding, setValidatedBinding] = useState<{
    params: TParams;
    route: TsukuruRoute;
  } | null>(null);
  const [errorSummary, setErrorSummary] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    setInputText(initialText);
    setValidatedBinding(null);
  }, [initialText]);

  useEffect(() => {
    if (open) {
      confirmRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open && phase === "error" && errorSummary) {
      alertRef.current?.focus();
    }
  }, [open, phase, errorSummary]);

  async function handleOpenPreview() {
    setErrorSummary(null);
    setStatusMessage(null);
    setValidatedBinding(null);
    setPhase("validating");
    try {
      const routeAtValidation: TsukuruRoute = getCurrentRoute ? getCurrentRoute() : "local-inprocess";
      const params = buildParameters(inputText);
      const result = runWithBoundRoute
        ? await runWithBoundRoute(routeAtValidation, (boundClient) =>
            validateDryRun(params, boundClient),
          )
        : await validateDryRun(params);
      setPreview(result);
      if (!result.valid) {
        setPhase("error");
        setErrorSummary(result.reason ?? "OSDK 事前検証 (VALIDATE_ONLY) に失敗しました。");
        return;
      }
      setValidatedBinding({ params, route: routeAtValidation });
      setPhase("idle");
      setOpen(true);
    } catch (error) {
      setPhase("error");
      setErrorSummary(error instanceof Error ? error.message : String(error));
    }
  }

  function handleClose() {
    if (phase === "submitting") {
      return;
    }
    setOpen(false);
    setValidatedBinding(null);
    triggerRef.current?.focus();
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    const native = event.nativeEvent as unknown as { isComposing?: boolean; keyCode?: number };
    if (event.key === "Enter" && !native.isComposing && native.keyCode !== 229) {
      event.preventDefault();
      void handleOpenPreview();
    }
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (phase === "submitting") {
        return;
      }
      handleClose();
      return;
    }
    if (event.key === "Tab") {
      const focusables = [cancelRef.current, confirmRef.current].filter(
        (el): el is HTMLButtonElement => Boolean(el && !el.disabled),
      );
      if (focusables.length === 0) return;
      event.preventDefault();
      const active = document.activeElement;
      const currentIndex = focusables.indexOf(active as HTMLButtonElement);
      const nextIndex = event.shiftKey
        ? currentIndex <= 0
          ? focusables.length - 1
          : currentIndex - 1
        : currentIndex === -1 || currentIndex >= focusables.length - 1
          ? 0
          : currentIndex + 1;
      focusables[nextIndex]?.focus();
    }
  }

  async function handleConfirmCommit() {
    setErrorSummary(null);
    const binding = validatedBinding;
    if (!binding) {
      setOpen(false);
      setPhase("error");
      setErrorSummary("事前検証の束縛情報が無効なため実行を中止しました。");
      return;
    }

    const currentRoute: TsukuruRoute = getCurrentRoute ? getCurrentRoute() : binding.route;
    if (currentRoute !== binding.route) {
      setOpen(false);
      setValidatedBinding(null);
      setPhase("error");
      setErrorSummary(
        `接続経路が事前検証時 (${binding.route}) から変更されたため (${currentRoute})、書き込みを中止しました。`,
      );
      return;
    }

    setPhase("submitting");
    try {
      if (runWithBoundRoute) {
        await runWithBoundRoute(binding.route, (boundClient) =>
          applyAction(binding.params, boundClient),
        );
      } else {
        await applyAction(binding.params);
      }
      setOpen(false);
      setValidatedBinding(null);
      setPhase("success");
      setStatusMessage(`${title}: OSDK Action を実行・監査記録しました (${binding.route})`);
      onCommitted?.();
      triggerRef.current?.focus();
    } catch (error) {
      setOpen(false);
      setValidatedBinding(null);
      setPhase("error");
      setErrorSummary(error instanceof Error ? error.message : String(error));
    }
  }

  const triggerClass =
    triggerVariant === "primary"
      ? "tsukuru-btn tsukuru-btn--primary"
      : triggerVariant === "danger"
        ? "tsukuru-btn tsukuru-btn--danger"
        : "tsukuru-btn";

  return (
    <div className="tsukuru-action-confirm">
      <div className="tsukuru-action-row">
        {showTextInput && (
          <div className="tsukuru-field">
            <label htmlFor={inputId}>{textLabel}</label>
            <input
              id={inputId}
              className="tsukuru-input"
              type="text"
              value={inputText}
              placeholder={textPlaceholder}
              disabled={disabled || phase === "validating" || phase === "submitting" || open}
              onChange={(e) => {
                setInputText(e.target.value);
                setValidatedBinding(null);
              }}
              onKeyDown={handleInputKeyDown}
            />
          </div>
        )}
        <button
          ref={triggerRef}
          type="button"
          className={triggerClass}
          disabled={disabled || phase === "validating" || phase === "submitting"}
          onClick={() => void handleOpenPreview()}
        >
          {phase === "validating" ? "事前検証中..." : triggerLabel}
        </button>
      </div>

      {errorSummary && (
        <div ref={alertRef} role="alert" tabIndex={-1} className="tsukuru-alert">
          {errorSummary}
        </div>
      )}

      {statusMessage && (
        <div role="status" className="tsukuru-status">
          {statusMessage}
        </div>
      )}

      {open && (
        <div className="tsukuru-dialog-backdrop" role="presentation">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="tsukuru-dialog"
            onKeyDown={handleDialogKeyDown}
          >
            <h3 id={titleId}>{title} — 実行確認 (OSDK VALIDATE_ONLY 済)</h3>
            <p className="tsukuru-muted">
              接続経路: <strong>{validatedBinding?.route ?? "local-inprocess"}</strong>（検証時と一致しない場合は fail-closed 停止）
            </p>
            {preview?.previewLines && preview.previewLines.length > 0 && (
              <ul>
                {preview.previewLines.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            )}
            <div className="tsukuru-dialog-actions">
              <button
                ref={cancelRef}
                type="button"
                className="tsukuru-btn"
                disabled={phase === "submitting"}
                onClick={handleClose}
              >
                {cancelLabel}
              </button>
              <button
                ref={confirmRef}
                type="button"
                className="tsukuru-btn tsukuru-btn--primary"
                disabled={phase === "submitting"}
                onClick={() => void handleConfirmCommit()}
              >
                {phase === "submitting" ? "適用中..." : confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
