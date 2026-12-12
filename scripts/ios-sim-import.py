"""Prepare the unsigned simulator check; learner content stays in run inputs."""
import json
import os
from pathlib import Path
import plistlib
import shutil
import subprocess
import sys
from urllib.parse import quote


def run(*args):
    return subprocess.run(args, check=True, text=True, capture_output=True).stdout


def export(name, value):
    with open(os.environ["GITHUB_ENV"], "a") as stream:
        stream.write(f"{name}={value}\n")


def stage():
    arch = run("uname", "-m").strip()
    destination = Path("ios-app/Frameworks")
    destination.mkdir(exist_ok=True)
    for module, name in [("shared-core", "SharedCore"), ("shared-japanese", "SharedJapanese")]:
        source = Path(module) / "build/XCFrameworks/release" / f"{name}.xcframework"
        with (source / "Info.plist").open("rb") as stream:
            libraries = plistlib.load(stream)["AvailableLibraries"]
        if not any(lib.get("SupportedPlatform") == "ios"
                   and lib.get("SupportedPlatformVariant") == "simulator"
                   and arch in lib.get("SupportedArchitectures", []) for lib in libraries):
            raise RuntimeError(f"BLOCKER: {name} has no iOS simulator slice for {arch}")
        shutil.copytree(source, destination / source.name)
        print(f"Verified {name} simulator slice: {arch}")
    shutil.copyfile("android-app/src/main/assets/kanjijourney.db", "ios-app/kanjijourney.db")
    Path("ios-app/KanjiJourney.xcconfig").write_text(
        "SUPABASE_URL =\nSUPABASE_ANON_KEY =\nGEMINI_API_KEY =\nDEVELOPMENT_TEAM =\n"
    )


def boot():
    devices = json.loads(run("xcrun", "simctl", "list", "devices", "available", "--json"))["devices"]
    candidates = [(runtime, d) for runtime, group in devices.items() if ".iOS-" in runtime
                  for d in group if d.get("isAvailable") and d["name"].startswith("iPad")]
    if not candidates:
        raise RuntimeError("BLOCKER: no available iPad simulator")
    _, device = sorted(candidates, key=lambda item: (item[0], item[1]["name"]), reverse=True)[0]
    udid = device["udid"]
    if device["state"] != "Booted":
        run("xcrun", "simctl", "boot", udid)
    run("xcrun", "simctl", "bootstatus", udid, "-b")
    export("SIMULATOR_UDID", udid)
    print(f"Booted {device['name']}")


def import_kanji():
    literals = [item.strip() for item in os.environ["IMPORT_KANJI"].split(",") if item.strip()]
    if not literals or any(len(item) != 1 for item in literals) or len(literals) != len(set(literals)):
        raise RuntimeError("BLOCKER: dispatch input must contain unique single-character kanji")
    kanji = ",".join(literals)
    # Same form as the links students get (commas left plain): 187 kanji = 1,916 characters.
    # urlencode() made it 2,288, and that link reached the app with no readable kanji (run 49034966967).
    url = "kanjijourney://import?kanji=" + quote(kanji, safe=",") + "&source=tutoringjay"
    print(f"::add-mask::{kanji}")
    print(f"::add-mask::{url}")
    products = Path(os.environ["RUNNER_TEMP"]) / "derived/Build/Products"
    manifests = list(products.glob("*.xctestrun"))
    if len(manifests) != 1:
        raise RuntimeError("BLOCKER: expected one xctestrun manifest")
    manifest = manifests[0]
    with manifest.open("rb") as stream:
        data = plistlib.load(stream)
    targets = data.get("TestConfigurations", [])
    targets = [target for config in targets for target in config.get("TestTargets", [])] if targets else list(data.values())
    matched = 0
    for target in targets:
        if isinstance(target, dict) and "KanjiJourneyUITests" in str(target.get("TestBundlePath", "")):
            target.setdefault("EnvironmentVariables", {})["IMPORT_KANJI"] = kanji
            matched += 1
    if matched != 1:
        raise RuntimeError("BLOCKER: expected one UI test target in xctestrun manifest")
    with manifest.open("wb") as stream:
        plistlib.dump(data, stream)
    export("XCTESTRUN_PATH", str(manifest))
    udid = os.environ["SIMULATOR_UDID"]
    run("xcrun", "simctl", "install", udid, str(products / "Debug-iphonesimulator/KanjiJourney.app"))
    run("xcrun", "simctl", "launch", udid, os.environ["BUNDLE_ID"])
    run("xcrun", "simctl", "openurl", udid, url)
    print(f"Opened import link for {len(literals)} distinct kanji; no account used")


if __name__ == "__main__":
    try:
        {"stage": stage, "boot": boot, "import": import_kanji}[sys.argv[1]]()
    except subprocess.CalledProcessError as error:
        # Do not print argv: it may contain the dispatch URL.
        print(f"BLOCKER: simulator preparation command exited {error.returncode}", file=sys.stderr)
        print(error.stderr or "No stderr returned", file=sys.stderr)
        sys.exit(error.returncode)
