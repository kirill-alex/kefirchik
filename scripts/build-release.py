import argparse
import json
import re
import subprocess
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[1]


def build(tag):
    match = re.fullmatch(r"v((?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2})", tag)
    if not match:
        raise ValueError("Use a version tag in the form v1.2.3.")
    version = match[1]
    parts = tuple(map(int, version.split(".")))
    if not any(parts) or any(part > 65535 for part in parts):
        raise ValueError("The tag is outside the browser extension version range.")

    tracked = subprocess.check_output(
        [
            "git", "ls-files", "-z", "--",
            "*.js", "*.css", "*.html", "manifest.json", "README*.md", "icons/*.png",
        ],
        cwd=ROOT,
    )
    files = sorted(path for path in tracked.decode("utf-8").split("\0") if path)
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    manifest["version"] = version
    output = ROOT / "dist"
    output.mkdir(exist_ok=True)

    for browser in ("Firefox", "Chrome"):
        browser_manifest = manifest.copy()
        if browser == "Chrome":
            del browser_manifest["browser_specific_settings"]
            browser_manifest["background"] = {"service_worker": "worker.js"}
        package = output / f"Kefirchik-{browser}-{version}.zip"
        with ZipFile(package, "w", compression=ZIP_DEFLATED) as archive:
            for path in files:
                if path == "manifest.json":
                    archive.writestr(
                        path, json.dumps(browser_manifest, ensure_ascii=False, indent=2) + "\n"
                    )
                else:
                    archive.write(ROOT / path, path)
        print(package.relative_to(ROOT))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Build Firefox and Chrome release ZIPs.")
    parser.add_argument("tag")
    args = parser.parse_args()
    try:
        build(args.tag)
    except ValueError as error:
        parser.error(str(error))
