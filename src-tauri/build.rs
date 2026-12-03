fn main() {
    tauri_build::try_build(
        tauri_build::Attributes::new().app_manifest(
            tauri_build::AppManifest::new().commands(&[
                "tsukuru_osdk_request",
                "tsukuru_host_status",
            ]),
        ),
    )
    .expect("Tsukuru Tauri build configuration failed");
}
