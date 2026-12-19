#!/usr/bin/env bash
# Guest walk on the CI emulator (android-screens.yml): the launcher's app list (icon), the first screen, Home, Study and
# the old Subscription link. Pictures and each screen's text go to screens/; the text check prints any Premium words.
set -u
mkdir -p screens
PKG=com.jworks.kanjijourney
APK=$(ls android-app/build/outputs/apk/debug/*.apk | head -1)
adb install -r -g "$APK"

shot() { adb exec-out screencap -p > "screens/$1.png"; echo "picture $1"; }
text_of() { adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1; adb pull /sdcard/ui.xml "screens/$1.xml" >/dev/null 2>&1; }
tap_text() {  # tap the middle of the first node whose text or description matches the regex $1
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1
  adb pull /sdcard/ui.xml ui.xml >/dev/null 2>&1
  python3 - "$1" <<'EOF'
import re, subprocess, sys
pat = re.compile(sys.argv[1])
xml = open("ui.xml", encoding="utf-8").read()
for m in re.finditer(r"<node [^>]*>", xml):
    n = m.group(0)
    t = re.search(r' text="([^"]*)"', n)
    d = re.search(r' content-desc="([^"]*)"', n)
    label = ((t.group(1) if t else "") + " " + (d.group(1) if d else "")).strip()
    b = re.search(r'bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', n)
    if label and b and pat.search(label):
        x = (int(b.group(1)) + int(b.group(3))) // 2
        y = (int(b.group(2)) + int(b.group(4))) // 2
        subprocess.run(["adb", "shell", "input", "tap", str(x), str(y)])
        print("tapped:", label, x, y)
        sys.exit(0)
print("not found:", sys.argv[1])
sys.exit(1)
EOF
}

# 0. The launcher's app list, where the icon shows.
adb shell input keyevent KEYCODE_HOME; sleep 3
adb shell input swipe 540 2000 540 500 300; sleep 4
shot 0-launcher-apps

# 1. First screen after a fresh install.
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null; sleep 20
shot 1-first-screen; text_of 1-first-screen

# 2. Home as a guest: "Try as Guest" sits below the sign-in card, so scroll until it shows.
for i in 1 2 3 4; do
  tap_text "Try as Guest" && break
  adb shell input swipe 540 1900 540 700 400; sleep 2
done
sleep 12
shot 2-home; text_of 2-home

# 3. Study.
tap_text "^Study$" || true; sleep 6
shot 3-study; text_of 3-study

# 4. The old Subscription link (kanjijourney://subscription).
adb shell am start -a android.intent.action.VIEW -d "kanjijourney://subscription" "$PKG" >/dev/null; sleep 6
shot 4-subscription-link; text_of 4-subscription-link

echo "--- Premium words on screen (none expected):"
grep -o -i -E 'text="[^"]*(premium|upgrade|4\.99|subscription)[^"]*"' screens/*.xml || echo "none"
adb shell dumpsys package "$PKG" | grep -m1 versionName
