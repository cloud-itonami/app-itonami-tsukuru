#[derive(Debug, Clone, PartialEq, Eq)]
pub struct GateViolation {
    pub code: &'static str,
    pub message: String,
}

impl GateViolation {
    pub fn new(code: &'static str, message: impl Into<String>) -> Self {
        Self {
            code,
            message: message.into(),
        }
    }
}

/// Strictly requires loopback HTTP URLs (`http://127.0.0.1:<port>` or `http://[::1]:<port>`).
pub fn validate_loopback_url(raw_url: &str) -> Result<String, GateViolation> {
    let trimmed = raw_url.trim();
    if !trimmed.starts_with("http://") {
        return Err(GateViolation::new(
            "NON_LOOPBACK_ENDPOINT",
            "Yataverse OSDK endpoint must use http:// on loopback only.",
        ));
    }
    let after_scheme = trimmed["http://".len()..].trim_end_matches('/');
    if after_scheme.contains('/')
        || after_scheme.contains('?')
        || after_scheme.contains('#')
        || after_scheme.contains('@')
    {
        return Err(GateViolation::new(
            "NON_LOOPBACK_ENDPOINT",
            format!("Loopback endpoint must not contain userinfo, path, query, or fragment: {trimmed}"),
        ));
    }
    let is_ipv4_loopback = if let Some(port_str) = after_scheme.strip_prefix("127.0.0.1:") {
        if port_str == "8788" {
            return Err(GateViolation::new(
                "YATAVERSE_PORT_8788_FORBIDDEN",
                "Port 8788 is reserved for local Yataverse OSDK server isolation and must never be targeted (ADR-0038).",
            ));
        }
        matches!(port_str.parse::<u16>(), Ok(1..=65535))
    } else {
        after_scheme == "127.0.0.1"
    };
    let is_ipv6_loopback = if let Some(port_str) = after_scheme.strip_prefix("[::1]:") {
        if port_str == "8788" {
            return Err(GateViolation::new(
                "YATAVERSE_PORT_8788_FORBIDDEN",
                "Port 8788 is reserved for local Yataverse OSDK server isolation and must never be targeted (ADR-0038).",
            ));
        }
        matches!(port_str.parse::<u16>(), Ok(1..=65535))
    } else {
        after_scheme == "[::1]"
    };

    if !is_ipv4_loopback && !is_ipv6_loopback {
        return Err(GateViolation::new(
            "NON_LOOPBACK_ENDPOINT",
            format!("Only 127.0.0.1 or [::1] loopback endpoints are permitted: {trimmed}"),
        ));
    }

    Ok(format!("http://{after_scheme}"))
}

/// Rejects plaintext secrets/PEM keys and requires an exact `kagitaba://<vault>/<key>` reference URI
/// with no leading, trailing, or embedded whitespace.
pub fn validate_kagitaba_ref(raw_ref: &str) -> Result<(), GateViolation> {
    let upper = raw_ref.to_ascii_uppercase();
    let pem_private = concat!("BEGIN ", "PRIVATE KEY");
    let pem_rsa = concat!("BEGIN RSA ", "PRIVATE KEY");
    let pem_ec = concat!("BEGIN EC ", "PRIVATE KEY");
    if upper.contains(pem_private)
        || upper.contains(pem_rsa)
        || upper.contains(pem_ec)
        || upper.contains("PASSWORD=")
        || raw_ref.contains('\n')
        || raw_ref.contains('\r')
    {
        return Err(GateViolation::new(
            "SECRET_MATERIAL_FORBIDDEN",
            "Raw private keys or plaintext passwords must never be stored; pass a kagitaba:// reference only.",
        ));
    }
    if raw_ref.is_empty()
        || raw_ref != raw_ref.trim()
        || raw_ref.chars().any(|c| c.is_whitespace() || c.is_control())
    {
        return Err(GateViolation::new(
            "INVALID_KAGITABA_REF",
            format!("Kagitaba reference must be exact kagitaba://<vault>/<key> without whitespace, got '{raw_ref}'"),
        ));
    }
    let Some(rest) = raw_ref.strip_prefix("kagitaba://") else {
        return Err(GateViolation::new(
            "INVALID_KAGITABA_REF",
            format!("Secret reference must start with kagitaba://, got '{raw_ref}'"),
        ));
    };
    let mut parts = rest.split('/');
    let vault = parts.next().unwrap_or("");
    let key = parts.next().unwrap_or("");
    if vault.is_empty() || key.is_empty() {
        return Err(GateViolation::new(
            "INVALID_KAGITABA_REF",
            format!("Kagitaba reference must be kagitaba://<vault>/<key>, got '{raw_ref}'"),
        ));
    }
    Ok(())
}

pub fn validate_hs_code(raw: &str) -> Result<(), GateViolation> {
    let trimmed = raw.trim();
    if (6..=10).contains(&trimmed.len()) && trimmed.bytes().all(|b| b.is_ascii_digit()) {
        return Ok(());
    }
    Err(GateViolation::new(
        "INVALID_HS_CODE",
        format!("HS code must be 6-10 digits, got '{trimmed}'"),
    ))
}

pub fn validate_incoterm(raw: &str) -> Result<(), GateViolation> {
    let trimmed = raw.trim();
    if matches!(
        trimmed,
        "EXW" | "FCA" | "CPT" | "CIP" | "DAP" | "DPU" | "DDP" | "FAS" | "FOB" | "CFR" | "CIF"
    ) {
        return Ok(());
    }
    Err(GateViolation::new(
        "INVALID_INCOTERM",
        format!("Unsupported Incoterm '{trimmed}'"),
    ))
}

pub fn validate_sha256_hex(raw: &str) -> Result<(), GateViolation> {
    let trimmed = raw.trim();
    if trimmed.len() == 64
        && trimmed
            .bytes()
            .all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f'))
    {
        return Ok(());
    }
    Err(GateViolation::new(
        "INVALID_SHA256",
        "Design artifact digest must be 64 lowercase hex characters.",
    ))
}

pub const CANONICAL_BOT_PROFILE_ID: &str = "bot-profile:cloud-itonami-isic-4610";

pub fn is_bot_allowed_action(action_api_name: &str) -> bool {
    matches!(action_api_name, "create-bot-draft" | "createBotDraft")
}

pub fn validate_bot_profile_id(bot_profile_id: Option<&str>) -> Result<(), GateViolation> {
    match bot_profile_id.map(str::trim) {
        Some(value) if value == CANONICAL_BOT_PROFILE_ID => Ok(()),
        Some(value) => Err(GateViolation::new(
            "INVALID_BOT_PROFILE_ID",
            format!("botProfileId must match canonical '{CANONICAL_BOT_PROFILE_ID}', got '{value}'"),
        )),
        None => Err(GateViolation::new(
            "INVALID_BOT_PROFILE_ID",
            format!("botProfileId is required and must match '{CANONICAL_BOT_PROFILE_ID}'"),
        )),
    }
}

pub fn validate_actor_action_boundary(
    actor_kind: Option<&str>,
    action_api_name: &str,
) -> Result<(), GateViolation> {
    let Some(raw) = actor_kind.map(str::trim).filter(|s| !s.is_empty()) else {
        return Err(GateViolation::new(
            "MISSING_ACTOR_PRINCIPAL",
            "Authenticated actor principal (actorKind: 'human' or 'ai-agent') is required.",
        ));
    };
    match raw {
        "human" => Ok(()),
        "ai-agent" => {
            if is_bot_allowed_action(action_api_name) {
                Ok(())
            } else {
                Err(GateViolation::new(
                    "BOT_MUTATION_FORBIDDEN",
                    format!(
                        "ISIC 4610 allowlist forbids ai-agent from executing '{action_api_name}' (allowed: create-bot-draft only)"
                    ),
                ))
            }
        }
        other => Err(GateViolation::new(
            "INVALID_ACTOR_KIND",
            format!("actorKind must be 'human' or 'ai-agent', got '{other}'"),
        )),
    }
}

pub fn validate_supplier_sanctions(sanctions_status: &str) -> Result<(), GateViolation> {
    if sanctions_status.trim() == "blocked" {
        return Err(GateViolation::new(
            "SANCTIONS_BLOCKED_SUPPLIER",
            "Blocked/sanctioned supplier cannot participate in RFQ quotes or purchase orders.",
        ));
    }
    Ok(())
}

pub fn is_known_action_api_name(action_api_name: &str) -> bool {
    matches!(
        action_api_name,
        "register-supplier"
            | "registerSupplier"
            | "register-factory-facility"
            | "registerFactoryFacility"
            | "publish-catalog-listing"
            | "publishCatalogListing"
            | "create-rfq-inquiry"
            | "createRfqInquiry"
            | "attach-design-artifact"
            | "attachDesignArtifact"
            | "submit-supplier-quote"
            | "submitSupplierQuote"
            | "place-purchase-order"
            | "placePurchaseOrder"
            | "request-product-sample"
            | "requestProductSample"
            | "record-quality-inspection"
            | "recordQualityInspection"
            | "upsert-shipment"
            | "upsertShipment"
            | "manage-trade-assurance"
            | "manageTradeAssurance"
            | "create-bot-draft"
            | "createBotDraft"
            | "record-audit"
            | "recordAudit"
            | "publish-rfq-inquiry"
            | "publishRfqInquiry"
            | "withdraw-supplier-quote"
            | "withdrawSupplierQuote"
            | "award-supplier-quote"
            | "awardSupplierQuote"
            | "cancel-rfq-inquiry"
            | "cancelRfqInquiry"
            | "update-sample-evaluation"
            | "updateSampleEvaluation"
            | "update-production-progress"
            | "updateProductionProgress"
    )
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PostPathClass<'a> {
    ReadOnlyQuery,
    RecognizedAction(&'a str),
    UnclassifiedWrite,
}

pub fn extract_action_api_name(path: &str) -> Option<&str> {
    let without_query = path.split('?').next().unwrap_or(path);
    let parts: Vec<&str> = without_query
        .split('/')
        .filter(|segment| !segment.is_empty())
        .collect();
    if parts.len() == 7
        && parts[0] == "api"
        && parts[1] == "v2"
        && parts[2] == "ontologies"
        && !parts[3].is_empty()
        && parts[4] == "actions"
        && !parts[5].is_empty()
        && parts[6] == "apply"
    {
        Some(parts[5])
    } else {
        None
    }
}

pub fn classify_post_path(path: &str) -> PostPathClass<'_> {
    let without_query = path.split('?').next().unwrap_or(path);
    let parts: Vec<&str> = without_query
        .split('/')
        .filter(|segment| !segment.is_empty())
        .collect();

    if parts.len() < 5
        || parts[0] != "api"
        || parts[1] != "v2"
        || parts[2] != "ontologies"
        || parts[3].is_empty()
    {
        return PostPathClass::UnclassifiedWrite;
    }

    // Recognized read-only OSDK v2 query POST endpoints used by @osdk/client.
    if parts.len() == 7
        && parts[4] == "objects"
        && !parts[5].is_empty()
        && matches!(parts[6], "search" | "aggregate" | "count")
    {
        return PostPathClass::ReadOnlyQuery;
    }
    if parts.len() == 6
        && parts[4] == "objectSets"
        && matches!(parts[5], "loadObjects" | "aggregate")
    {
        return PostPathClass::ReadOnlyQuery;
    }

    if let Some(action_name) = extract_action_api_name(path) {
        if is_known_action_api_name(action_name) {
            return PostPathClass::RecognizedAction(action_name);
        }
    }

    PostPathClass::UnclassifiedWrite
}

pub fn is_live_trade_mutation_action(action_api_name: &str) -> bool {
    matches!(
        action_api_name,
        "publish-rfq-inquiry"
            | "publishRfqInquiry"
            | "award-supplier-quote"
            | "awardSupplierQuote"
            | "place-purchase-order"
            | "placePurchaseOrder"
            | "manage-trade-assurance"
            | "manageTradeAssurance"
    )
}

pub fn validate_live_trade_wire(
    action_api_name: &str,
    live_trade_wire_enabled: bool,
) -> Result<(), GateViolation> {
    if is_live_trade_mutation_action(action_api_name) && !live_trade_wire_enabled {
        return Err(GateViolation::new(
            "LIVE_TRADE_WIRE_CLOSED",
            format!(
                "LIVE_TRADE_WIRE_CLOSED: execution-side guard blocks '{action_api_name}' until Legal / Decision / Torihiki approval is recorded."
            ),
        ));
    }
    Ok(())
}

pub fn validate_trade_assurance_wire(
    settlement_rail: Option<&str>,
    wire_policy: Option<&str>,
) -> Result<(), GateViolation> {
    match (settlement_rail, wire_policy) {
        (Some("deferred-usdc-escrow-intent"), Some("fail-closed-manual-consent")) => Ok(()),
        _ => Err(GateViolation::new(
            "LIVE_PAYMENT_WIRE_CLOSED",
            "LIVE_PAYMENT_WIRE_CLOSED: explicit exact string match settlementRail='deferred-usdc-escrow-intent' and wirePolicy='fail-closed-manual-consent' is required (missing, null, surrounding whitespace, and non-strings are rejected; AWAI-3244/3246).",
        )),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn loopback_and_kagitaba_guards_enforce_boundaries() {
        assert_eq!(
            validate_loopback_url("http://127.0.0.1:8788")
                .unwrap_err()
                .code,
            "YATAVERSE_PORT_8788_FORBIDDEN"
        );
        assert_eq!(
            validate_loopback_url("http://[::1]:8788")
                .unwrap_err()
                .code,
            "YATAVERSE_PORT_8788_FORBIDDEN"
        );
        assert!(validate_loopback_url("http://127.0.0.1:18789").is_ok());
        assert!(validate_loopback_url("http://[::1]:18789").is_ok());
        assert!(validate_loopback_url("https://127.0.0.1:18789").is_err());
        assert!(validate_loopback_url("http://127.0.0.1@evil.example:18789").is_err());

        assert!(validate_kagitaba_ref("kagitaba://buyer-self-vault/payment-intent-01").is_ok());
        let dynamic_pem = concat!("-----BEGIN ", "PRIVATE KEY-----\nMII...");
        assert!(validate_kagitaba_ref(dynamic_pem).is_err());
        assert!(validate_kagitaba_ref("plain-secret-value").is_err());
        for padded in [
            " kagitaba://buyer-self-vault/payment-intent-1 ",
            "kagitaba://buyer-self-vault/payment-intent-1 ",
            " kagitaba://buyer-self-vault/payment-intent-1",
            "\tkagitaba://buyer-self-vault/payment-intent-1",
            "",
        ] {
            assert_eq!(
                validate_kagitaba_ref(padded).unwrap_err().code,
                "INVALID_KAGITABA_REF",
                "padded={padded:?}"
            );
        }
    }

    #[test]
    fn trade_and_isic4610_guards_work() {
        assert!(validate_hs_code("761699").is_ok());
        assert!(validate_hs_code("abc").is_err());
        assert!(validate_incoterm("FOB").is_ok());
        assert!(validate_incoterm("XYZ").is_err());
        assert!(validate_sha256_hex("0f343b0931126a20f133d67c2b018a3b1d2c7a1f0e8b6c5d4e3f2a1b0c9d8e7f").is_ok());
        assert!(validate_sha256_hex("short").is_err());
        assert_eq!(
            validate_actor_action_boundary(None, "register-supplier")
                .unwrap_err()
                .code,
            "MISSING_ACTOR_PRINCIPAL"
        );
        assert_eq!(
            validate_actor_action_boundary(Some(""), "create-rfq-inquiry")
                .unwrap_err()
                .code,
            "MISSING_ACTOR_PRINCIPAL"
        );
        assert_eq!(
            validate_actor_action_boundary(Some("ai-agent"), "register-supplier")
                .unwrap_err()
                .code,
            "BOT_MUTATION_FORBIDDEN"
        );
        assert_eq!(
            validate_actor_action_boundary(Some("ai-agent"), "place-purchase-order")
                .unwrap_err()
                .code,
            "BOT_MUTATION_FORBIDDEN"
        );
        assert!(validate_actor_action_boundary(Some("ai-agent"), "create-bot-draft").is_ok());
        assert!(validate_actor_action_boundary(Some("human"), "place-purchase-order").is_ok());
        assert!(validate_actor_action_boundary(Some("human"), "register-supplier").is_ok());
        assert!(validate_bot_profile_id(Some(CANONICAL_BOT_PROFILE_ID)).is_ok());
        assert_eq!(
            validate_bot_profile_id(None).unwrap_err().code,
            "INVALID_BOT_PROFILE_ID"
        );
        assert_eq!(
            validate_bot_profile_id(Some("bot-profile:spoofed"))
                .unwrap_err()
                .code,
            "INVALID_BOT_PROFILE_ID"
        );
        assert!(validate_supplier_sanctions("blocked").is_err());
        assert!(validate_supplier_sanctions("unverified-self-declared").is_ok());
    }

    #[test]
    fn trade_assurance_and_live_wire_guards_require_exact_allowlist() {
        assert_eq!(
            extract_action_api_name("/api/v2/ontologies/ri.test/actions/manage-trade-assurance/apply?x=1"),
            Some("manage-trade-assurance")
        );
        assert_eq!(
            extract_action_api_name("/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry"),
            None
        );
        assert_eq!(
            extract_action_api_name(
                "/api/v2/ontologies/ri.test/actions/manage-trade-assurance/apply/extra"
            ),
            None
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry/search"),
            PostPathClass::ReadOnlyQuery
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry/aggregate"),
            PostPathClass::ReadOnlyQuery
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/objects/TsukuruRfqInquiry/count"),
            PostPathClass::ReadOnlyQuery
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/objectSets/loadObjects"),
            PostPathClass::ReadOnlyQuery
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/objectSets/aggregate"),
            PostPathClass::ReadOnlyQuery
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/actions/register-supplier/apply"),
            PostPathClass::RecognizedAction("register-supplier")
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/actions/unknown-action/apply"),
            PostPathClass::UnclassifiedWrite
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/actions/applyBatch"),
            PostPathClass::UnclassifiedWrite
        );
        assert_eq!(
            classify_post_path("/api/v2/ontologies/ri.test/objects/TsukuruSupplier"),
            PostPathClass::UnclassifiedWrite
        );

        assert!(validate_live_trade_wire("manage-trade-assurance", false).is_err());
        assert!(validate_live_trade_wire("manage-trade-assurance", true).is_ok());
        assert!(validate_live_trade_wire("record-quality-inspection", false).is_ok());

        assert!(
            validate_trade_assurance_wire(
                Some("deferred-usdc-escrow-intent"),
                Some("fail-closed-manual-consent")
            )
            .is_ok()
        );
        for (bad_rail, bad_policy) in [
            (None, None),
            (None, Some("fail-closed-manual-consent")),
            (Some("deferred-usdc-escrow-intent"), None),
            (Some(" deferred-usdc-escrow-intent"), Some("fail-closed-manual-consent")),
            (Some("deferred-usdc-escrow-intent "), Some("fail-closed-manual-consent")),
            (Some("deferred-usdc-escrow-intent"), Some(" fail-closed-manual-consent")),
            (Some("deferred-usdc-escrow-intent"), Some("fail-closed-manual-consent ")),
            (Some("auto-pay"), Some("fail-closed-manual-consent")),
            (Some("base-direct-pay"), Some("fail-closed-manual-consent")),
            (Some(""), Some("fail-closed-manual-consent")),
            (Some("deferred-usdc-escrow-intent"), Some("auto-release")),
        ] {
            assert_eq!(
                validate_trade_assurance_wire(bad_rail, bad_policy)
                    .unwrap_err()
                    .code,
                "LIVE_PAYMENT_WIRE_CLOSED"
            );
        }
    }
}
