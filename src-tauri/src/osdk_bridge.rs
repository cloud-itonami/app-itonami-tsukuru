use crate::gate;
use crate::state::TsukuruStore;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::process::Command;
use std::sync::RwLock;
use std::time::Duration;

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OsdkProxyRequest {
    pub method: String,
    pub path: String,
    pub body: Option<Value>,
    #[serde(default)]
    pub expected_route: Option<String>,
    #[serde(default)]
    pub actor_kind: Option<String>,
    #[serde(default)]
    pub actor_id: Option<String>,
    #[serde(default)]
    pub bot_profile_id: Option<String>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct OsdkProxyResponse {
    pub status: u16,
    pub route: String,
    pub body: Value,
    pub fallback_reason: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub authorized_principal: Option<AuthenticatedHostPrincipal>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AuthenticatedHostPrincipal {
    pub actor_kind: String,
    pub actor_id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub bot_profile_id: Option<String>,
}

impl AuthenticatedHostPrincipal {
    pub fn desktop_human() -> Self {
        Self {
            actor_kind: "human".to_string(),
            actor_id: "did:web:awai.network".to_string(),
            bot_profile_id: None,
        }
    }

    pub fn canonical_bot() -> Self {
        Self {
            actor_kind: "ai-agent".to_string(),
            actor_id: gate::CANONICAL_BOT_PROFILE_ID.to_string(),
            bot_profile_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
        }
    }

    pub fn new(
        actor_kind: impl Into<String>,
        actor_id: impl Into<String>,
        bot_profile_id: Option<String>,
    ) -> Self {
        Self {
            actor_kind: actor_kind.into(),
            actor_id: actor_id.into(),
            bot_profile_id,
        }
    }
}

/// Rust-only proof produced by `HostAuthVerifier` after validating a trusted host
/// authentication assertion. Frontend JS cannot forge or self-assert this type.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct VerifiedHostAuthProof {
    principal: AuthenticatedHostPrincipal,
    issued_by: String,
}

impl VerifiedHostAuthProof {
    pub fn principal(&self) -> &AuthenticatedHostPrincipal {
        &self.principal
    }

    pub fn issued_by(&self) -> &str {
        &self.issued_by
    }
}

/// Trusted host-side authenticator that validates and issues `VerifiedHostAuthProof`
/// values for binding into `OsdkBridge`.
pub struct HostAuthVerifier;

impl HostAuthVerifier {
    pub fn verify_session(
        issued_by: &str,
        actor_kind: &str,
        actor_id: &str,
        bot_profile_id: Option<&str>,
    ) -> Result<VerifiedHostAuthProof, gate::GateViolation> {
        let Some(issuer) = OsdkBridge::validate_header_value(Some(issued_by), "issuedBy")? else {
            return Err(gate::GateViolation::new(
                "MISSING_ACTOR_PRINCIPAL",
                "Host authentication issuer must not be empty.",
            ));
        };
        let principal = OsdkBridge::validate_principal_fields(&AuthenticatedHostPrincipal {
            actor_kind: actor_kind.to_string(),
            actor_id: actor_id.to_string(),
            bot_profile_id: bot_profile_id.map(str::to_string),
        })?;
        Ok(VerifiedHostAuthProof {
            principal,
            issued_by: issuer.to_string(),
        })
    }

    pub fn verify_desktop_human_session(
        issued_by: &str,
        actor_id: &str,
    ) -> Result<VerifiedHostAuthProof, gate::GateViolation> {
        Self::verify_session(issued_by, "human", actor_id, None)
    }

    pub fn verify_canonical_bot_session(
        issued_by: &str,
        bot_profile_id: &str,
    ) -> Result<VerifiedHostAuthProof, gate::GateViolation> {
        Self::verify_session(issued_by, "ai-agent", bot_profile_id, Some(bot_profile_id))
    }
}

pub struct OsdkBridge {
    loopback_url: String,
    live_trade_wire_enabled: bool,
    host_principal: RwLock<Option<AuthenticatedHostPrincipal>>,
}

impl Default for OsdkBridge {
    fn default() -> Self {
        // Startup MUST begin unauthenticated; binding requires Rust-side trusted host verification.
        Self {
            loopback_url: "http://127.0.0.1:8788".to_string(),
            live_trade_wire_enabled: false,
            host_principal: RwLock::new(None),
        }
    }
}

impl OsdkBridge {
    pub fn new(loopback_url: &str) -> Result<Self, String> {
        Self::unauthenticated(loopback_url)
    }

    pub fn with_principal(
        loopback_url: &str,
        host_principal: Option<AuthenticatedHostPrincipal>,
    ) -> Result<Self, String> {
        let validated = gate::validate_loopback_url(loopback_url)
            .map_err(|e| format!("{}: {}", e.code, e.message))?;
        Ok(Self {
            loopback_url: validated,
            live_trade_wire_enabled: false,
            host_principal: RwLock::new(host_principal),
        })
    }

    pub fn with_verified_principal(
        loopback_url: &str,
        proof: &VerifiedHostAuthProof,
    ) -> Result<Self, String> {
        let bridge = Self::unauthenticated(loopback_url)?;
        bridge
            .bind_verified_host_principal(proof)
            .map_err(|e| format!("{}: {}", e.code, e.message))?;
        Ok(bridge)
    }

    pub fn for_human(loopback_url: &str) -> Result<Self, String> {
        let proof = HostAuthVerifier::verify_desktop_human_session(
            "trusted-host-session",
            "did:web:awai.network",
        )
        .map_err(|e| format!("{}: {}", e.code, e.message))?;
        Self::with_verified_principal(loopback_url, &proof)
    }

    pub fn for_bot(loopback_url: &str) -> Result<Self, String> {
        let proof = HostAuthVerifier::verify_canonical_bot_session(
            "trusted-host-session",
            gate::CANONICAL_BOT_PROFILE_ID,
        )
        .map_err(|e| format!("{}: {}", e.code, e.message))?;
        Self::with_verified_principal(loopback_url, &proof)
    }

    pub fn unauthenticated(loopback_url: &str) -> Result<Self, String> {
        Self::with_principal(loopback_url, None)
    }

    pub fn bind_verified_host_principal(
        &self,
        proof: &VerifiedHostAuthProof,
    ) -> Result<AuthenticatedHostPrincipal, gate::GateViolation> {
        let validated = Self::validate_principal_fields(&proof.principal)?;
        let mut guard = self.host_principal.write().unwrap_or_else(|e| e.into_inner());
        *guard = Some(validated.clone());
        Ok(validated)
    }

    pub fn clear_host_principal(&self) {
        let mut guard = self.host_principal.write().unwrap_or_else(|e| e.into_inner());
        *guard = None;
    }

    pub fn host_principal(&self) -> Option<AuthenticatedHostPrincipal> {
        let guard = self.host_principal.read().unwrap_or_else(|e| e.into_inner());
        guard.clone()
    }

    pub fn is_authenticated(&self) -> bool {
        self.host_principal().is_some()
    }

    fn gate_violation_response(violation: gate::GateViolation) -> OsdkProxyResponse {
        let message = if violation.message.starts_with(violation.code) {
            violation.message
        } else {
            format!("{}: {}", violation.code, violation.message)
        };
        OsdkProxyResponse {
            status: 403,
            route: "yataverse-loopback".to_string(),
            body: json!({
                "errorName": violation.code,
                "errorCode": violation.code,
                "message": message,
            }),
            fallback_reason: Some(violation.code.to_string()),
            authorized_principal: None,
        }
    }

    fn require_string_param<'a>(
        params: Option<&'a Value>,
        key: &str,
        error_code: &'static str,
    ) -> Result<&'a str, gate::GateViolation> {
        match params.and_then(|p| p.get(key)) {
            Some(Value::String(s)) => Ok(s.as_str()),
            _ => Err(gate::GateViolation::new(
                error_code,
                format!("{error_code}: parameter '{key}' must be a string"),
            )),
        }
    }

    fn optional_string_param<'a>(
        params: Option<&'a Value>,
        key: &str,
    ) -> Result<Option<&'a str>, gate::GateViolation> {
        match params.and_then(|p| p.get(key)) {
            None | Some(Value::Null) => Ok(None),
            Some(Value::String(s)) => Ok(Some(s.as_str())),
            Some(_) => Err(gate::GateViolation::new(
                "LIVE_PAYMENT_WIRE_CLOSED",
                format!("LIVE_PAYMENT_WIRE_CLOSED: parameter '{key}' must be a string"),
            )),
        }
    }

    fn validate_header_value<'a>(
        raw: Option<&'a str>,
        field: &str,
    ) -> Result<Option<&'a str>, gate::GateViolation> {
        let Some(val) = raw.map(str::trim).filter(|s| !s.is_empty()) else {
            return Ok(None);
        };
        if val.chars().any(|c| c.is_control()) {
            return Err(gate::GateViolation::new(
                "INVALID_ACTOR_PRINCIPAL",
                format!("Principal field '{field}' must not contain control characters"),
            ));
        }
        Ok(Some(val))
    }

    fn optional_param_str_or_invalid<'a>(
        params: Option<&'a Value>,
        key: &str,
    ) -> Option<&'a str> {
        match params.and_then(|p| p.get(key)) {
            None | Some(Value::Null) => None,
            Some(Value::String(s)) => Some(s.trim()),
            Some(_) => Some("__invalid__"),
        }
    }

    fn validate_principal_fields(
        raw: &AuthenticatedHostPrincipal,
    ) -> Result<AuthenticatedHostPrincipal, gate::GateViolation> {
        let Some(actor_kind) =
            Self::validate_header_value(Some(raw.actor_kind.as_str()), "actorKind")?
        else {
            return Err(gate::GateViolation::new(
                "MISSING_ACTOR_PRINCIPAL",
                "Host-authenticated actorKind must not be empty.",
            ));
        };
        if actor_kind != "human" && actor_kind != "ai-agent" {
            return Err(gate::GateViolation::new(
                "INVALID_ACTOR_KIND",
                format!("Host actorKind must be 'human' or 'ai-agent', got '{actor_kind}'"),
            ));
        }
        let Some(actor_id) = Self::validate_header_value(Some(raw.actor_id.as_str()), "actorId")?
        else {
            return Err(gate::GateViolation::new(
                "MISSING_ACTOR_PRINCIPAL",
                "Host-authenticated actorId must not be empty.",
            ));
        };
        let bot_profile_id =
            Self::validate_header_value(raw.bot_profile_id.as_deref(), "botProfileId")?
                .map(str::to_string);
        if actor_kind == "ai-agent" {
            gate::validate_bot_profile_id(bot_profile_id.as_deref())?;
        } else if let Some(unexpected_profile) = bot_profile_id.as_deref() {
            return Err(gate::GateViolation::new(
                "INVALID_BOT_PROFILE_ID",
                format!(
                    "Human host principal must not carry botProfileId '{unexpected_profile}'"
                ),
            ));
        }
        Ok(AuthenticatedHostPrincipal {
            actor_kind: actor_kind.to_string(),
            actor_id: actor_id.to_string(),
            bot_profile_id,
        })
    }

    fn validate_host_principal(&self) -> Result<AuthenticatedHostPrincipal, gate::GateViolation> {
        let guard = self.host_principal.read().unwrap_or_else(|e| e.into_inner());
        let Some(raw) = guard.as_ref() else {
            return Err(gate::GateViolation::new(
                "MISSING_ACTOR_PRINCIPAL",
                "Host-authenticated actor principal is required before OSDK delegation or forwarding.",
            ));
        };
        Self::validate_principal_fields(raw)
    }

    pub fn endpoint(&self) -> &str {
        &self.loopback_url
    }

    fn read_keychain_token(&self) -> Option<String> {
        #[cfg(target_os = "macos")]
        {
            let output = Command::new("security")
                .args([
                    "find-generic-password",
                    "-s",
                    "yataverse-osdk-loopback",
                    "-a",
                    "127.0.0.1:8788",
                    "-w",
                ])
                .output()
                .ok()?;
            if output.status.success() {
                let token = String::from_utf8_lossy(&output.stdout).trim().to_string();
                if !token.is_empty() {
                    return Some(token);
                }
            }
            None
        }
        #[cfg(not(target_os = "macos"))]
        {
            None
        }
    }

    fn validate_request_method(raw_method: &str) -> Result<String, String> {
        let upper = raw_method.trim().to_ascii_uppercase();
        match upper.as_str() {
            "GET" | "POST" | "HEAD" => Ok(upper),
            _ => Err(format!("unsupported HTTP method: {raw_method}")),
        }
    }

    fn validate_request_path(raw_path: &str) -> Result<String, String> {
        let trimmed = raw_path.trim();
        if trimmed.is_empty() {
            return Err("empty request path".to_string());
        }
        if trimmed.chars().any(|c| c.is_control() || c.is_whitespace()) {
            return Err(
                "control or whitespace characters are forbidden in request path".to_string(),
            );
        }
        if trimmed.contains('\\') {
            return Err("backslash characters are forbidden in request path".to_string());
        }
        if trimmed.contains("://") || trimmed.contains("//") {
            return Err(
                "absolute URL, authority prefix, or double slash is forbidden in request path"
                    .to_string(),
            );
        }
        let normalized = if trimmed.starts_with('/') {
            trimmed.to_string()
        } else {
            format!("/{trimmed}")
        };
        let lower = normalized.to_ascii_lowercase();
        if lower.contains("%2f") || lower.contains("%5c") {
            return Err(
                "percent-encoded path delimiters (%2f/%5c) are forbidden in request path"
                    .to_string(),
            );
        }
        let path_only = normalized.split('?').next().unwrap_or(&normalized);
        if path_only.split('/').any(|seg| {
            let seg_lower = seg.to_ascii_lowercase();
            matches!(
                seg_lower.as_str(),
                "." | ".." | "%2e" | "%2e%2e" | ".%2e" | "%2e."
            )
        }) {
            return Err("dot-segments are forbidden in request path".to_string());
        }
        if !normalized.starts_with("/api/v2/ontologies/") {
            return Err(format!(
                "only /api/v2/ontologies/* paths are permitted: {normalized}"
            ));
        }
        Ok(normalized)
    }

    fn is_mutating_action_request(method: &str, path: &str, body: Option<&Value>) -> bool {
        if !method.eq_ignore_ascii_case("POST") || !path.contains("/actions/") {
            return false;
        }
        let mode = body
            .and_then(|b| b.get("options"))
            .and_then(|o| o.get("mode"))
            .and_then(|m| m.as_str());
        mode != Some("VALIDATE_ONLY")
    }

    pub fn forward_or_fallback(
        &self,
        req: &OsdkProxyRequest,
        store: &TsukuruStore,
    ) -> OsdkProxyResponse {
        let validated_method = match Self::validate_request_method(&req.method) {
            Ok(m) => m,
            Err(reason) => {
                return OsdkProxyResponse {
                    status: 400,
                    route: "yataverse-loopback".to_string(),
                    body: json!({
                        "errorCode": "INVALID_REQUEST_TARGET",
                        "message": reason.clone(),
                    }),
                    fallback_reason: Some(reason),
                    authorized_principal: None,
                };
            }
        };
        let validated_path = match Self::validate_request_path(&req.path) {
            Ok(p) => p,
            Err(reason) => {
                return OsdkProxyResponse {
                    status: 400,
                    route: "yataverse-loopback".to_string(),
                    body: json!({
                        "errorCode": "INVALID_REQUEST_TARGET",
                        "message": reason.clone(),
                    }),
                    fallback_reason: Some(reason),
                    authorized_principal: None,
                };
            }
        };

        // Enforce host-bound authenticated principal BEFORE local-inprocess delegation
        // and BEFORE loopback forwarding. Caller IPC fields and JSON parameters can
        // never override or supply a missing host principal.
        let host_principal = match self.validate_host_principal() {
            Ok(p) => p,
            Err(violation) => return Self::gate_violation_response(violation),
        };

        let req_actor = match Self::validate_header_value(req.actor_kind.as_deref(), "actorKind") {
            Ok(v) => v,
            Err(violation) => return Self::gate_violation_response(violation),
        };
        let req_actor_id = match Self::validate_header_value(req.actor_id.as_deref(), "actorId") {
            Ok(v) => v,
            Err(violation) => return Self::gate_violation_response(violation),
        };
        let req_profile =
            match Self::validate_header_value(req.bot_profile_id.as_deref(), "botProfileId") {
                Ok(v) => v,
                Err(violation) => return Self::gate_violation_response(violation),
            };

        if let Some(a) = req_actor {
            if a != host_principal.actor_kind {
                return Self::gate_violation_response(gate::GateViolation::new(
                    "ACTOR_PRINCIPAL_MISMATCH",
                    format!(
                        "Host actorKind '{}' mismatches caller actorKind '{a}'",
                        host_principal.actor_kind
                    ),
                ));
            }
        }
        if let Some(id) = req_actor_id {
            if id != host_principal.actor_id {
                return Self::gate_violation_response(gate::GateViolation::new(
                    "ACTOR_PRINCIPAL_MISMATCH",
                    format!(
                        "Host actorId '{}' mismatches caller actorId '{id}'",
                        host_principal.actor_id
                    ),
                ));
            }
        }
        if let Some(p) = req_profile {
            if host_principal.bot_profile_id.as_deref() != Some(p) {
                return Self::gate_violation_response(gate::GateViolation::new(
                    "INVALID_BOT_PROFILE_ID",
                    format!(
                        "Host botProfileId '{:?}' mismatches caller botProfileId '{p}'",
                        host_principal.bot_profile_id
                    ),
                ));
            }
        }

        let is_mutating = Self::is_mutating_action_request(
            &validated_method,
            &validated_path,
            req.body.as_ref(),
        );

        if validated_method == "POST" {
            match gate::classify_post_path(&validated_path) {
                gate::PostPathClass::ReadOnlyQuery => {}
                gate::PostPathClass::UnclassifiedWrite => {
                    return Self::gate_violation_response(gate::GateViolation::new(
                        "UNCLASSIFIED_WRITE_FORBIDDEN",
                        format!(
                            "Unclassified POST path is forbidden fail-closed: {validated_path}"
                        ),
                    ));
                }
                gate::PostPathClass::RecognizedAction(action_name) => {
                    let params = req.body.as_ref().and_then(|b| b.get("parameters"));
                    if let Some(param_actor) =
                        Self::optional_param_str_or_invalid(params, "actorKind")
                    {
                        if param_actor != host_principal.actor_kind {
                            return Self::gate_violation_response(gate::GateViolation::new(
                                "ACTOR_PRINCIPAL_MISMATCH",
                                format!(
                                    "Host actorKind '{}' mismatches parameter actorKind '{param_actor}'",
                                    host_principal.actor_kind
                                ),
                            ));
                        }
                    }
                    if let Some(param_actor_id) =
                        Self::optional_param_str_or_invalid(params, "actorId")
                    {
                        if param_actor_id != host_principal.actor_id {
                            return Self::gate_violation_response(gate::GateViolation::new(
                                "ACTOR_PRINCIPAL_MISMATCH",
                                format!(
                                    "Host actorId '{}' mismatches parameter actorId '{param_actor_id}'",
                                    host_principal.actor_id
                                ),
                            ));
                        }
                    }
                    if let Err(violation) = gate::validate_actor_action_boundary(
                        Some(host_principal.actor_kind.as_str()),
                        action_name,
                    ) {
                        return Self::gate_violation_response(violation);
                    }

                    let param_profile =
                        Self::optional_param_str_or_invalid(params, "botProfileId");
                    if host_principal.actor_kind == "ai-agent" {
                        if let Some(p2) = param_profile {
                            if host_principal.bot_profile_id.as_deref() != Some(p2) {
                                return Self::gate_violation_response(gate::GateViolation::new(
                                    "INVALID_BOT_PROFILE_ID",
                                    format!(
                                        "Host botProfileId '{:?}' mismatches parameter botProfileId '{p2}'",
                                        host_principal.bot_profile_id
                                    ),
                                ));
                            }
                        }
                        if let Err(violation) =
                            gate::validate_bot_profile_id(host_principal.bot_profile_id.as_deref())
                        {
                            return Self::gate_violation_response(violation);
                        }
                    } else if matches!(action_name, "create-bot-draft" | "createBotDraft") {
                        if let (Some(p1), Some(p2)) =
                            (host_principal.bot_profile_id.as_deref(), param_profile)
                        {
                            if p1 != p2 {
                                return Self::gate_violation_response(gate::GateViolation::new(
                                    "INVALID_BOT_PROFILE_ID",
                                    format!(
                                        "Host botProfileId '{p1}' mismatches parameter botProfileId '{p2}'"
                                    ),
                                ));
                            }
                        }
                        if let Err(violation) = gate::validate_bot_profile_id(param_profile) {
                            return Self::gate_violation_response(violation);
                        }
                    } else if let Some(p2) = param_profile {
                        if host_principal.bot_profile_id.as_deref() != Some(p2) {
                            return Self::gate_violation_response(gate::GateViolation::new(
                                "INVALID_BOT_PROFILE_ID",
                                format!(
                                    "Host botProfileId '{:?}' mismatches parameter botProfileId '{p2}'",
                                    host_principal.bot_profile_id
                                ),
                            ));
                        }
                    }

                    if let Some(sanctions) = params
                        .and_then(|p| p.get("sanctionsStatus"))
                        .and_then(|v| v.as_str())
                    {
                        if let Err(violation) = gate::validate_supplier_sanctions(sanctions) {
                            return Self::gate_violation_response(violation);
                        }
                    }
                    if matches!(
                        action_name,
                        "attach-design-artifact" | "attachDesignArtifact"
                    ) {
                        let sha = params
                            .and_then(|p| p.get("sha256"))
                            .and_then(|v| v.as_str())
                            .unwrap_or("");
                        if let Err(violation) = gate::validate_sha256_hex(sha) {
                            return Self::gate_violation_response(violation);
                        }
                    }
                    if let Some(hs) = params
                        .and_then(|p| p.get("hsCode"))
                        .and_then(|v| v.as_str())
                    {
                        if let Err(violation) = gate::validate_hs_code(hs) {
                            return Self::gate_violation_response(violation);
                        }
                    }
                    if let Some(incoterm) = params
                        .and_then(|p| p.get("incoterm").or_else(|| p.get("shippingIncoterm")))
                        .and_then(|v| v.as_str())
                    {
                        if let Err(violation) = gate::validate_incoterm(incoterm) {
                            return Self::gate_violation_response(violation);
                        }
                    }

                    // Torihiki exact-match guard: enforced in BOTH VALIDATE_ONLY and VALIDATE_AND_EXECUTE.
                    if matches!(
                        action_name,
                        "manage-trade-assurance" | "manageTradeAssurance"
                    ) {
                        let settlement_rail =
                            match Self::optional_string_param(params, "settlementRail") {
                                Ok(v) => v,
                                Err(violation) => return Self::gate_violation_response(violation),
                            };
                        let wire_policy = match Self::optional_string_param(params, "wirePolicy") {
                            Ok(v) => v,
                            Err(violation) => return Self::gate_violation_response(violation),
                        };
                        if let Err(violation) =
                            gate::validate_trade_assurance_wire(settlement_rail, wire_policy)
                        {
                            return Self::gate_violation_response(violation);
                        }
                        let escrow_wallet_ref = match Self::require_string_param(
                            params,
                            "escrowWalletRef",
                            "INVALID_KAGITABA_REF",
                        ) {
                            Ok(v) => v,
                            Err(violation) => return Self::gate_violation_response(violation),
                        };
                        if let Err(violation) = gate::validate_kagitaba_ref(escrow_wallet_ref) {
                            return Self::gate_violation_response(violation);
                        }
                    }

                    if is_mutating {
                        if let Err(violation) =
                            gate::validate_live_trade_wire(action_name, self.live_trade_wire_enabled)
                        {
                            return Self::gate_violation_response(violation);
                        }
                    }
                }
            }
        }

        if req.expected_route.as_deref() == Some("local-inprocess") {
            let local =
                store.handle_v2_request(&validated_method, &validated_path, req.body.clone());
            return OsdkProxyResponse {
                status: local.status,
                route: "local-inprocess".to_string(),
                body: local.body,
                fallback_reason: None,
                authorized_principal: Some(host_principal),
            };
        }

        let must_fail_closed =
            req.expected_route.as_deref() == Some("yataverse-loopback") || is_mutating;

        match self.try_loopback_http(
            &host_principal,
            &validated_method,
            &validated_path,
            req.body.as_ref(),
        ) {
            Ok((status, _)) if (300..=399).contains(&status) => {
                let reason = format!(
                    "loopback returned HTTP {status} redirect; redirects are forbidden and never followed"
                );
                OsdkProxyResponse {
                    status: 502,
                    route: "yataverse-loopback".to_string(),
                    body: json!({
                        "errorCode": "LOOPBACK_REDIRECT_FORBIDDEN",
                        "message": reason.clone(),
                    }),
                    fallback_reason: Some(reason),
                    authorized_principal: None,
                }
            }
            Ok((status, body)) if status < 500 => OsdkProxyResponse {
                status,
                route: "yataverse-loopback".to_string(),
                body,
                fallback_reason: None,
                authorized_principal: if status < 400 {
                    Some(host_principal)
                } else {
                    None
                },
            },
            Ok((status, _)) => {
                let reason = format!("loopback returned HTTP {status}");
                if must_fail_closed {
                    return OsdkProxyResponse {
                        status: 503,
                        route: "yataverse-loopback".to_string(),
                        body: json!({
                            "errorCode": "ROUTE_UNAVAILABLE_FAIL_CLOSED",
                            "message": format!("Yataverse loopback unavailable ({reason}); mutating or bound write aborted without fallback.")
                        }),
                        fallback_reason: Some(reason),
                        authorized_principal: None,
                    };
                }
                let local = store.handle_v2_request(
                    &validated_method,
                    &validated_path,
                    req.body.clone(),
                );
                OsdkProxyResponse {
                    status: local.status,
                    route: "local-inprocess".to_string(),
                    body: local.body,
                    fallback_reason: Some(reason),
                    authorized_principal: Some(host_principal),
                }
            }
            Err(reason) => {
                if must_fail_closed {
                    return OsdkProxyResponse {
                        status: 503,
                        route: "yataverse-loopback".to_string(),
                        body: json!({
                            "errorCode": "ROUTE_UNAVAILABLE_FAIL_CLOSED",
                            "message": format!("Yataverse loopback unavailable ({reason}); mutating or bound write aborted without fallback.")
                        }),
                        fallback_reason: Some(reason),
                        authorized_principal: None,
                    };
                }
                let local = store.handle_v2_request(
                    &validated_method,
                    &validated_path,
                    req.body.clone(),
                );
                OsdkProxyResponse {
                    status: local.status,
                    route: "local-inprocess".to_string(),
                    body: local.body,
                    fallback_reason: Some(reason),
                    authorized_principal: Some(host_principal),
                }
            }
        }
    }

    fn try_loopback_http(
        &self,
        host_principal: &AuthenticatedHostPrincipal,
        method: &str,
        path: &str,
        body: Option<&Value>,
    ) -> Result<(u16, Value), String> {
        let authority = self
            .loopback_url
            .strip_prefix("http://")
            .ok_or_else(|| "invalid loopback url".to_string())?;
        let addr: SocketAddr = authority
            .parse()
            .map_err(|e| format!("invalid loopback socket addr: {e}"))?;

        let mut stream = TcpStream::connect_timeout(&addr, Duration::from_millis(800))
            .map_err(|e| format!("loopback unreachable: {e}"))?;
        let _ = stream.set_read_timeout(Some(Duration::from_millis(2500)));
        let _ = stream.set_write_timeout(Some(Duration::from_millis(1500)));

        let body_bytes = match body {
            Some(v) => serde_json::to_vec(v).unwrap_or_default(),
            None => Vec::new(),
        };

        let mut header = format!(
            "{method} {path} HTTP/1.1\r\nHost: {authority}\r\nAccept: application/json\r\nConnection: close\r\nContent-Length: {}\r\n",
            body_bytes.len()
        );
        if !body_bytes.is_empty() {
            header.push_str("Content-Type: application/json\r\n");
        }
        if let Some(token) = self.read_keychain_token() {
            header.push_str(&format!("Authorization: Bearer {token}\r\n"));
        }
        header.push_str(&format!(
            "X-Tsukuru-Actor-Kind: {}\r\n",
            host_principal.actor_kind
        ));
        header.push_str(&format!(
            "X-Tsukuru-Actor-Id: {}\r\n",
            host_principal.actor_id
        ));
        if let Some(profile) = host_principal.bot_profile_id.as_deref() {
            header.push_str(&format!("X-Tsukuru-Bot-Profile-Id: {profile}\r\n"));
        }
        header.push_str("\r\n");

        stream
            .write_all(header.as_bytes())
            .and_then(|_| stream.write_all(&body_bytes))
            .map_err(|e| format!("loopback write error: {e}"))?;

        let mut raw = Vec::new();
        stream
            .read_to_end(&mut raw)
            .map_err(|e| format!("loopback read error: {e}"))?;

        let raw_str = String::from_utf8_lossy(&raw);
        let (head, body_part) = raw_str
            .split_once("\r\n\r\n")
            .ok_or_else(|| "malformed loopback HTTP response".to_string())?;
        let status_line = head.lines().next().unwrap_or("");
        let status: u16 = status_line
            .split_whitespace()
            .nth(1)
            .and_then(|code| code.parse().ok())
            .ok_or_else(|| format!("unparseable HTTP status line: {status_line}"))?;

        let parsed: Value = if body_part.trim().is_empty() {
            json!({})
        } else {
            serde_json::from_str(body_part).unwrap_or_else(|_| json!({ "raw": body_part }))
        };
        Ok((status, parsed))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::net::TcpListener;
    use std::thread;

    #[test]
    fn fails_closed_on_mutating_writes_and_rejects_redirects() {
        let bridge_down = OsdkBridge::for_human("http://127.0.0.1:9").unwrap();
        let bridge_bot = OsdkBridge::for_bot("http://127.0.0.1:9").unwrap();
        let bridge_unauth = OsdkBridge::default();
        assert!(!bridge_unauth.is_authenticated());
        let store = TsukuruStore::in_memory();

        let missing_principal_blocked = bridge_unauth.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": { "supplierId": "did:web:test.jp", "legalName": "Test", "countryCode": "JP" }
                })),
                expected_route: None,
                actor_kind: None,
                actor_id: None,
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(missing_principal_blocked.status, 403);
        assert_eq!(
            missing_principal_blocked.body["errorCode"],
            "MISSING_ACTOR_PRINCIPAL"
        );

        let bot_register_blocked = bridge_bot.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": { "supplierId": "did:web:test.jp", "legalName": "Test", "countryCode": "JP" }
                })),
                expected_route: None,
                actor_kind: Some("ai-agent".to_string()),
                actor_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
                bot_profile_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
            },
            &store,
        );
        assert_eq!(bot_register_blocked.status, 403);
        assert_eq!(
            bot_register_blocked.body["errorCode"],
            "BOT_MUTATION_FORBIDDEN"
        );

        let bot_bad_profile = bridge_bot.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/create-bot-draft/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": { "rfqId": "rfq-20261203-mk1", "taskKind": "compare-quotes" }
                })),
                expected_route: None,
                actor_kind: Some("ai-agent".to_string()),
                actor_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
                bot_profile_id: Some("bot-profile:spoofed".to_string()),
            },
            &store,
        );
        assert_eq!(bot_bad_profile.status, 403);
        assert_eq!(bot_bad_profile.body["errorCode"], "INVALID_BOT_PROFILE_ID");

        let bot_draft_allowed_gate = bridge_bot.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/create-bot-draft/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": {
                        "rfqId": "rfq-20261203-mk1",
                        "taskKind": "compare-quotes",
                        "botProfileId": gate::CANONICAL_BOT_PROFILE_ID
                    }
                })),
                expected_route: None,
                actor_kind: Some("ai-agent".to_string()),
                actor_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
                bot_profile_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
            },
            &store,
        );
        assert_eq!(bot_draft_allowed_gate.status, 503);
        assert_eq!(
            bot_draft_allowed_gate.body["errorCode"],
            "ROUTE_UNAVAILABLE_FAIL_CLOSED"
        );

        let blocked_supplier = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": {
                        "supplierId": "did:web:sanctioned.invalid",
                        "legalName": "Sanctioned Entity",
                        "countryCode": "XX",
                        "sanctionsStatus": "blocked"
                    }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(blocked_supplier.status, 403);
        assert_eq!(
            blocked_supplier.body["errorCode"],
            "SANCTIONS_BLOCKED_SUPPLIER"
        );

        let invalid_sha_artifact = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/attach-design-artifact/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": {
                        "artifactId": "art:bad-sha",
                        "rfqId": "rfq-20261203-pcba",
                        "kind": "step",
                        "name": "bad.step",
                        "sha256": "short"
                    }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(invalid_sha_artifact.status, 403);
        assert_eq!(invalid_sha_artifact.body["errorCode"], "INVALID_SHA256");

        let invalid_hs = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/create-rfq-inquiry/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": {
                        "rfqId": "rfq:bad-hs",
                        "hsCode": "abc",
                        "incoterm": "FOB"
                    }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(invalid_hs.status, 403);
        assert_eq!(invalid_hs.body["errorCode"], "INVALID_HS_CODE");

        let invalid_incoterm = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/upsert-shipment/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": {
                        "orderId": "po:edge-2609-batch01",
                        "hsCode": "761699",
                        "incoterm": "XYZ"
                    }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(invalid_incoterm.status, 403);
        assert_eq!(invalid_incoterm.body["errorCode"], "INVALID_INCOTERM");

        let live_trade_blocked = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/place-purchase-order/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": { "rfqId": "rfq-20261203-mk1" }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(live_trade_blocked.status, 403);
        assert_eq!(live_trade_blocked.body["errorCode"], "LIVE_TRADE_WIRE_CLOSED");

        let unknown_rail_blocked = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/manage-trade-assurance/apply"
                    .to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": {
                        "orderId": "po:edge-2609-batch01",
                        "settlementRail": "base-direct-pay",
                        "wirePolicy": "fail-closed-manual-consent",
                        "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
                    }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(unknown_rail_blocked.status, 403);
        assert_eq!(
            unknown_rail_blocked.body["errorCode"],
            "LIVE_PAYMENT_WIRE_CLOSED"
        );

        for invalid_params in [
            json!({
                "orderId": "po:edge-2609-batch01",
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": null,
                "wirePolicy": null,
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": " deferred-usdc-escrow-intent ",
                "wirePolicy": " fail-closed-manual-consent ",
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": ["deferred-usdc-escrow-intent"],
                "wirePolicy": 123,
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
        ] {
            let blocked = bridge_down.forward_or_fallback(
                &OsdkProxyRequest {
                    method: "POST".to_string(),
                    path: "/api/v2/ontologies/ri.test/actions/manage-trade-assurance/apply"
                        .to_string(),
                    body: Some(json!({
                        "options": { "mode": "VALIDATE_AND_EXECUTE" },
                        "parameters": invalid_params
                    })),
                    expected_route: None,
                    actor_kind: Some("human".to_string()),
                    actor_id: Some("did:web:awai.network".to_string()),
                    bot_profile_id: None,
                },
                &store,
            );
            assert_eq!(blocked.status, 403);
            assert_eq!(blocked.body["errorCode"], "LIVE_PAYMENT_WIRE_CLOSED");
        }

        let write_resp = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/record-quality-inspection/apply"
                    .to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": { "orderId": "po:edge-2609-batch01", "verdict": "pass" }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(write_resp.status, 503);
        assert_eq!(write_resp.body["errorCode"], "ROUTE_UNAVAILABLE_FAIL_CLOSED");

        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        let handle = thread::spawn(move || {
            if let Ok((mut stream, _)) = listener.accept() {
                let mut buf = [0u8; 1024];
                let _ = stream.read(&mut buf);
                let _ = stream.write_all(
                    b"HTTP/1.1 302 Found\r\nLocation: https://evil.example.com/steal\r\nContent-Length: 0\r\nConnection: close\r\n\r\n",
                );
            }
        });
        let bridge_redir = OsdkBridge::for_human(&format!("http://{addr}")).unwrap();
        let redir_resp = bridge_redir.forward_or_fallback(
            &OsdkProxyRequest {
                method: "GET".to_string(),
                path: "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry".to_string(),
                body: None,
                expected_route: None,
                actor_kind: None,
                actor_id: None,
                bot_profile_id: None,
            },
            &store,
        );
        let _ = handle.join();
        assert_eq!(redir_resp.status, 502);
        assert_eq!(redir_resp.body["errorCode"], "LOOPBACK_REDIRECT_FORBIDDEN");
        assert!(redir_resp.authorized_principal.is_none());
    }

    #[test]
    fn torihiki_exact_match_enforced_in_validate_only_and_execute() {
        let bridge_down = OsdkBridge::for_human("http://127.0.0.1:9").unwrap();
        let store = TsukuruStore::in_memory();

        for invalid_params in [
            json!({
                "orderId": "po:edge-2609-batch01",
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": null,
                "wirePolicy": null,
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": " deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent ",
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": ["deferred-usdc-escrow-intent"],
                "wirePolicy": 123,
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": true,
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
            }),
        ] {
            for mode in ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] {
                let blocked = bridge_down.forward_or_fallback(
                    &OsdkProxyRequest {
                        method: "POST".to_string(),
                        path: "/api/v2/ontologies/ri.test/actions/manage-trade-assurance/apply"
                            .to_string(),
                        body: Some(json!({
                            "options": { "mode": mode },
                            "parameters": invalid_params
                        })),
                        expected_route: None,
                        actor_kind: Some("human".to_string()),
                        actor_id: Some("did:web:awai.network".to_string()),
                        bot_profile_id: None,
                    },
                    &store,
                );
                assert_eq!(blocked.status, 403, "mode={mode} params={invalid_params}");
                assert_eq!(
                    blocked.body["errorCode"], "LIVE_PAYMENT_WIRE_CLOSED",
                    "mode={mode} params={invalid_params}"
                );
            }
        }

        // Invalid, whitespace-padded, missing, null, and non-string Kagitaba refs are rejected in BOTH modes.
        for bad_ref_params in [
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": "https://not-kagitaba.example/key"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": " kagitaba://buyer-self-vault/payment-intent-1 "
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-1 "
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": " kagitaba://buyer-self-vault/payment-intent-1"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent"
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": null
            }),
            json!({
                "orderId": "po:edge-2609-batch01",
                "settlementRail": "deferred-usdc-escrow-intent",
                "wirePolicy": "fail-closed-manual-consent",
                "escrowWalletRef": ["kagitaba://buyer-self-vault/payment-intent-1"]
            }),
        ] {
            for mode in ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] {
                let bad_ref = bridge_down.forward_or_fallback(
                    &OsdkProxyRequest {
                        method: "POST".to_string(),
                        path: "/api/v2/ontologies/ri.test/actions/manageTradeAssurance/apply"
                            .to_string(),
                        body: Some(json!({
                            "options": { "mode": mode },
                            "parameters": bad_ref_params
                        })),
                        expected_route: None,
                        actor_kind: Some("human".to_string()),
                        actor_id: Some("did:web:awai.network".to_string()),
                        bot_profile_id: None,
                    },
                    &store,
                );
                assert_eq!(bad_ref.status, 403, "mode={mode} params={bad_ref_params}");
                assert_eq!(
                    bad_ref.body["errorCode"], "INVALID_KAGITABA_REF",
                    "mode={mode} params={bad_ref_params}"
                );
                assert!(bad_ref.authorized_principal.is_none());
            }
        }

        // Valid dry-run passes Torihiki exact-match + kagitaba checks without tripping LIVE_TRADE_WIRE_CLOSED.
        let valid_dry_run = bridge_down.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/manage-trade-assurance/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_ONLY" },
                    "parameters": {
                        "orderId": "po:edge-2609-batch01",
                        "settlementRail": "deferred-usdc-escrow-intent",
                        "wirePolicy": "fail-closed-manual-consent",
                        "escrowWalletRef": "kagitaba://buyer-self-vault/payment-intent-01"
                    }
                })),
                expected_route: None,
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_ne!(valid_dry_run.status, 403);
        assert_eq!(valid_dry_run.status, 501);
        assert_eq!(valid_dry_run.route, "local-inprocess");
        assert_eq!(
            valid_dry_run.authorized_principal.as_ref().map(|p| p.actor_kind.as_str()),
            Some("human")
        );
    }

    #[test]
    fn rejects_disallowed_methods_path_traversal_and_unclassified_posts() {
        let bridge_down = OsdkBridge::for_human("http://127.0.0.1:9").unwrap();
        let store = TsukuruStore::in_memory();

        for method in ["PUT", "PATCH", "DELETE", "OPTIONS", "TRACE"] {
            let resp = bridge_down.forward_or_fallback(
                &OsdkProxyRequest {
                    method: method.to_string(),
                    path: "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry".to_string(),
                    body: None,
                    expected_route: None,
                    actor_kind: None,
                    actor_id: None,
                    bot_profile_id: None,
                },
                &store,
            );
            assert_eq!(resp.status, 400, "method={method}");
            assert_eq!(resp.body["errorCode"], "INVALID_REQUEST_TARGET");
        }

        for bad_path in [
            "/api/v2/ontologies/ri.test/objects/.",
            "/api/v2/ontologies/ri.test/objects/..",
            "/api/v2/ontologies/ri.test/objects/./TsukuruRfqInquiry",
            "/api/v2/ontologies/ri.test/objects/../actions/register-supplier/apply",
            "/api/v2/ontologies/ri.test//objects/TsukuruRfqInquiry",
            "/api/v2/ontologies/ri.test\\objects\\TsukuruRfqInquiry",
            "/api/v2/ontologies/ri.test/actions/register-supplier%2Fapply",
            "/api/v2/ontologies/ri.test/actions/register-supplier%2fapply",
            "/api/v2/ontologies/ri.test/actions/register-supplier%5Capply",
            "/api/v2/ontologies/ri.test/actions/register-supplier%5capply",
            "/api/v2/ontologies/ri.test/objects/%2e%2e/actions/register-supplier/apply",
        ] {
            let resp = bridge_down.forward_or_fallback(
                &OsdkProxyRequest {
                    method: "GET".to_string(),
                    path: bad_path.to_string(),
                    body: None,
                    expected_route: None,
                    actor_kind: None,
                    actor_id: None,
                    bot_profile_id: None,
                },
                &store,
            );
            assert_eq!(resp.status, 400, "bad_path={bad_path}");
            assert_eq!(resp.body["errorCode"], "INVALID_REQUEST_TARGET");
        }

        for unclassified_post in [
            "/api/v2/ontologies/ri.test/actions/unknown-action/apply",
            "/api/v2/ontologies/ri.test/actions/applyBatch",
            "/api/v2/ontologies/ri.test/actions/register-supplier/apply/extra",
            "/api/v2/ontologies/ri.test/objects/TsukuruSupplier",
            "/api/v2/ontologies/ri.test/queries/arbitraryMutation/execute",
        ] {
            let resp = bridge_down.forward_or_fallback(
                &OsdkProxyRequest {
                    method: "POST".to_string(),
                    path: unclassified_post.to_string(),
                    body: Some(json!({})),
                    expected_route: None,
                    actor_kind: Some("human".to_string()),
                    actor_id: Some("did:web:awai.network".to_string()),
                    bot_profile_id: None,
                },
                &store,
            );
            assert_eq!(resp.status, 403, "unclassified_post={unclassified_post}");
            assert_eq!(resp.body["errorCode"], "UNCLASSIFIED_WRITE_FORBIDDEN");
        }

        for readonly_post in [
            "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry/search",
            "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry/aggregate",
            "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry/count",
            "/api/v2/ontologies/ri.test/objectSets/loadObjects",
            "/api/v2/ontologies/ri.test/objectSets/aggregate",
        ] {
            let resp = bridge_down.forward_or_fallback(
                &OsdkProxyRequest {
                    method: "POST".to_string(),
                    path: readonly_post.to_string(),
                    body: Some(json!({})),
                    expected_route: None,
                    actor_kind: Some("human".to_string()),
                    actor_id: Some("did:web:awai.network".to_string()),
                    bot_profile_id: None,
                },
                &store,
            );
            assert_ne!(
                resp.status, 403,
                "readonly_post should not be forbidden: {readonly_post}"
            );
        }
    }

    #[test]
    fn enforces_host_bound_principal_before_local_inprocess_and_forwards_only_host_headers() {
        let store = TsukuruStore::in_memory();
        let unauth = OsdkBridge::unauthenticated("http://127.0.0.1:9").unwrap();

        // Caller IPC and JSON parameters cannot supply a missing host principal, even on local-inprocess.
        for expected_route in [None, Some("local-inprocess".to_string())] {
            let blocked = unauth.forward_or_fallback(
                &OsdkProxyRequest {
                    method: "POST".to_string(),
                    path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                    body: Some(json!({
                        "options": { "mode": "VALIDATE_AND_EXECUTE" },
                        "parameters": {
                            "actorKind": "human",
                            "actorId": "did:web:awai.network",
                            "supplierId": "did:web:spoof.jp",
                            "legalName": "Spoof",
                            "countryCode": "JP"
                        }
                    })),
                    expected_route: expected_route.clone(),
                    actor_kind: Some("human".to_string()),
                    actor_id: Some("did:web:awai.network".to_string()),
                    bot_profile_id: None,
                },
                &store,
            );
            assert_eq!(blocked.status, 403, "route={expected_route:?}");
            assert_eq!(blocked.body["errorCode"], "MISSING_ACTOR_PRINCIPAL");
        }

        // Unauthenticated GET on local-inprocess is also rejected fail-closed.
        let unauth_local_get = unauth.forward_or_fallback(
            &OsdkProxyRequest {
                method: "GET".to_string(),
                path: "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry".to_string(),
                body: None,
                expected_route: Some("local-inprocess".to_string()),
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(unauth_local_get.status, 403);
        assert_eq!(unauth_local_get.body["errorCode"], "MISSING_ACTOR_PRINCIPAL");

        // Mismatched IPC actor_kind, actor_id, bot_profile_id and JSON body parameters are rejected.
        let human_bridge = OsdkBridge::for_human("http://127.0.0.1:9").unwrap();
        let kind_mismatch = human_bridge.forward_or_fallback(
            &OsdkProxyRequest {
                method: "GET".to_string(),
                path: "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry".to_string(),
                body: None,
                expected_route: Some("local-inprocess".to_string()),
                actor_kind: Some("ai-agent".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(kind_mismatch.status, 403);
        assert_eq!(kind_mismatch.body["errorCode"], "ACTOR_PRINCIPAL_MISMATCH");

        let id_mismatch = human_bridge.forward_or_fallback(
            &OsdkProxyRequest {
                method: "GET".to_string(),
                path: "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry".to_string(),
                body: None,
                expected_route: Some("local-inprocess".to_string()),
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:impersonator.invalid".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(id_mismatch.status, 403);
        assert_eq!(id_mismatch.body["errorCode"], "ACTOR_PRINCIPAL_MISMATCH");

        let body_id_mismatch = human_bridge.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_ONLY" },
                    "parameters": {
                        "actorId": "did:web:spoofed.invalid",
                        "supplierId": "did:web:test.jp",
                        "legalName": "Test",
                        "countryCode": "JP"
                    }
                })),
                expected_route: Some("local-inprocess".to_string()),
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(body_id_mismatch.status, 403);
        assert_eq!(
            body_id_mismatch.body["errorCode"],
            "ACTOR_PRINCIPAL_MISMATCH"
        );

        let body_profile_mismatch = human_bridge.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_ONLY" },
                    "parameters": {
                        "botProfileId": "bot-profile:spoofed",
                        "supplierId": "did:web:test.jp",
                        "legalName": "Test",
                        "countryCode": "JP"
                    }
                })),
                expected_route: Some("local-inprocess".to_string()),
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(body_profile_mismatch.status, 403);
        assert_eq!(
            body_profile_mismatch.body["errorCode"],
            "INVALID_BOT_PROFILE_ID"
        );

        // Bot attempting human-only action on local-inprocess is blocked BEFORE store delegation.
        let bot_bridge = OsdkBridge::for_bot("http://127.0.0.1:9").unwrap();
        let bot_local_blocked = bot_bridge.forward_or_fallback(
            &OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": { "supplierId": "did:web:test.jp", "legalName": "Test", "countryCode": "JP" }
                })),
                expected_route: Some("local-inprocess".to_string()),
                actor_kind: None,
                actor_id: None,
                bot_profile_id: None,
            },
            &store,
        );
        assert_eq!(bot_local_blocked.status, 403);
        assert_eq!(bot_local_blocked.body["errorCode"], "BOT_MUTATION_FORBIDDEN");

        // Loopback forwarding emits ONLY host-bound principal headers even when caller omits them.
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let addr = listener.local_addr().unwrap();
        let handle = thread::spawn(move || -> String {
            let mut captured = String::new();
            if let Ok((mut stream, _)) = listener.accept() {
                let mut buf = [0u8; 2048];
                if let Ok(n) = stream.read(&mut buf) {
                    captured = String::from_utf8_lossy(&buf[..n]).to_string();
                }
                let _ = stream.write_all(
                    b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: 11\r\nConnection: close\r\n\r\n{\"data\":[]}",
                );
            }
            captured
        });
        let bot_loopback = OsdkBridge::for_bot(&format!("http://{addr}")).unwrap();
        let ok_resp = bot_loopback.forward_or_fallback(
            &OsdkProxyRequest {
                method: "GET".to_string(),
                path: "/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry".to_string(),
                body: None,
                expected_route: None,
                actor_kind: None,
                actor_id: None,
                bot_profile_id: None,
            },
            &store,
        );
        let raw_http = handle.join().unwrap();
        assert_eq!(ok_resp.status, 200);
        assert!(raw_http.contains("X-Tsukuru-Actor-Kind: ai-agent\r\n"));
        assert!(raw_http.contains(&format!(
            "X-Tsukuru-Actor-Id: {}\r\n",
            gate::CANONICAL_BOT_PROFILE_ID
        )));
        assert!(raw_http.contains(&format!(
            "X-Tsukuru-Bot-Profile-Id: {}\r\n",
            gate::CANONICAL_BOT_PROFILE_ID
        )));
    }
}
