"""Rebuild public asset / lockfile license metadata inventories without installing packages.

Run from the repository root: python docs/operations/refresh_resource_inventory.py
Only tracked media files are enumerated; node_modules and build outputs are not scanned.
Metadata is evidence of a declared license, not a legal clearance or bundle analysis.
"""
from collections import Counter
import hashlib
import json
from pathlib import Path
import subprocess


ROOT = Path(__file__).resolve().parents[2]
DEST = ROOT / "docs" / "operations"
MEDIA = {".svg", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".mp4", ".woff2", ".ico"}
FONT_SHA256 = "9599f12fd42fc0bce1cd50b47a0c022e108d7aa64dd0d1bb0ed44f3282d900b4"


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT).decode("utf-8").strip()


def asset_context(name):
    if name.startswith("public/fonts/"):
        return {
            "role": "self-hosted font",
            "rights_status": "license_file_present; derivation_and_redistribution_conditions_require_review",
            "evidence": ["public/fonts/README.md", "public/fonts/Pretendard-1.3.9-LICENSE.txt", "public/fonts/subset.json"],
            "next_action": "Retain OFL copyright/license and check Reserved Font Name conditions when modifying or redistributing fonts.",
        }
    if "toss-partner-" in name:
        return {
            "role": "partnership brand artwork",
            "rights_status": "owner_confirmation_required",
            "evidence": ["lib/toss-banner.mjs"],
            "next_action": "Record original artwork source and written partnership/trademark display permission; software MIT licenses do not authorize brand use.",
        }
    if "hyunlab-mark" in name:
        return {
            "role": "partnership brand artwork",
            "rights_status": "owner_confirmation_required",
            "evidence": ["index.html", "components/ReumSalesLanding.tsx"],
            "next_action": "Retain artwork source and permission for the published partnership mark; a public link is not rights evidence.",
        }
    if "/images/admin-preview-" in name or "cms-promo" in name:
        return {
            "role": "CMS demonstration media",
            "rights_status": "owner_confirmation_required",
            "evidence": ["index.html", "components/LandingPage.js", "components/SeoServicePage.tsx"],
            "next_action": "Identify creator/source, video audio and stock licenses, and whether any visible data or screens require consent; do not label a demo as customer evidence.",
        }
    if name == "public/assets/home-enterprise-orbit.svg":
        return {
            "role": "legacy code-native hero artwork",
            "rights_status": "owner_confirmation_required",
            "evidence": [name],
            "next_action": "Record design authorship/source. Presence in public/ does not prove this legacy artwork is referenced by the current home or rights-cleared.",
        }
    if name == "public/soho/naver-place.png":
        return {
            "role": "SOHO Naver Place image",
            "rights_status": "owner_confirmation_required",
            "evidence": [name],
            "next_action": "Confirm image creator/source and any platform screenshot, brand or personal-data display permission before expanding reuse.",
        }
    return {
        "role": "site brand, icon or social-share artwork",
        "rights_status": "owner_confirmation_required",
        "evidence": [name],
        "next_action": "Retain editable original, creator/commission/license evidence and any trademark permission; do not infer ownership from the file being tracked.",
    }


def write_json(name, content):
    (DEST / name).write_text(json.dumps(content, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


tracked = subprocess.check_output(["git", "ls-files", "-z"], cwd=ROOT).decode("utf-8").split("\0")
assets = []
for name in sorted(n for n in tracked if n and Path(n).suffix.lower() in MEDIA):
    path = ROOT / name
    if not path.is_file():
        raise SystemExit(f"Tracked media missing: {name}")
    assets.append({"path": name, "bytes": path.stat().st_size, "sha256": digest(path), **asset_context(name)})
font = next((a for a in assets if a["path"] == "public/fonts/PretendardVariable-1.3.9.woff2"), None)
if not font or font["sha256"] != FONT_SHA256:
    raise SystemExit("Original Pretendard hash differs from public/fonts/README.md; review provenance before refreshing.")

manifest_bytes = (ROOT / "package.json").read_bytes()
lock_bytes = (ROOT / "package-lock.json").read_bytes()
manifest = json.loads(manifest_bytes.decode("utf-8-sig"))
lock = json.loads(lock_bytes.decode("utf-8-sig"))
packages = lock.get("packages")
if not isinstance(packages, dict):
    raise SystemExit("Expected package-lock v2/v3 packages metadata; do not silently report an empty inventory.")
rows = []
for install_path, item in sorted(packages.items()):
    if not install_path:
        continue
    package_name = item.get("name") or install_path.rsplit("node_modules/", 1)[-1]
    direct_scope = None
    if install_path == "node_modules/" + package_name:
        direct_scope = next((scope for scope in ("dependencies", "devDependencies", "optionalDependencies")
                             if package_name in manifest.get(scope, {})), None)
    declared_license = item.get("license")
    rows.append({
        "install_path": install_path,
        "name": package_name,
        "version": item.get("version"),
        "declared_license": declared_license,
        "license_evidence_status": "lockfile_metadata_only" if declared_license else "missing_lockfile_license_metadata",
        "direct_scope": direct_scope,
        "declared_range": manifest.get(direct_scope, {}).get(package_name) if direct_scope else None,
        "dev": bool(item.get("dev", False)),
        "optional": bool(item.get("optional", False)),
    })
license_counts = Counter(json.dumps(row["declared_license"], sort_keys=True) if isinstance(row["declared_license"], (dict, list))
                         else (row["declared_license"] or "UNKNOWN") for row in rows)
basis = {"git_head": git("rev-parse", "HEAD"), "package_json_sha256": hashlib.sha256(manifest_bytes).hexdigest(),
         "package_lock_sha256": hashlib.sha256(lock_bytes).hexdigest()}
DEST.mkdir(parents=True, exist_ok=True)
write_json("resource-inventory.json", {
    "schema_version": 1,
    "basis": basis,
    "scope": "All tracked files with a listed media extension; source candidates, not proof of deployment/reference or rights clearance. CSS, inline SVG and scripts are described in docs/LICENSES.md.",
    "extensions": sorted(MEDIA),
    "asset_count": len(assets),
    "original_pretendard_hash_matches_documented_source": True,
    "rights_status_counts": dict(sorted(Counter(a["rights_status"] for a in assets).items())),
    "assets": assets,
})
write_json("dependency-license-inventory.json", {
    "schema_version": 1,
    "basis": basis,
    "scope": "Installed-path entries declared in package-lock.json, including build/dev/optional dependencies. Not all entries ship to the browser. No installed code, final bundle, vendor notices, vulnerability state or legal compatibility audit is certified.",
    "lockfile_version": lock.get("lockfileVersion"),
    "package_entry_count": len(rows),
    "declared_license_counts": dict(sorted(license_counts.items())),
    "missing_license_metadata_count": sum(not r["declared_license"] for r in rows),
    "direct_packages": [r for r in rows if r["direct_scope"]],
    "packages": rows,
})
print(json.dumps({"assets": len(assets), "package_entries": len(rows),
                  "missing_license_metadata": sum(not r["declared_license"] for r in rows),
                  "original_font_hash_matches": True}, ensure_ascii=False))
