# Heartbound — The Endless Goodbye

A mobile app built from the Figma file **“Heartbound — The Endless Goodbye · Native Prototype”**. This is version 2, rebuilt from the file's dedicated mobile frames (44 screens).

Heartbound is a critical-design experience. You play Alex, a Premium member of a fictional dating app, and your goal is to cancel the subscription. On the way you'll run into a dozen dark patterns: a hidden exit, confirmshaming, false urgency, trick questions, a made-up “perfect partner”, a compulsory survey, a support loop, a fake success screen and a cancel button that moves. A header counter tracks how long you've spent and how much the (simulated) company “earned” from your attention. The journey ends with a reveal and a fair, one-step cancellation for comparison.

Nothing in the app is real: no subscription, no charges, no tracking, no network calls.

## Run it

The app lives in the `mobile/` folder of the team repository. You need [Node.js](https://nodejs.org) 20 or newer.

```bash
cd mobile
npm install
npx expo start
```

Then:

- **On your phone:** install **Expo Go** ([iOS](https://apps.apple.com/app/expo-go/id982107779) · [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)) and scan the QR code shown in the terminal. Phone and computer must be on the same Wi‑Fi. If they can't see each other, run `npx expo start --tunnel`.
- **iOS Simulator** (Mac with Xcode): press `i` in the terminal.
- **Android emulator** (Android Studio): press `a`.
- **Browser preview:** press `w`.

Other scripts:

```bash
npm run typecheck   # TypeScript check
```

## How it's built

- **Expo SDK 58 + React Native + TypeScript**, using **Expo Router** for navigation.
- Fonts from the design: **DM Sans** (UI) and **Fraunces Black Italic** (logo and big offer type), loaded with `@expo-google-fonts`.
- Icons are the SVGs from the Figma icon components, drawn with `react-native-svg`. Portraits are exported from the file into `assets/images/`.

```
src/
  app/                 Expo Router routes
    _layout.tsx        fonts, session counter, native stack
    index.tsx          start screen (INTRO · Your mission)
    screen/[id].tsx    every other screen, e.g. /screen/07B
  data/
    screens.ts         all 44 screens: copy, breadcrumbs, blocks and tap targets from the prototype
    types.ts           screen + block types
  components/
    Shell.tsx          mobile shell: header, time & revenue counter, breadcrumb, bottom tabs
    ScreenView.tsx     step label, main card, sponsored card, exit link
    Blocks.tsx         building blocks (buttons, options, chat bubbles, survey fields, scripted keyboard, mission card, …)
    Ads.tsx            the mobile sponsored card
    Interactive.tsx    swipeable match deck and live support chat
    Icon.tsx, ui.tsx   icons and primitives (hard-shadow surface, buttons, pills)
  session.tsx          elapsed time + simulated revenue (stops on the reveal)
  survey.tsx           the scripted 40-word explanation (Figma variables feedback/*)
  theme.ts             Heartbound tokens (colours, radii, type)
```

### Layout

Every screen follows its own **Mobile · … · 430 × 932** frame: the header with the bell, the time and revenue counter, a **breadcrumb** (parent sections you can tap back to, the current location in lavender), the step label, the main card, one sponsored card, “Exit experience” and the four-tab bottom bar. The journey starts on a new **Introduction · Your mission** screen with its own lighter shell; “Start cancellation” resets the counter and opens My profile.

### Navigation

Each tap goes where the mobile prototype sends it, and the screen ids match the Figma frames (`INTRO`, `P0`, `01`, `02A`, `07Cost`, `08H`, `AD`, `KEEP`, `DATA`, …). Behaviours from the prototype:

- **Exit survey (07).** “It costs too much.” and “I never use it.” are rejected on their own screens (`07Cost`, `07Unused`), “I found something better.” goes to `07R`, and “Other (specify)” opens the explanation.
- **The scripted explanation (07A).** Tapping any letter or Space reveals the next character of Heartbound's fixed 40-word text, and Delete removes one. In a browser, hardware letter, number and punctuation keys work too. “Submit feedback” stays disabled until all 40 words (238 characters) are revealed, and pressing it early shows “Please write all 40 words before continuing.” Going back to edit keeps your progress; choosing “Other” again, “Start the survey again” or “Start cancellation” starts fresh.
- **Survey shortcuts.** Answers that would complete the survey (ratings 7–10, “Unlimited likes”, the date and CANCEL fields, future offers, and the buttons on 07B/07D) go to the review screen only once the explanation is complete, and to the explanation otherwise. Ratings 0–6 and “None of them” go to 07B.
- 02's “Continue cancelling” stays disabled until you tick the box (02 → 02A). 10A's preselected box must be unticked to continue.
- 10B is a real five-second wait that moves on to 10C by itself. The 50% offer's countdown ticks and restarts.
- **Discover (new).** The Discover tab and “Discover people” open a deck of swipeable profile cards: drag right to like, left to pass, or use the ✕ / ♥ buttons. Every like is a match that needs Premium to reply; the sponsored cat sends you to an ad; when the deck runs out you're offered Platinum Ultra.
- **Live support chat (new).** On 08C and 08G Dennis types (animated dots), his messages arrive one by one, and you reply by picking a suggested answer. Giving in to an offer goes to KEEP; refusing everything ends in “Connection lost” and moves to 08F. These live chats replace the static 08D and 08E steps.
- The bell and every sponsored card open the sponsored detour (AD). Matches opens Sam (05), Messages opens Sam's chat (06), Profile returns to My profile.
- “Close advertisement” and the DATA screen's “Done” go back to the previous screen, like the system back button or swipe-back.
- “Exit experience” jumps to the reveal (11), which stops the counter, shows your real time and simulated revenue, and now explains that “even your words weren't yours”.

To change copy or where a button goes, edit `src/data/screens.ts`.

## Single HTML file

`heartbound-v2.html` is the whole app in one file that opens straight from disk in any modern browser (no server, no install). It uses `index.standalone.js`, which keeps the navigation stack in memory instead of in URLs. To rebuild it, export a web bundle with `main` set to `index.standalone.js` (and the `expo-router` plugin removed from `app.json`), then run `python3 scripts/inline-html.py <export-dir> heartbound-v2.html` to inline the script, fonts and images.
