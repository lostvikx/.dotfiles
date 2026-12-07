import re
import subprocess

_POLYBAR_TAG = re.compile(r"%\{[^}]*\}")


def parse_weather_output(output: str) -> str:
    lines = [line for line in output.splitlines() if line.strip()]
    if not lines:
        return "N/A"

    text = _POLYBAR_TAG.sub("", lines[-1]).strip()
    return text or "N/A"


def get_wifi_icon() -> str:
    try:
        output = subprocess.check_output(
            ["iw", "dev", "wlan0", "link"],
            text=True,
            stderr=subprocess.DEVNULL,
        )

        if "signal" not in output:
            return "󰤯"

        signal = int(output.split("signal:")[1].split("dBm")[0].strip())

        # Convert dBm to %
        percent = max(0, min(100, 2 * (signal + 100)))

        if percent > 80:
            icon = "󰤨"
        elif percent > 60:
            icon = "󰤥"
        elif percent > 40:
            icon = "󰤢"
        elif percent > 20:
            icon = "󰤟"
        else:
            icon = "󰤯"

        return icon

    except (OSError, subprocess.SubprocessError, ValueError):
        return "󰤭"


def get_battery() -> str:
    try:
        base = "/sys/class/power_supply/BAT0/"

        with open(base + "capacity") as f:
            percent = int(f.read().strip())

        if percent > 98:
            percent = 100

        with open(base + "status") as f:
            status = f.read().strip().lower()

        charging = status == "charging"

        if charging:
            icon = "󰂄"
        elif percent > 80:
            icon = "󰁹"
        elif percent > 60:
            icon = "󰂂"
        elif percent > 40:
            icon = "󰂀"
        elif percent > 20:
            icon = "󰁾"
        else:
            icon = "󰁺"

        return f"{icon} {percent}%"

    except (OSError, ValueError):
        return "󰂃"


def trim_window_name(text: str) -> str:
    for unwanted in [" — Mozilla Firefox", " — Chromium"]:
        text = text.replace(unwanted, "")

    if len(text) > 50:
        return text[:47] + "..."

    return text
