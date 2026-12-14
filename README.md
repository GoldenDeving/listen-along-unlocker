# Listen Along Unlocker

Chrome extension that stops Discord (web) from showing **"Sorry pal, looks like you aren't a Spotify Premium member!"** when you click **Listen Along**, for accounts where Discord gets the Premium status wrong.

## How it works
- `listen-along.js` — finds Discord's `SpotifyStore` and forces `getActiveSocketAndDevice().socket.isPremium = true` (port of the BetterDiscord plugin [SpotifyListenAlong by sewsho](https://github.com/sewsho/BetterDiscordAddons/tree/main/Plugins/SpotifyListenAlong)).
- `patch.js` — backup: rewrites `product` to `"premium"` in Discord's read of `api.spotify.com/v1/me`.

Playback still goes through Spotify, which checks Premium on its side.

## Install
1. Download this repo (Code → Download ZIP) and unzip it.
2. Open `chrome://extensions`, turn on **Developer mode**.
3. **Load unpacked** → pick the folder.
4. Open or refresh discord.com/app.

Works in Discord on the web only (not the desktop app). Modifying the Discord client is against Discord's Terms of Service; use at your own risk.
