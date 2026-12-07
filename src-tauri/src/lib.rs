pub mod gate;
pub mod osdk_bridge;
pub mod state;

use osdk_bridge::{
    AuthenticatedHostPrincipal, OsdkBridge, OsdkProxyRequest, OsdkProxyResponse,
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
    pub fn desktop_default() -> Self {
        Self {
            bridge: OsdkBridge::default(),
            store: TsukuruStore::in_memory(),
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
    pub object_counts: HashMap<String, usize>,
    pub checked_at: String,
}

#[tauri::command]
fn tsukuru_osdk_request(
    request: OsdkProxyRequest,
    state: State<'_, TsukuruHostState>,
) -> OsdkProxyResponse {
    state.bridge.forward_or_fallback(&request, &state.store)
}

#[tauri::command]
fn tsukuru_host_status(state: State<'_, TsukuruHostState>) -> TsukuruHostStatus {
    TsukuruHostStatus {
        app_id: "tsukuru".to_string(),
        ontology_rid: "ri.ontology.yataverse.ontology.tsukuru".to_string(),
        loopback_endpoint: state.bridge.endpoint().to_string(),
        object_counts: state.store.counts_summary(),
        checked_at: chrono::Utc::now().to_rfc3339(),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let host_state = TsukuruHostState::desktop_default();
    tauri::Builder::default()
        .manage(host_state)
        .invoke_handler(tauri::generate_handler![
            tsukuru_osdk_request,
            tsukuru_host_status,
        ])
        .run(tauri::generate_context!())
        .expect("error while running Tsukuru Tauri application");
}
