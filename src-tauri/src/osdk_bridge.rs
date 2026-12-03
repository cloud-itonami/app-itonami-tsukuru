use crate::gate;
use crate::state::TsukuruStore;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::process::Command;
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
}

pub struct OsdkBridge {
    loopback_url: String,
    live_trade_wire_enabled: bool,
}

impl Default for OsdkBridge {
    fn default() -> Self {
        Self {
            loopback_url: "http://127.0.0.1:8788".to_string(),
            live_trade_wire_enabled: false,
        }
    }
}

impl OsdkBridge {
    pub fn new(loopback_url: &str) -> Result<Self, String> {
        let validated = gate::validate_loopback_url(loopback_url)
            .map_err(|e| format!("{}: {}", e.code, e.message))?;
        Ok(Self {
            loopback_url: validated,
            live_trade_wire_enabled: false,
        })
    }

    fn gate_violation_response(violation: gate::GateViolation) -> OsdkProxyResponse {
        OsdkProxyResponse {
            status: 403,
            route: "yataverse-loopback".to_string(),
            body: json!({
                "errorName": violation.code,
                "errorCode": violation.code,
                "message": violation.message,
            }),
            fallback_reason: Some(violation.code.to_string()),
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
            Some(Value::String(s)) => {
                let trimmed = s.trim();
                if trimmed.is_empty() {
                    None
                } else {
                    Some(trimmed)
                }
            }
            Some(_) => Some("__invalid__"),
        }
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
            "GET" | "POST" | "PUT" | "PATCH" | "DELETE" | "HEAD" => Ok(upper),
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
        if trimmed.contains("://") || trimmed.starts_with("//") {
            return Err(
                "absolute URL or authority prefix is forbidden in request path".to_string(),
            );
        }
        let normalized = if trimmed.starts_with('/') {
            trimmed.to_string()
        } else {
            format!("/{trimmed}")
        };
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
                };
            }
        };

        if req.expected_route.as_deref() == Some("local-inprocess") {
            let local =
                store.handle_v2_request(&validated_method, &validated_path, req.body.clone());
            return OsdkProxyResponse {
                status: local.status,
                route: "local-inprocess".to_string(),
                body: local.body,
                fallback_reason: None,
            };
        }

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
        let _ = req_actor_id;

        let is_mutating = Self::is_mutating_action_request(
            &validated_method,
            &validated_path,
            req.body.as_ref(),
        );

        if validated_method == "POST" {
            if let Some(action_name) = gate::extract_action_api_name(&validated_path) {
                let params = req.body.as_ref().and_then(|b| b.get("parameters"));
                let param_actor = Self::optional_param_str_or_invalid(params, "actorKind");
                if let (Some(a), Some(b)) = (req_actor, param_actor) {
                    if a != b {
                        return Self::gate_violation_response(gate::GateViolation::new(
                            "ACTOR_PRINCIPAL_MISMATCH",
                            format!("Authenticated actorKind '{a}' mismatches parameter actorKind '{b}'"),
                        ));
                    }
                }
                let effective_actor = req_actor.or(param_actor);
                if let Err(violation) =
                    gate::validate_actor_action_boundary(effective_actor, action_name)
                {
                    return Self::gate_violation_response(violation);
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

                if effective_actor == Some("ai-agent")
                    || matches!(action_name, "create-bot-draft" | "createBotDraft")
                {
                    let param_profile =
                        Self::optional_param_str_or_invalid(params, "botProfileId");
                    if let (Some(p1), Some(p2)) = (req_profile, param_profile) {
                        if p1 != p2 {
                            return Self::gate_violation_response(gate::GateViolation::new(
                                "INVALID_BOT_PROFILE_ID",
                                format!(
                                    "Authenticated botProfileId '{p1}' mismatches parameter botProfileId '{p2}'"
                                ),
                            ));
                        }
                    }
                    if let Err(violation) =
                        gate::validate_bot_profile_id(req_profile.or(param_profile))
                    {
                        return Self::gate_violation_response(violation);
                    }
                }

                if is_mutating {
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
                        let escrow_wallet_ref = params
                            .and_then(|p| p.get("escrowWalletRef"))
                            .and_then(|v| v.as_str())
                            .unwrap_or("");
                        if let Err(violation) = gate::validate_kagitaba_ref(escrow_wallet_ref) {
                            return Self::gate_violation_response(violation);
                        }
                    }
                    if let Err(violation) =
                        gate::validate_live_trade_wire(action_name, self.live_trade_wire_enabled)
                    {
                        return Self::gate_violation_response(violation);
                    }
                }
            }
        }

        let must_fail_closed =
            req.expected_route.as_deref() == Some("yataverse-loopback") || is_mutating;

        match self.try_loopback_http(req, &validated_method, &validated_path, req.body.as_ref()) {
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
                }
            }
            Ok((status, body)) if status < 500 => OsdkProxyResponse {
                status,
                route: "yataverse-loopback".to_string(),
                body,
                fallback_reason: None,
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
                }
            }
        }
    }

    fn try_loopback_http(
        &self,
        req: &OsdkProxyRequest,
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
        if let Some(kind) = req.actor_kind.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            header.push_str(&format!("X-Tsukuru-Actor-Kind: {kind}\r\n"));
        }
        if let Some(id) = req.actor_id.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
            header.push_str(&format!("X-Tsukuru-Actor-Id: {id}\r\n"));
        }
        if let Some(profile) = req
            .bot_profile_id
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
        {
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
        let bridge_down = OsdkBridge::new("http://127.0.0.1:9").unwrap();
        let store = TsukuruStore::in_memory();

        let missing_principal_blocked = bridge_down.forward_or_fallback(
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

        let bot_register_blocked = bridge_down.forward_or_fallback(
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

        let bot_bad_profile = bridge_down.forward_or_fallback(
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

        let bot_draft_allowed_gate = bridge_down.forward_or_fallback(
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
        let bridge_redir = OsdkBridge::new(&format!("http://{addr}")).unwrap();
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
    }
}
