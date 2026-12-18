from pathlib import Path
import subprocess

root = Path(__file__).parent
repo = root / "HRWala-GitHub-Hostinger-Source"

def git(*args: str) -> bytes:
    return subprocess.run(["git", *args], cwd=repo, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, check=True).stdout

tracked = git("diff", "--binary", "--no-ext-diff")
new_files = [name.decode("utf-8") for name in git("ls-files", "--others", "--exclude-standard", "-z").split(b"\0") if name]
new_diffs = b"".join(subprocess.run(["git", "diff", "--no-index", "--binary", "--", "NUL", name], cwd=repo, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL).stdout for name in new_files)
patch = root / "seo-audit.patch"
patch.write_bytes(tracked + new_diffs)
manifest = root / "seo-audit-files.txt"
manifest.write_bytes(git("status", "--short", "-uall"))
print(f"patch_bytes={patch.stat().st_size} new_files={len(new_files)} manifest_lines={len(manifest.read_bytes().splitlines())}")
