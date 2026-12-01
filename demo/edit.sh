#!/usr/bin/env bash
# ──────────────────────────────────────────────────────────────────────────────
# demo/edit.sh  — Assembles all clips into the final TravelEasyHai demo video.
# Run from the repo root:  bash demo/edit.sh
#
# Requires: ffmpeg (with libx264), and a system Poppins or Arial Bold font.
# On Windows: run in Git Bash or WSL.
#
# Scene order
#   01 provider_login    Provider: Sign in with password
#   02 create_ride       Post a ride — route · seats · vehicle
#   03 accept_booking    Provider: Accept booking request
#   04 start_ride        Provider: Start the ride (Navigator)
#   05 rider_signin      Rider: Sign in and explore
#   06 explore_and_book  Search · browse · select seat · confirm
#   07 track_ride        Rider: Live ride tracking map
#   08 my_bookings       Rider: All bookings in one place
#   09 admin_expense     Admin: Revenue & expense report
# ──────────────────────────────────────────────────────────────────────────────
set -euo pipefail

DEMO="$(cd "$(dirname "$0")" && pwd)"
CLIPS="$DEMO/clips"
OUT="$DEMO/output"
mkdir -p "$OUT"

echo "╔══════════════════════════════════════════════╗"
echo "║   TravelEasyHai — Video Assembly             ║"
echo "╚══════════════════════════════════════════════╝"

# ── Font detection ────────────────────────────────────────────────────────────
escape_font() { echo "$1" | sed 's|^\([A-Za-z]\):/|\1\\:/|'; }

if   [ -f "C:/Windows/Fonts/Poppins-Bold.ttf" ]; then
  FONT=$(escape_font "C:/Windows/Fonts/Poppins-Bold.ttf")
elif fc-list 2>/dev/null | grep -qi "Poppins.*Bold"; then
  FONT=$(fc-list | grep -i "Poppins" | grep -i "Bold" | head -1 | cut -d: -f1 | tr -d ' ' | xargs escape_font)
elif [ -f "/System/Library/Fonts/Supplemental/Arial Bold.ttf" ]; then
  FONT="/System/Library/Fonts/Supplemental/Arial Bold.ttf"
elif [ -f "C:/Windows/Fonts/arialbd.ttf" ]; then
  FONT=$(escape_font "C:/Windows/Fonts/arialbd.ttf")
else
  FONT="Arial"
fi

echo "🔤  Font: $FONT"
echo ""

# ── Helpers ───────────────────────────────────────────────────────────────────

esc_text() { printf '%s' "$1" | sed "s/\\\\/\\\\\\\\/g; s/:/\\\\:/g; s/,/\\\\,/g; s/'/\\\\'/g"; }

# to_mp4 src.webm dst.mp4 speed
to_mp4() {
  local src="$1" dst="$2" speed="${3:-1.0}"
  local pts
  pts=$(awk "BEGIN { printf \"%.6f\", 1/$speed }")
  local vf="scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:color=black,setsar=1,fps=30"
  if [ "$speed" != "1.0" ] && [ "$speed" != "1" ]; then
    vf="setpts=${pts}*PTS,$vf"
  fi
  ffmpeg -y -i "$src" -vf "$vf" -c:v libx264 -preset fast -crf 20 -an "$dst" \
    2>/dev/null && echo "  ✅  $(basename "$dst")"
}

# caption src.mp4 dst.mp4 "Left label" "Right tag"
# Purple banner at top: left = scene label, right = flow tag (Provider/Rider/Admin)
caption() {
  local src="$1" dst="$2" label="$3" tag="${4:-}"
  local safe_label safe_tag
  safe_label=$(esc_text "$label")
  safe_tag=$(esc_text "$tag")

  local vf="drawbox=x=0:y=0:w=iw:h=68:color=0x7C3AED@0.90:t=fill"
  vf="$vf,drawtext=fontfile='${FONT}':text='${safe_label}':fontsize=30:fontcolor=white:x=24:y=19:shadowcolor=0x00000066:shadowx=1:shadowy=1"
  if [ -n "$tag" ]; then
    # Right-aligned tag in amber
    vf="$vf,drawtext=fontfile='${FONT}':text='${safe_tag}':fontsize=22:fontcolor=0xFDBA2C:x=w-tw-24:y=23"
  fi

  ffmpeg -y -i "$src" -vf "$vf" \
    -c:v libx264 -preset fast -crf 20 -an "$dst" \
    2>/dev/null && echo "  ✅  $(basename "$dst") [captioned]"
}

# solid_title color duration dst.mp4 "Line1" "Line2"
solid_title() {
  local color="$1" dur="$2" dst="$3" l1="$4" l2="${5:-}"
  local vf="drawtext=fontfile='${FONT}':text='${l1//\'/\\\'}':fontsize=90:fontcolor=0xFDBA2C:\
x=(w-text_w)/2:y=(h-text_h)/2-38:shadowcolor=0x00000066:shadowx=3:shadowy=3"
  if [ -n "$l2" ]; then
    vf="$vf,drawtext=fontfile='${FONT}':text='${l2//\'/\\\'}':fontsize=40:\
fontcolor=0xC4B5FD:x=(w-text_w)/2:y=(h-text_h)/2+52"
  fi
  ffmpeg -y \
    -f lavfi -i "color=0x180A38:size=1920x1080:rate=30:duration=${dur}" \
    -vf "$vf" -c:v libx264 -preset fast -crf 20 "$dst" \
    2>/dev/null && echo "  ✅  $(basename "$dst")"
}

# section_card duration dst.mp4 "SECTION TITLE"  — amber title on dark bg
section_card() {
  local dur="$1" dst="$2" title="$3"
  local safe_title
  safe_title=$(esc_text "$title")
  ffmpeg -y \
    -f lavfi -i "color=0x180A38:size=1920x1080:rate=30:duration=${dur}" \
    -vf "drawtext=fontfile='${FONT}':text='${safe_title}':fontsize=70:fontcolor=0xFDBA2C:x=(w-text_w)/2:y=(h-text_h)/2:shadowcolor=0x00000066:shadowx=3:shadowy=3" \
    -c:v libx264 -preset fast -crf 20 "$dst" \
    2>/dev/null && echo "  ✅  $(basename "$dst") [section card]"
}

# ── Step 1: Convert + speed-up clips ─────────────────────────────────────────
echo "[ 1/4 ]  Converting clips…"
to_mp4 "$CLIPS/01_provider_login.webm"    "$OUT/r01.mp4" 1.6
to_mp4 "$CLIPS/02_create_ride.webm"       "$OUT/r02.mp4" 1.4
to_mp4 "$CLIPS/03_accept_booking.webm"    "$OUT/r03.mp4" 1.1
to_mp4 "$CLIPS/04_start_ride.webm"        "$OUT/r04.mp4" 1.0
to_mp4 "$CLIPS/05_rider_signin.webm"      "$OUT/r05.mp4" 1.6
to_mp4 "$CLIPS/06_explore_and_book.webm"  "$OUT/r06.mp4" 1.1
to_mp4 "$CLIPS/07_track_ride.webm"        "$OUT/r07.mp4" 1.0
to_mp4 "$CLIPS/08_my_bookings.webm"       "$OUT/r08.mp4" 1.0
to_mp4 "$CLIPS/09_admin_expense.webm"     "$OUT/r09.mp4" 1.1

# ── Step 2: Intro + Section cards + Outro ─────────────────────────────────────
echo ""
echo "[ 2/4 ]  Creating intro / section cards / outro…"
solid_title  "0x180A38" 2.5 "$OUT/intro.mp4"           "TravelEasyHai"      "Bharat ka Carpool App"
section_card                1.5 "$OUT/sec_provider.mp4" "Provider"
section_card                1.5 "$OUT/sec_rider.mp4"    "Rider"
section_card                1.5 "$OUT/sec_admin.mp4"    "Admin"
solid_title  "0x180A38" 2.5 "$OUT/outro.mp4"           "traveleasyhai.vercel.app" "Start sharing rides today →"

# ── Step 3: Add captions ──────────────────────────────────────────────────────
echo ""
echo "[ 3/4 ]  Adding captions…"
caption "$OUT/r01.mp4" "$OUT/c01.mp4" "Sign in to your account"      "Provider"
caption "$OUT/r02.mp4" "$OUT/c02.mp4" "Post a ride in seconds"        "Provider"
caption "$OUT/r03.mp4" "$OUT/c03.mp4" "Accept booking request"        "Provider"
caption "$OUT/r04.mp4" "$OUT/c04.mp4" "Start the ride — go live"      "Provider"
caption "$OUT/r05.mp4" "$OUT/c05.mp4" "Sign in and explore"           "Rider"
caption "$OUT/r06.mp4" "$OUT/c06.mp4" "Search · book · confirm"       "Rider"
caption "$OUT/r07.mp4" "$OUT/c07.mp4" "Track your ride live"          "Rider"
caption "$OUT/r08.mp4" "$OUT/c08.mp4" "All your bookings in one place" "Rider"
caption "$OUT/r09.mp4" "$OUT/c09.mp4" "Revenue & expense overview"    "Admin"

# ── Step 4: Concatenate ───────────────────────────────────────────────────────
echo ""
echo "[ 4/4 ]  Assembling final video…"

cat > "$OUT/concat.txt" << 'CONCAT'
file 'intro.mp4'
file 'sec_provider.mp4'
file 'c01.mp4'
file 'c02.mp4'
file 'c03.mp4'
file 'c04.mp4'
file 'sec_rider.mp4'
file 'c05.mp4'
file 'c06.mp4'
file 'c07.mp4'
file 'c08.mp4'
file 'sec_admin.mp4'
file 'c09.mp4'
file 'outro.mp4'
CONCAT

# 16:9  1080p
ffmpeg -y -f concat -safe 0 -i "$OUT/concat.txt" \
  -c:v libx264 -preset medium -crf 17 -an \
  "$OUT/demo_full_1080p.mp4" 2>/dev/null
echo "  ✅  demo_full_1080p.mp4"

# 9:16  vertical — crop middle 60% width, letterbox to 1080×1920
ffmpeg -y -f concat -safe 0 -i "$OUT/concat.txt" \
  -vf "crop=1152:1080:384:0,\
scale=1080:1920:force_original_aspect_ratio=decrease,\
pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0x180A38,setsar=1" \
  -c:v libx264 -preset medium -crf 17 -an \
  "$OUT/demo_vertical_1080x1920.mp4" 2>/dev/null
echo "  ✅  demo_vertical_1080x1920.mp4"

echo ""
echo "╔══════════════════════════════════════════════╗"
echo "║   🎉  Done!                                  ║"
echo "╠══════════════════════════════════════════════╣"
echo "║   demo_full_1080p.mp4       (16:9 — YouTube) ║"
echo "║   demo_vertical_1080x1920   (9:16 — Reels)   ║"
echo "╠══════════════════════════════════════════════╣"
echo "║   Add background music later:                ║"
echo "║   ffmpeg -i demo_full_1080p.mp4 \\            ║"
echo "║     -i music.mp3 -shortest \\                 ║"
echo "║     -c:v copy -c:a aac output.mp4            ║"
echo "╚══════════════════════════════════════════════╝"
echo ""
echo "Output folder: $OUT"
