# TravelEasyHai — Demo Video Script

Records a polished ~60s product demo showing all three user flows, then assembles it with ffmpeg.

## Flows covered

| Flow | Steps |
|------|-------|
| **Provider** | Login → Create ride → Accept booking → Start ride |
| **Rider** | Sign in → Explore & book → Track ride → My bookings |
| **Admin** | Log in → Revenue & expense report |

## Output files

| File | Description |
|------|-------------|
| `demo/clips/*.webm` | 9 raw scene clips |
| `demo/output/demo_full_1080p.mp4` | Final 16:9 video (YouTube/website) |
| `demo/output/demo_vertical_1080x1920.mp4` | Final 9:16 vertical (LinkedIn/Reels) |
| `demo/output/c01…c09.mp4` | Individual captioned clips |

## Setup

```bash
cd demo
npm install
npx playwright install chromium

# Copy and fill in credentials
cp .env.example .env.demo
# Edit .env.demo — add DRIVER_PASSWORD, PASSENGER_PASSWORD, and optionally ADMIN_EMAIL/PASSWORD
```

## Step 1: Record

```bash
npm run record
# or: node demo/scripts/record.js
```

The browser opens (not headless) and records these scenes:

| Clip | Scene | Caption |
|------|-------|---------|
| 01 | Provider login (password mode) | Sign in to your account |
| 02 | Dashboard → Post New Ride form → Publish | Post a ride in seconds |
| 03 | Provider booking requests → Accept | Accept booking request |
| 04 | My Rides → Active trip → Start Ride | Start the ride — go live |
| 05 | Rider login (password mode) | Sign in and explore |
| 06 | Search → Available rides → Seat picker → Confirm Booking | Search · book · confirm |
| 07 | Live tracking map (Pusher location) | Track your ride live |
| 08 | My Bookings — Upcoming tab | All your bookings in one place |
| 09 | Admin login → Reports — revenue chart | Revenue & expense overview |

## Step 2: Assemble

Requires **ffmpeg** installed on your system.

```bash
# macOS/Linux/Git Bash on Windows:
bash demo/edit.sh
```

> **Windows (PowerShell):** Install ffmpeg via `winget install Gyan.FFmpeg`, then run the script in Git Bash.

The script:
- Converts webm → mp4, speeds up slow sections (1.0–1.6×)
- Generates a 2.5s purple intro and outro
- Inserts 1.5s section title cards (Provider / Rider / Admin)
- Adds a purple caption bar with the flow tag in amber on every clip
- Concatenates everything into 16:9 and 9:16 versions

## Add background music

```bash
ffmpeg -i demo/output/demo_full_1080p.mp4 \
  -i your_music.mp3 \
  -shortest -c:v copy -c:a aac \
  demo/output/demo_with_music.mp4
```

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Google Places dropdown doesn't appear | Script falls back to manual km entry. Route still posts. |
| Seat click fails | Try re-running scene 06. Check `clips/06_explore_and_book.webm`. |
| "Start Ride" button not visible | Trip may not be Active yet. Accept a booking first so the trip has a booked seat. |
| Track ride shows blank map | Pusher key may not be set in the app env. The page still records correctly. |
| Font not found in ffmpeg | Edit `edit.sh` and set `FONT=` to an absolute path of a bold .ttf file. |
| Admin login fails | Leave `ADMIN_EMAIL`/`ADMIN_PASSWORD` blank — scene 09 navigates to `/admin/reports` directly. |
