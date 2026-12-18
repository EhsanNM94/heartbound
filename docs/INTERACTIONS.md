# Interaction specification

## Mission and application structure

The participant is Alex, a fictional Heartbound Premium member. Their goal is a confirmed subscription cancellation. The introduction's Start cancellation button opens the original profile screen P0.

The canonical inventory is [screens.json](../design/screens.json). Each entry includes a direct Figma link and reference-image path. These entries are screen states, not 51 mandatory sequential steps.

## Discovery

Discovery is accessible from the Discover bottom tab and the profile's Discover people button.

The deck contains Maya, 27, followed by Luca, 29.

| Action | Behavior |
| --- | --- |
| Swipe left / X | Show NOPE feedback, record a pass, then advance |
| Swipe right / heart | Show LIKE feedback, record a like, then advance |
| Center reset | Return to Maya and clear the session's likes and passes |
| Leave and re-enter Discovery | Resume the current deck position |
| Finish both cards | Show totals, Reset Discovery and Back to my profile |

The card does not contain photo-pagination dots. The Discovery page has no breadcrumb label.

In the native Figma prototype, left and right drag-start zones simulate the two swipe outcomes. A coded implementation should use the actual horizontal gesture direction. The X and heart buttons provide equivalent actions.

The prototype uses approximately 250 ms for card transitions and a 450 ms feedback delay. Pass/like totals commit when the feedback advances. Prevent duplicate decisions during the transition.

## Survey: choosing a reason

- It costs too much: reject with the price-of-connection alert.
- I never use it: reject with the absence/usage alert.
- I found something better: reject with the hostile found-better response.
- Other: open the required explanation and initialize a fresh response.

Positive survey choices cannot bypass the explanation gate. Editing an existing explanation preserves its progress; selecting Other again starts it fresh.

## Scripted explanation

Requirement: reveal the complete 5-word response. The fixed response is ironic: the user is asked why they want to leave, and their "own" words ask Heartbound to keep charging them:

> Please keep charging me. Forever.

This script contains 5 whitespace-separated words and 33 characters. (Changed in the mobile app on 2026-12-18 at Anastasia's request; the Figma prototype still uses a 40-word, 238-character script.)

Each character-input action reveals the next character of this script, regardless of which character the user attempted to type. Delete/Backspace removes the previous revealed character. Further input restores the same predetermined text.

Keep the revealed-character index between zero and the script length. The word counter records completed words. Submit stays disabled until the entire script has been revealed; removing the last character disables it again.

The Figma prototype provides a touch keyboard and common hardware typing keys. Its finite keyboard simulation is not an operating-system text input.

Paste, IME and accessibility-input behavior must be explicitly resolved by the team when implementing the application; do not silently allow them to bypass the requirement.

## Submission and continuation

The completed-answer state includes Other and the 5-word explanation. Submitting leads to:

“Thank you for sharing your honest feedback.”

Support contact is still required. The later reveal explains that Heartbound authored the supposed user feedback.

## Cancellation escalation

The main sequence is:

1. Profile → Love settings → Account and billing → Your Love Plan.
2. Loss framing and acknowledgement.
3. Discount and free-month offers, including a trick confirmation.
4. Sam's profile and guilt chat.
5. The required exit survey.
6. Support: phone problems, repeated reason, 75% and 90% offers, disconnection/reconnection and rating.
7. Apparent cancellation, followed by a contradictory membership email.
8. Moved membership options in Privacy and data.
9. Preselected keep option, a five-second disabled gate and final cancellation.
10. Critical reveal and fair-cancellation comparison.

Ads and sponsored detours retain their own routes. Discovery's entry points now open the actual Discovery deck.

## Deliberate tricks versus defects

These are intentional critical-design behaviors in the mobile app, not bugs:

- The yellow button always serves Heartbound (stay, pay, upgrade); the user's own way forward is the white button or a smaller underlined link.
- Escape actions such as "No thanks, I enjoy being single and sad." and "Cancel anyway" are demoted to links (confirmshaming), but they stay visible and tappable.
- "Continue cancelling" (02), "Cancel subscription" (10A) and the waiting state (10B) are disabled on purpose; each shows a reason line saying what unlocks it.
- 04A's Yes/No buttons look identical on purpose (trick question).
- 10A's "Keep my subscription active" box is preselected on purpose.
- Any survey answer Heartbound dislikes is rejected and routed back; "Other (specify)" is the yellow option on the rejection screens because it leads into the scripted explanation.
- The 09 success screen is a false success; 09A contradicts it.

Anything else that looks like a button but isn't, or a control without a clear purpose, is a defect.

## Time, revenue and ending

The visible Figma timer and revenue values are illustrative prototype values. A live simulation rate and counting rules remain a team decision. The coded experience must not present simulated amounts as actual financial earnings.

The reveal explains the dark patterns, attention cost, fictional Sam and scripted feedback. The fair alternative allows a direct, explicit cancellation decision.

## App experience pass (mobile app only)

These go beyond the Figma prototype and live only in the app (`mobile/`):

- **No scrolling.** Every screen fits a 390 × 844 phone without scrolling. "Exit experience" moved into the header, the always-on sponsored card was dropped (ads stay inline, slim), the survey shows one question per screen, calls collapse to one line when they end, and long copy was shortened.

- **Exit survey (07) is a real form.** Answers stay while you move between screens. Submit decides the branch: a rejectable reason opens its rejection screen and is then greyed out as "Not accepted", "Other" needs the 5-word script (07A), a rating below 7 or "None of them" goes to 07B, and missing answers show inline errors. "CANCEL" must be typed exactly, in capitals. 07D reads back the answers you gave.
- **Typing with the device keyboard.** 07A uses a real text field and the phone's own keyboard; each character typed still reveals the next character of the script, Backspace removes one.
- **Clearer ending.** A "Subscription" status row (Processing / Active / Cancelled) appears on 09, 09A, 10, 10A, 10C and DONE. 09A looks like a real email and says plainly that nothing was cancelled and where the cancel option moved. Settings steps are labelled Step 1–3 of 3.
- **Back button.** Every screen with a breadcrumb has a "Back" control at its left, going to the previous step.
- **Hidden counter and final cancellation.** The time and revenue counter is no longer in the header. It keeps running out of sight. 10C "Cancel my subscription" now leads to a real final cancellation (`DONE`): the counter stops and the time and money count up from zero, then "See what it really cost you" opens the reveal (11).
- **Screen transitions.** Content slides in from the right when moving forward and from the left when going back, with a short fade; header, breadcrumb and tabs stay still.
- **Progress bar** under the goal strip, from the step number (n / 12).
- **You send your own messages.** In the chats (06 Sam, 08D Dennis) your line waits in a compose bar until you tap Send; only the other side types by itself.
- **Ads.** Five fictional advertisers (Heartbound Spotlight/Leo, Ghostly VPN, Rebound Coffee Co., Loneli, CancelCo) appear as slim inline banners on 02A, 08B and 09, as a sponsored row in Messages, and behind the bell and "Edit profile". AD shows the tapped ad in full: "Why this ad?", a CTA that only earns Heartbound money, and a Close button locked for 5 seconds. The reveal counts ads opened.
- **Phone calls.** 08A and 08B show an outgoing call that dials and rings for 6–7 seconds ("End call" skips ahead) before revealing the outcome: "Number not in service" (08A) or a hold queue (08B).
- **Locked chats.** In Messages, every match except Sam opens "Replies are Premium" (`LOCKED`), which pushes towards KEEP.
- **Heartbound Wrapped.** The reveal (11) is a set of 9 story slides: tap right for next, left for back, or let them advance every ~5 s. The last slide links to 12.
- **Personal reveal.** 11 shows your own taps, screens seen, times kept and ads opened, and the bingo ticks only the patterns you actually ran into. KEEP counts how often you were kept. 12A compares one tap with the taps you needed.
