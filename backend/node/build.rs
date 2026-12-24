//! Records the commit this binary is built from, for `--version` and `GET /version` (#125).

include!("build_commit.rs");

/// What the binary is built from, from this crate's directory.
const SOURCES: [&str; 8] = [
    "build.rs",
    "build_commit.rs",
    "Cargo.toml",
    "src",
    "../../core/Cargo.toml",
    "../../core/src",
    "../../Cargo.toml",
    "../../Cargo.lock",
];

fn main() {
    let dir = std::path::PathBuf::from(std::env::var("CARGO_MANIFEST_DIR").expect("set by cargo"));
    println!("cargo:rerun-if-env-changed=CONFIDANT_COMMIT");
    // A commit or a checkout moves HEAD or its log without touching a source file.
    let head = ["HEAD", "logs/HEAD"]
        .iter()
        .filter_map(|f| git(&dir, &["rev-parse", "--git-path", f]));
    // Cargo reruns the script on every build for a path that does not exist.
    for p in SOURCES.iter().map(|s| s.to_string()).chain(head) {
        if dir.join(&p).exists() {
            println!("cargo:rerun-if-changed={p}");
        }
    }
    let said = std::env::var("CONFIDANT_COMMIT").ok();
    let from = built_from(&dir, "backend/node/", &SOURCES, said.as_deref());
    println!("cargo:rustc-env=CONFIDANT_BUILT_FROM={from}");
}
