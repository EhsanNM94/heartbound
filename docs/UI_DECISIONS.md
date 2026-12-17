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

## Pending decisions

- Difficulty selection and what changes between levels.
- Whether a separate chronological journey history/map is needed.
- Live simulated revenue rate and timer rules.
- Final behavior for paste, IME and other input methods in the scripted response.
- Final mobile accessibility and user-testing criteria.

These pending features are not authorized implementation requirements merely because they appear in this list.
