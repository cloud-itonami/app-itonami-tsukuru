pub mod gate;
pub mod osdk_bridge;
pub mod state;

use gate::GateViolation;
use osdk_bridge::{
    AuthenticatedHostPrincipal, OsdkBridge, OsdkProxyRequest, OsdkProxyResponse,
    VerifiedHostAuthProof,
};
use serde::Serialize;
use state::TsukuruStore;
use std::collections::HashMap;
use tauri::State;

pub struct TsukuruHostState {
    pub bridge: OsdkBridge,
    pub store: TsukuruStore,
}

impl TsukuruHostState {
    /// Startup host state always begins unauthenticated (`host_principal = None`).
    /// Principal binding is restricted to trusted Rust-side authentication via
    /// `authenticate_host_session(&VerifiedHostAuthProof)`.
    pub fn startup_unauthenticated() -> Self {
        Self {
            bridge: OsdkBridge::default(),
            store: TsukuruStore::in_memory(),
        }
    }

    pub fn authenticate_host_session(
        &self,
        proof: &VerifiedHostAuthProof,
    ) -> Result<AuthenticatedHostPrincipal, GateViolation> {
        self.bridge.bind_verified_host_principal(proof)
    }

    pub fn handle_osdk_request(&self, request: &OsdkProxyRequest) -> OsdkProxyResponse {
        self.bridge.forward_or_fallback(request, &self.store)
    }

    pub fn host_status(&self) -> TsukuruHostStatus {
        TsukuruHostStatus {
            app_id: "tsukuru".to_string(),
            ontology_rid: "ri.ontology.yataverse.ontology.tsukuru".to_string(),
            loopback_endpoint: self.bridge.endpoint().to_string(),
            authenticated: self.bridge.is_authenticated(),
            object_counts: self.store.counts_summary(),
            checked_at: chrono::Utc::now().to_rfc3339(),
        }
    }

    pub fn with_host_principal(
        loopback_url: &str,
        principal: Option<AuthenticatedHostPrincipal>,
    ) -> Result<Self, String> {
        Ok(Self {
            bridge: OsdkBridge::with_principal(loopback_url, principal)?,
            store: TsukuruStore::in_memory(),
        })
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TsukuruHostStatus {
    pub app_id: String,
    pub ontology_rid: String,
    pub loopback_endpoint: String,
    pub authenticated: bool,
    pub object_counts: HashMap<String, usize>,
    pub checked_at: String,
}

#[tauri::command]
fn tsukuru_osdk_request(
    request: OsdkProxyRequest,
    state: State<'_, TsukuruHostState>,
) -> OsdkProxyResponse {
    state.handle_osdk_request(&request)
}

#[tauri::command]
fn tsukuru_host_status(state: State<'_, TsukuruHostState>) -> TsukuruHostStatus {
    state.host_status()
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let host_state = TsukuruHostState::startup_unauthenticated();
    tauri::Builder::default()
        .manage(host_state)
        .invoke_handler(tauri::generate_handler![
            tsukuru_osdk_request,
            tsukuru_host_status,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Tsukuru Tauri application");
}

#[cfg(test)]
mod tests {
    use super::*;
    use osdk_bridge::HostAuthVerifier;
    use serde_json::json;

    #[test]
    fn startup_begins_unauthenticated_and_binds_only_via_trusted_host_auth() {
        let state = TsukuruHostState::startup_unauthenticated();
        assert!(!state.host_status().authenticated);
        assert!(state.bridge.host_principal().is_none());

        // Immediately after startup, BOTH local-inprocess and yataverse-loopback fail closed.
        for expected_route in [
            Some("local-inprocess".to_string()),
            Some("yataverse-loopback".to_string()),
        ] {
            let blocked = state.handle_osdk_request(&OsdkProxyRequest {
                method: "POST".to_string(),
                path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
                body: Some(json!({
                    "options": { "mode": "VALIDATE_AND_EXECUTE" },
                    "parameters": {
                        "actorKind": "human",
                        "actorId": "did:web:awai.network",
                        "supplierId": "did:web:startup-unauth.jp",
                        "legalName": "Startup Unauth",
                        "countryCode": "JP"
                    }
                })),
                expected_route: expected_route.clone(),
                actor_kind: Some("human".to_string()),
                actor_id: Some("did:web:awai.network".to_string()),
                bot_profile_id: None,
            });
            assert_eq!(blocked.status, 403, "route={expected_route:?}");
            assert_eq!(blocked.body["errorCode"], "MISSING_ACTOR_PRINCIPAL");
            assert!(blocked.authorized_principal.is_none());
        }

        // HostAuthVerifier rejects invalid principals (empty actorId, non-canonical bot profile).
        assert_eq!(
            HostAuthVerifier::verify_desktop_human_session("desktop-keychain", "   ")
                .unwrap_err()
                .code,
            "MISSING_ACTOR_PRINCIPAL"
        );
        assert_eq!(
            HostAuthVerifier::verify_canonical_bot_session("desktop-keychain", "bot-profile:evil")
                .unwrap_err()
                .code,
            "INVALID_BOT_PROFILE_ID"
        );

        // Bind verified human principal via trusted Rust host auth pathway.
        let human_proof = HostAuthVerifier::verify_desktop_human_session(
            "desktop-keychain",
            "did:web:awai.network",
        )
        .unwrap();
        let bound = state.authenticate_host_session(&human_proof).unwrap();
        assert_eq!(bound.actor_kind, "human");
        assert_eq!(bound.actor_id, "did:web:awai.network");
        assert!(state.host_status().authenticated);

        // Legitimate local-inprocess request now passes Rust gates and returns authorizedPrincipal.
        let allowed = state.handle_osdk_request(&OsdkProxyRequest {
            method: "POST".to_string(),
            path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
            body: Some(json!({
                "options": { "mode": "VALIDATE_AND_EXECUTE" },
                "parameters": {
                    "supplierId": "did:web:startup-auth-ok.jp",
                    "legalName": "Startup Auth OK",
                    "countryCode": "JP"
                }
            })),
            expected_route: Some("local-inprocess".to_string()),
            actor_kind: Some("human".to_string()),
            actor_id: Some("did:web:awai.network".to_string()),
            bot_profile_id: None,
        });
        assert_eq!(allowed.status, 501);
        assert_eq!(allowed.route, "local-inprocess");
        assert_eq!(allowed.authorized_principal.as_ref(), Some(&bound));

        // Mismatched caller/body principal still fails closed with 403 and no authorizedPrincipal.
        let mismatched = state.handle_osdk_request(&OsdkProxyRequest {
            method: "POST".to_string(),
            path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
            body: Some(json!({
                "options": { "mode": "VALIDATE_AND_EXECUTE" },
                "parameters": {
                    "actorId": "did:web:impersonator.invalid",
                    "supplierId": "did:web:startup-mismatch.jp",
                    "legalName": "Startup Mismatch",
                    "countryCode": "JP"
                }
            })),
            expected_route: Some("local-inprocess".to_string()),
            actor_kind: Some("human".to_string()),
            actor_id: Some("did:web:awai.network".to_string()),
            bot_profile_id: None,
        });
        assert_eq!(mismatched.status, 403);
        assert_eq!(mismatched.body["errorCode"], "ACTOR_PRINCIPAL_MISMATCH");
        assert!(mismatched.authorized_principal.is_none());

        // Bind verified bot principal and confirm human-only action still fails closed with 403.
        let bot_proof = HostAuthVerifier::verify_canonical_bot_session(
            "desktop-keychain",
            gate::CANONICAL_BOT_PROFILE_ID,
        )
        .unwrap();
        let bound_bot = state.authenticate_host_session(&bot_proof).unwrap();
        let bot_blocked = state.handle_osdk_request(&OsdkProxyRequest {
            method: "POST".to_string(),
            path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
            body: Some(json!({
                "options": { "mode": "VALIDATE_AND_EXECUTE" },
                "parameters": {
                    "supplierId": "did:web:bot-blocked.jp",
                    "legalName": "Bot Blocked",
                    "countryCode": "JP"
                }
            })),
            expected_route: Some("local-inprocess".to_string()),
            actor_kind: Some("ai-agent".to_string()),
            actor_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
            bot_profile_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
        });
        assert_eq!(bot_blocked.status, 403);
        assert_eq!(bot_blocked.body["errorCode"], "BOT_MUTATION_FORBIDDEN");
        assert!(bot_blocked.authorized_principal.is_none());

        let bot_draft_allowed = state.handle_osdk_request(&OsdkProxyRequest {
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
            expected_route: Some("local-inprocess".to_string()),
            actor_kind: Some("ai-agent".to_string()),
            actor_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
            bot_profile_id: Some(gate::CANONICAL_BOT_PROFILE_ID.to_string()),
        });
        assert_eq!(bot_draft_allowed.status, 501);
        assert_eq!(bot_draft_allowed.route, "local-inprocess");
        assert_eq!(bot_draft_allowed.authorized_principal.as_ref(), Some(&bound_bot));
    }
}
