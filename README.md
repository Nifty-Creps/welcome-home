# Welcome Home: Expo Go app

## Run it on your phone
1. Install **Expo Go** (App Store / Google Play).
2. Install Node.js 22.13+.
3. In this project directory, install dependencies and start Expo:

```
npm install
npm start
```
4. Scan the QR code with your phone (Camera on iOS, Expo Go on Android). Phone and computer must be on the same Wi-Fi; if not, use `npx expo start --tunnel`.

Using `expo install` picks package versions that match the current Expo Go, so it won't break on SDK updates.

For a browser preview, run `npm run web`.

## What's live (nothing hardcoded)
- Prayer times, current/next prayer, countdown ring: `lib/core.js`, calculated from GPS (MWL 18°/17°, standard Asr).
- Qibla: bearing and distance from GPS, live compass via `Location.watchHeadingAsync`.
- Adhan reminders: real scheduled notifications for the next 4 days, work with the app closed. (Expo Go on Android can't show push, but local reminders work.)
- Progress, name, "I've prayed", RSVPs: saved on-device (AsyncStorage).
- Home welcome-pack image: supplied by the user and bundled unchanged as `assets/welcome-pack.png`.
- Learn guide image: [Pexels photo 11663267](https://images.pexels.com/photos/11663267/pexels-photo-11663267.jpeg), used under the [Pexels License](https://www.pexels.com/license/).

## To finish
- Add prayer-pose photos: look for the "Add pose image" placeholder in `GuideView`.
- `Sheets` in App.js: `HOOK` comments mark where Ask anything and Order my pack call your backend.
- Community: replace the `ev` and `cl` arrays in `Community()` with your feed.
- For the App Store/Play Store, later run `eas build`. Expo Go is for testing.
