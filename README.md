# Heartbound

Heartbound is a fictional dating-app subscription-cancellation experience for a critical-design course. The participant wants to cancel; the platform tries to retain their attention through advertising, persuasive offers, extra requirements and hostile interactions.

The project critiques apparent choice, user control and the attention economy.

[GitHub repository](https://github.com/EhsanNM94/heartbound) · Private collaboration repository

## Design source of truth

- [Editable Figma file](https://www.figma.com/design/Rx2mIZo9M3uy35qEVowkaT)
- [Mobile experience: start with the mission](https://www.figma.com/proto/Rx2mIZo9M3uy35qEVowkaT?node-id=137-5364&starting-point-node-id=137%3A5364&scaling=scale-down)
- [Discovery prototype](https://www.figma.com/proto/Rx2mIZo9M3uy35qEVowkaT?node-id=167-5840&starting-point-node-id=167%3A5840&scaling=scale-down)
- [Design system](https://www.figma.com/design/Rx2mIZo9M3uy35qEVowkaT?node-id=3-2)

The Figma file contains the editable layers, reusable components and prototype connections. The images here are reference exports; they do not replace the editable design file.

## Repository contents

| Path | Contents |
| --- | --- |
| design/screens.json | All 51 mobile screen/state IDs, copy, dimensions and Figma links |
| design/screens/ | Reference images for all 51 mobile states |
| design/tokens.json | Current colors and mobile typography exported from Figma |
| design/tokens.css | CSS custom properties for the current design foundations |
| design/reference/ | Discovery component reference |
| assets/portraits/ | Maya, Luca, Alex and the sponsored-profile image |
| docs/INTERACTIONS.md | Cancellation and Discovery behavior, including the forced response |
| docs/UI_DECISIONS.md | Accepted UI decisions and pending decisions |
| docs/COLLABORATION.md | Branch, pull-request and design handoff workflow |
| AGENTS.md / CLAUDE.md | Project context for coding assistants |
| mobile/ | The mobile app (Expo + React Native + TypeScript). See mobile/README.md to run it |

The design references and specifications above are the handoff. The application source lives in `mobile/` (Expo, npm); its install, run and check commands are in mobile/README.md. The app is mobile-only; there is no desktop version.

## Current experience

- Mission introduction: cancel the fictional subscription.
- Profile and account settings.
- Discovery: Maya and Luca, pass/like feedback, reset and completion.
- Subscription plan, loss framing, retention offers and guilt chat.
- Required survey with rejected reasons and a forced 40-word response.
- Support escalation, repeated offers, disconnection and required rating.
- Misleading completion, moved cancellation options and timed final confirmation.
- Critical reveal and a fair cancellation comparison.

## Latest accepted UI decisions

- Discovery has its main Discover heading and no breadcrumb label.
- Discovery actions are ordered X/pass on the left, reset in the center, heart/like on the right.
- No photo-pagination dots appear on Maya's image.
- The original mobile profile incorporates the darker subtitle and bio, lavender Premium outline and red location pin from Mobile profile Edited.
- Other screens retain their location breadcrumbs.
- Difficulty levels are pending and have not been implemented.

Read [the interaction specification](docs/INTERACTIONS.md) and [UI decisions](docs/UI_DECISIONS.md) before changing behavior.

## Working together

Work in short-lived branches and open pull requests into main. Reference the affected Figma screen IDs in each PR and include relevant screenshots or a test recording. See [collaboration notes](docs/COLLABORATION.md).

The repository and Figma file have separate access controls. Add your teammate as a repository collaborator and grant the Figma access she needs.
