# UI decisions

## Accepted design foundations

- Interface typeface: DM Sans.
- Brand wordmark typeface: Fraunces, Black Italic.
- Charcoal canvas, warm paper cards, lavender, lemon yellow and coral accents.
- Rounded cards, thin ink outlines and hard four-pixel offset shadows.
- Native mobile design references use a 430 × 932 frame.
- Preserve the existing component hierarchy and typography. Refer to tokens.json and the editable Figma file.

## Discovery

- Keep the main Discover heading.
- Remove the redundant breadcrumb label completely; do not add Profile > Discover.
- X/pass is the left action.
- Reset is the center action.
- Heart/like is the right action.
- Do not add a photo slider or pagination dots.
- Discovery is the active bottom-navigation tab.
- The deck supports Maya and Luca and displays a completion state.

## Profile edits

The original profile was updated from the user's Mobile profile Edited reference:

1. Subtitle: DM Sans Medium with the darker subtitle color.
2. Premium badge: lavender outline.
3. Location pin: the user's red accent.
4. Bio: the darker body color.

The reference copy remains in Figma. Reuse the new Profile semantic color roles, Body Medium text style, Premium badge and location-accent icon. Do not recolor every generic tag or every location icon globally.

## Navigation

Other cancellation screens retain their fixed location breadcrumbs. They represent location/parent hierarchy, not a chronological log of every visited state. Current locations are highlighted and parent items are navigation targets.

The mission screen explains the cancellation task and starts the mobile journey at the profile.

## Clarity rules (mobile app)

Proposed in the `mobile/` app after course feedback that some components looked like buttons when they were not, and that the screens should be clearer about what they ask of the user. The dark patterns stay; they should read as deliberate. Applied in code; Figma can follow if the team agrees.

**What looks tappable**

- An ink outline plus the hard offset shadow means "tap me". Only buttons, the sponsored card and other tappable surfaces get it.
- Information cards (including the main screen card) are flat: tinted fill, no ink outline, no shadow.
- Tags are filled labels with no outline. Exception: the Premium badge on the profile keeps its lavender outline (see Profile edits).
- Form controls (choices, checkboxes, text inputs, menu rows) use a light grey rule, not the ink outline.
- Checkboxes are square with a tick. Radio circles are only for picking one answer.
- Navigation rows show an icon and a chevron, never a radio circle.
- Chat bubbles: them on the left, you on the right, max 80% wide, one squared corner, no outline.
- One rating control (flat numbered circles) for the survey (07) and the support rating (08H).
- Results are flat: bingo tiles show a check mark, stat tiles have no outline.
- The breadcrumb's current item is bold and underlined, without a filled pill.

**Button colour says what Heartbound wants**

- Yellow: what Heartbound wants from you (stay, pay, upgrade). At most one yellow button per screen.
- White, outlined: your own way forward (continue, cancel, close).
- Underlined text link: demoted actions and escapes, including "Exit experience".
- Disabled: flat grey with a lock and a reason line saying what unlocks it.
- Coral is for warnings and errors only, never for a button.

**What each screen asks**

- A one-line goal strip above every card: "YOUR GOAL · CANCEL YOUR SUBSCRIPTION" and the step number (steps 11–12 show "DEBRIEF").
- At most one label above the title: a tag, a kicker or the chapter name. The repeated "HEARTBOUND PREMIUM" pill is gone.

## Pending decisions

- Difficulty selection and what changes between levels.
- Whether a separate chronological journey history/map is needed.
- Live simulated revenue rate and timer rules.
- Final behavior for paste, IME and other input methods in the scripted response.
- Final mobile accessibility and user-testing criteria.

These pending features are not authorized implementation requirements merely because they appear in this list.
