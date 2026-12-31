# Six & Sold — IPL Auction Cricket (multiplayer starter)

A lightweight browser game starter built from the uploaded project brief. It includes a private-room lobby, a human-vs-human auction, a 2-over batting challenge against computer-controlled deliveries, and a shared room leaderboard.

## What's included

- Ten IPL franchise choices (team names, abbreviations and colour themes).
- Batter-only auction pool: batters, wicketkeeper-batters and batting all-rounders. No specialist bowlers are auctioned.
- Private six-character room codes.
- Supabase Realtime Presence for room participants and Broadcast for auction state/bids/results.
- ₹60 Cr purse and five-player squad limit per participant.
- A short Canvas batting game: 12 balls, three wickets, timing-based shots, fours and sixes.
- Each participant plays their own innings against the game's bowling logic. Highest score in the room wins.

## Important: multiplayer setup required

The code cannot connect to a real room until you add your own Supabase project credentials.

1. Create a free project at https://supabase.com/.
2. Open **Project Settings → API** and copy the Project URL and `anon` / publishable key.
3. Edit `js/config.js`:

```js
window.SUPABASE_URL = "https://YOUR_PROJECT.supabase.co";
window.SUPABASE_ANON_KEY = "YOUR_PUBLIC_ANON_KEY";
```

4. In Supabase, make sure Realtime is enabled for your project.
5. Upload the entire folder to your GitHub repository, keeping the folder structure unchanged.
6. Deploy the repository with Netlify. Open the deployed URL in two or more browsers/devices, use different display names and franchises, and create/join the same room code.

No database table or service-role key is required for this prototype because it uses Realtime Presence and Broadcast only.

## How to play

1. Enter a display name and choose an IPL franchise.
2. One participant creates a room; friends join with the six-character code.
3. The room creator starts the auction after at least two participants join and select different franchises.
4. Participants bid on each batter. The host browser runs the auction clock and broadcasts the authoritative auction state.
5. When the auction ends, each participant presses **Play my 2-over match**.
6. Tap/click **SWING** (or press Space) as the ball reaches the batter. The innings ends after 12 balls or three wickets.
7. Scores are sent to the room leaderboard. Highest score wins.

## Current limitations — read before publishing

- This is a playable prototype, not a production-secure multiplayer service. The host browser is authoritative for auction state and must stay open. A malicious client could spoof a broadcast message; public competitive release needs server-side bid validation, authenticated players, persistent room state and anti-cheat controls (for example Supabase Edge Functions + database transactions).
- Room codes are channel names, not password-protected invitations. Do not use this for private/sensitive information.
- Player portraits are currently initials-based placeholders. Replace them with properly licensed portrait image URLs or locally hosted images in `js/data.js` before public release.
- Franchise names and colours are represented for a fan-made prototype; official IPL/team logos are not included. Use licensed logo assets if you have permission.
- Player pool and ratings are sample game data and are not official auction prices, ratings or current squad claims.
- The batting challenge is intentionally simple and Doodle-inspired, not a full cricket simulator.

## Project structure

```text
six-and-sold-v2/
├── index.html
├── styles.css
├── README.md
└── js/
    ├── config.js       # Supabase project URL and public anon key
    ├── data.js         # IPL team display data and batter-only auction pool
    ├── multiplayer.js  # Room lobby, presence, auction and leaderboard sync
    └── game.js         # Two-over Canvas batting challenge
```

## Local preview

You can open `index.html` directly for the static layout, but multiplayer needs the Supabase config and a web server/deployed site. Netlify is suitable for hosting these static files.
