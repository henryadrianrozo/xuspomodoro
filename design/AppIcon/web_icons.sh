#!/usr/bin/env bash
# Renders the site icons from make_icon.swift (the XUsAll ring family, design "pomodoro").
#   design/AppIcon/web_icons.sh
set -euo pipefail
cd "$(dirname "$0")"
swift make_icon.swift ../../app/icon.png light pomodoro 512        # favicon + manifest icon
swift make_icon.swift ../../app/apple-icon.png light pomodoro 180  # iOS home-screen icon
echo done
