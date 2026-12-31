pub mod gate;
pub mod osdk_bridge;
pub mod state;

#[cfg(test)]
use osdk_bridge::AuthenticatedHostPrincipal;
use osdk_bridge::{OsdkBridge, OsdkProxyRequest, OsdkProxyResponse};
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
    /// Protected native IPC remains fail-closed (`403 MISSING_ACTOR_PRINCIPAL`) until
    /// a verified host-session authentication provider is wired in the AWAI-4003 follow-up PR.
    pub fn startup_unauthenticated() -> Self {
        Self {
            bridge: OsdkBridge::default(),
            store: TsukuruStore::in_memory(),
        }
    }

    pub fn handle_osdk_request(&self, request: &OsdkProxyRequest) -> OsdkProxyResponse {
        self.bridge.forward_or_fallback(request, &self.store)
    }

    pub fn host_status(&self) -> TsukuruHostStatus {
        TsukuruHostStatus {
            app_id: "tsukuru".to_string(),
            ontology_rid: "ri.ontology.yataverse.ontology.tsukuru".to_string(),
            loopback_endpoint: self.bridge.endpoint().map(str::to_string),
            authenticated: self.bridge.is_authenticated(),
            object_counts: self.store.counts_summary(),
            checked_at: chrono::Utc::now().to_rfc3339(),
        }
    }

    #[cfg(test)]
    pub fn set_test_host_principal(&self, principal: Option<AuthenticatedHostPrincipal>) {
        self.bridge.set_test_host_principal(principal);
    }
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TsukuruHostStatus {
    pub app_id: String,
    pub ontology_rid: String,
    pub loopback_endpoint: Option<String>,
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
    use serde_json::json;

    #[test]
    fn startup_fails_closed_unauthenticated_and_enforces_boundaries_under_test_host_principal() {
        let state = TsukuruHostState::startup_unauthenticated();
        assert!(!state.host_status().authenticated);
        assert!(state.host_status().loopback_endpoint.is_none());
        assert!(state.bridge.host_principal().is_none());

        // Exact production startup path: BOTH local-inprocess and yataverse-loopback fail closed
        // with 403 MISSING_ACTOR_PRINCIPAL and no authorizedPrincipal.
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

        // Under a test-only host principal (non-default human DID), caller-omitted headers succeed
        // and Rust returns the exact host-bound authorizedPrincipal.
        let test_human = AuthenticatedHostPrincipal::new("human", "did:web:buyer.example.jp", None);
        state.set_test_host_principal(Some(test_human.clone()));
        assert!(state.host_status().authenticated);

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
            actor_kind: None,
            actor_id: None,
            bot_profile_id: None,
        });
        assert_eq!(allowed.status, 501);
        assert_eq!(allowed.route, "local-inprocess");
        assert_eq!(allowed.authorized_principal.as_ref(), Some(&test_human));

        // Caller asserting a different DID (e.g. hardcoded desktop default) fails closed with 403.
        let mismatched = state.handle_osdk_request(&OsdkProxyRequest {
            method: "POST".to_string(),
            path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
            body: Some(json!({
                "options": { "mode": "VALIDATE_AND_EXECUTE" },
                "parameters": {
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

        // Under a test-only canonical bot principal, human-only actions fail closed with 403
        // while create-bot-draft passes with authorizedPrincipal.
        let test_bot = AuthenticatedHostPrincipal::test_bot();
        state.set_test_host_principal(Some(test_bot.clone()));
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
            actor_kind: None,
            actor_id: None,
            bot_profile_id: None,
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
            actor_kind: None,
            actor_id: None,
            bot_profile_id: None,
        });
        assert_eq!(bot_draft_allowed.status, 501);
        assert_eq!(bot_draft_allowed.route, "local-inprocess");
        assert_eq!(bot_draft_allowed.authorized_principal.as_ref(), Some(&test_bot));

        // Unavailable loopback bridge fails closed with 503 ROUTE_UNAVAILABLE_FAIL_CLOSED and zero side effects.
        let unavailable_state = TsukuruHostState {
            bridge: OsdkBridge::with_test_host_principal(
                "http://127.0.0.1:9",
                Some(test_human),
            )
            .unwrap(),
            store: TsukuruStore::in_memory(),
        };
        let unavailable = unavailable_state.handle_osdk_request(&OsdkProxyRequest {
            method: "POST".to_string(),
            path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
            body: Some(json!({
                "options": { "mode": "VALIDATE_AND_EXECUTE" },
                "parameters": {
                    "supplierId": "did:web:bridge-unavailable.jp",
                    "legalName": "Bridge Unavailable",
                    "countryCode": "JP"
                }
            })),
            expected_route: Some("yataverse-loopback".to_string()),
            actor_kind: None,
            actor_id: None,
            bot_profile_id: None,
        });
        assert_eq!(unavailable.status, 503);
        assert_eq!(unavailable.body["errorCode"], "ROUTE_UNAVAILABLE_FAIL_CLOSED");
        assert!(unavailable.authorized_principal.is_none());
        assert!(unavailable_state.store.counts_summary().values().all(|&c| c == 0));

        // Clearing host principal returns startup state to unauthenticated fail-closed with zero side effects.
        state.set_test_host_principal(None);
        assert!(!state.host_status().authenticated);
        let cleared_blocked = state.handle_osdk_request(&OsdkProxyRequest {
            method: "POST".to_string(),
            path: "/api/v2/ontologies/ri.test/actions/register-supplier/apply".to_string(),
            body: Some(json!({
                "options": { "mode": "VALIDATE_AND_EXECUTE" },
                "parameters": {
                    "supplierId": "did:web:after-clear.jp",
                    "legalName": "After Clear",
                    "countryCode": "JP"
                }
            })),
            expected_route: Some("local-inprocess".to_string()),
            actor_kind: None,
            actor_id: None,
            bot_profile_id: None,
        });
        assert_eq!(cleared_blocked.status, 403);
        assert_eq!(cleared_blocked.body["errorCode"], "MISSING_ACTOR_PRINCIPAL");
        assert!(cleared_blocked.authorized_principal.is_none());
        assert!(state.store.counts_summary().values().all(|&c| c == 0));
    }
}
