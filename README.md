# Can counter

A phone app for counting the Red Bull cans each cooler needs. Add it to your Home Screen and it opens full screen like a normal app, and it keeps working with no signal.

- Your stores, coolers, counts and History live on your phone only. Nothing personal is in this repository.
- **Finish** saves the store to History. If Google Drive is set up, it also sends the store to your Drive as a Google Sheet. With no signal, it waits on the phone and sends on its own once you're back online.
- **Menu → Backup & restore** saves everything to a file or loads it back. When Drive is set up, a backup copy also goes to Drive.

## Files

| File | What it is |
| --- | --- |
| `index.html`, `app.js` | The app |
| `sw.js` | Lets the app open and work offline |
| `manifest.webmanifest`, `icon-*.png` | Home Screen name and icon |
| `drive-script.gs` | The Google Apps Script that saves finished stores to Google Drive. Put your own key where it says `PASTE-YOUR-KEY-HERE`. |

## Google Drive script setup

1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Delete what's there, paste in `drive-script.gs`, and set `KEY` to a long random word.
3. Click **Deploy → New deployment**, choose the type **Web app**, set *Execute as* to **Me** and *Who has access* to **Anyone**, then click **Deploy** and allow access.
4. Copy the **Web app URL**. In the app, open **Menu → Google Drive** and paste the URL and the same key.

## Updating the app

Change the files and push them. Then bump `V` in `sw.js` (for example `cc-v2`) so phones pick up the new version the next time they open the app with signal.
