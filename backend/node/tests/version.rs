//! The version line: `<number> (commit <40 hex>)` from the checkout, from `CONFIDANT_COMMIT`, or neither.

use std::path::{Path, PathBuf};
use std::process::Command;

include!("../build_commit.rs");

const SAID: &str = "0123456789abcdef0123456789abcdef01234567";

/// A throwaway repository with one committed file at `backend/node/src.rs`; returns the crate's directory.
fn repo(name: &str) -> PathBuf {
    let top = std::env::temp_dir().join(format!("confidant-version-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&top);
    let dir = top.join("backend/node");
    std::fs::create_dir_all(&dir).unwrap();
    std::fs::write(dir.join("src.rs"), "one").unwrap();
    run(&top, &["init", "-q"]);
    run(&top, &["add", "-A"]);
    run(
        &top,
        &[
            "-c",
            "user.name=test",
            "-c",
            "user.email=test@example.invalid",
            "-c",
            "commit.gpgsign=false",
            "commit",
            "-qm",
            "one",
        ],
    );
    dir
}

fn run(dir: &Path, args: &[&str]) {
    assert!(git(dir, args).is_some(), "git {args:?}");
}

#[test]
fn the_checkout_answers_first_and_says_when_it_is_changed() {
    let dir = repo("checkout");
    let head = git(&dir, &["rev-parse", "HEAD"]).unwrap();
    let line = || built_from(&dir, "backend/node/", &["."], Some(SAID));
    assert_eq!(line(), format!("commit {head}"));
    std::fs::write(dir.join("notes.txt"), "untracked").unwrap();
    assert_eq!(line(), format!("commit {head}"));
    std::fs::write(dir.join("src.rs"), "two").unwrap();
    assert_eq!(line(), format!("commit {head}, with uncommitted changes"));
    // Another repository's commit is never ours.
    assert_eq!(
        built_from(&dir, "elsewhere/", &["src.rs"], None),
        "commit not recorded"
    );
    std::fs::remove_dir_all(dir.ancestors().nth(2).unwrap()).unwrap();
}

#[test]
fn without_a_checkout_the_environment_answers() {
    let dir = std::env::temp_dir();
    let line = |said| built_from(&dir, "backend/node/", &["src"], said);
    assert_eq!(line(Some(SAID)), format!("commit {SAID}"));
    assert_eq!(line(None), "commit not recorded");
    for bad in ["", "ef7a90b", &SAID.to_uppercase(), &SAID.replace('0', "g")] {
        assert!(
            std::panic::catch_unwind(|| built_from(&dir, "backend/node/", &["src"], Some(bad)))
                .is_err(),
            "{bad:?} is not a full commit id"
        );
    }
}

#[test]
fn the_binary_prints_its_line_without_any_other_argument() {
    let out = Command::new(env!("CARGO_BIN_EXE_confidant-node"))
        .arg("--version")
        .output()
        .unwrap();
    assert!(out.status.success());
    let line = String::from_utf8(out.stdout).unwrap();
    assert_eq!(line, format!("confidant-node {}\n", confidant_node::BUILD));
    // Built here: this checkout's commit; in a tree without git, what the build was told, or nothing.
    let head = git(
        Path::new(env!("CARGO_MANIFEST_DIR")),
        &["rev-parse", "HEAD"],
    );
    let expected = match (head, option_env!("CONFIDANT_COMMIT")) {
        (Some(head), _) => format!("commit {head}"),
        (None, Some(said)) => format!("commit {said})"),
        (None, None) => "commit not recorded)".to_owned(),
    };
    let expected = format!("{} ({expected}", env!("CARGO_PKG_VERSION"));
    assert!(confidant_node::BUILD.starts_with(&expected), "{line}");
}
