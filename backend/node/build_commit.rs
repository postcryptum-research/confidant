// Which commit a build is of. Shared by `build.rs` and `tests/version.rs` (both `include!` this file).

/// Runs git in `dir`; `None` when there is no git, no checkout, or git refuses.
fn git(dir: &std::path::Path, args: &[&str]) -> Option<String> {
    let out = std::process::Command::new("git")
        .arg("-C")
        .arg(dir)
        .args(args)
        .output()
        .ok()?;
    out.status
        .success()
        .then(|| String::from_utf8_lossy(&out.stdout).trim().to_owned())
}

/// `commit <40 hex>` for the crate in `dir`: the checkout it sits in, when the crate is at `place` there
/// (a copy unpacked inside another repository is not that repository's commit), marked when a tracked
/// file among `sources` is changed; else `said`, for a tree with no usable git, such as a file-synced
/// host; else "commit not recorded".
fn built_from(dir: &std::path::Path, place: &str, sources: &[&str], said: Option<&str>) -> String {
    let checkout = || {
        if git(dir, &["rev-parse", "--show-prefix"])? != place {
            return None;
        }
        let commit = git(dir, &["rev-parse", "HEAD"])?;
        let mut status = vec!["status", "--porcelain", "--untracked-files=no", "--"];
        status.extend(sources);
        Some(match git(dir, &status)?.as_str() {
            "" => format!("commit {commit}"),
            _ => format!("commit {commit}, with uncommitted changes"),
        })
    };
    checkout().unwrap_or_else(|| match said {
        Some(c) => {
            assert!(
                c.len() == 40 && c.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f')),
                "CONFIDANT_COMMIT must be a full commit id (40 hex characters), got {c:?}"
            );
            format!("commit {c}")
        }
        None => "commit not recorded".to_owned(),
    })
}
