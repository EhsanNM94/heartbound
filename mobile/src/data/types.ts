import type { ButtonVariant } from '../components/ui';
import type { IconName } from '../components/Icon';
import type { AdId } from '../components/Ads';

/** Every screen id from the Figma mobile prototype (frame name, e.g. "Mobile · 07A · …"). */
export type ScreenId =
  | 'INTRO'
  | 'DISCOVER'
  | 'P0' | 'P1' | 'P2' | '01' | '02' | '02A' | '03' | '04' | '04A' | '05' | '06' | '06A'
  | '07' | '07A' | '07B' | '07C' | '07D' | '07R' | '07Cost' | '07Unused'
  | '08' | '08A' | '08B' | '08C' | '08D' | '08E' | '08F' | '08G' | '08H'
  | '09' | '09A' | '10' | '10A' | '10B' | '10C' | '11' | '12' | '12A' | '12B' | '12C'
  | 'AD' | 'KEEP' | 'DATA' | 'DATAOK' | 'INBOX' | 'LOCKED' | 'DONE';

/**
 * A navigation target, mirroring the prototype's interactions:
 * - a screen id: navigate there
 * - 'back': "Previous screen (native Back)"
 * - { ifComplete, otherwise }: the prototype's conditional on `feedback/complete`
 *   (go one way once the 5-word explanation is written, the other way before)
 * - { reset, to }: clear the explanation (the prototype's "set variable" reset), then navigate
 */
export type Target =
  | ScreenId
  | 'back'
  | { ifComplete: ScreenId; otherwise: ScreenId }
  | { reset: true; to: ScreenId }
  /** Clears every survey answer, not only the explanation. */
  | { resetAll: true; to: ScreenId };

export type ImageKey = 'alex' | 'sam' | 'leo' | 'leoWide' | 'cat' | 'maya' | 'luca' | 'nina' | 'jules' | 'samCard' | 'samWide' | 'leoCard' | 'sofiaCard' | 'elenaCard' | 'jonasCard' | 'adCancelco' | 'adGhostly' | 'adLoneli' | 'adRebound';

export type BoxColor = 'yellow' | 'lavender' | 'pale' | 'coral' | 'white' | 'black';

export type Block =
  | { t: 'text'; text: string; tone?: 'body' | 'muted' | 'small' | 'strong' }
  | { t: 'heading'; text: string }
  | { t: 'box'; color: BoxColor; label?: string; title?: string; serif?: boolean; body?: string; to?: Target }
  | { t: 'tags'; items: string[] }
  | { t: 'button'; label: string; to?: Target; variant: ButtonVariant; note?: string }
  | { t: 'buttonRow'; buttons: { label: string; to: Target; variant: ButtonVariant }[] }
  | { t: 'check'; label: string; checked: boolean; to: Target }
  | { t: 'question'; text: string }
  | { t: 'radio'; label: string; to: Target; selected?: boolean }
  | { t: 'radioRow'; items: { label: string; to: Target }[] }
  | { t: 'scale'; items: { label: string; to: Target }[] }
  | { t: 'input'; placeholder?: string; value?: string; to?: Target; multiline?: boolean; counter?: string }
  | { t: 'price'; amount: string; detail: string }
  | { t: 'banner'; text: string; countdownFrom?: number }
  | { t: 'chat'; from: 'them' | 'you'; name: string; text: string; image?: ImageKey }
  | { t: 'typing'; text: string }
  | { t: 'thread'; messages: { from: 'them' | 'you'; text: string; name?: string; image?: ImageKey }[]; typingLabel?: string }
  | { t: 'chatHeader'; name: string; status: string; image: ImageKey; back: Target }
  | { t: 'inbox' }
  | { t: 'avatar'; name: string; status?: string; image: ImageKey }
  | { t: 'samProfile' }
  | { t: 'admirers'; blurred?: boolean }
  | { t: 'menu'; items: { label: string; to: Target; icon?: IconName; sub?: string }[] }
  | { t: 'options'; items: { label: string; to: Target }[] }
  | { t: 'kv'; rows: [string, string][] }
  | { t: 'stats' }
  | { t: 'bingo'; items: { label: string; seenOn: ScreenId[] }[] }
  | { t: 'journey' }
  | { t: 'surveyForm' }
  | { t: 'ad'; ad: AdId; kicker?: string }
  | { t: 'fullAd' }
  | { t: 'finalCount' }
  /** Where your subscription really stands, so the last steps are easy to follow. */
  | { t: 'status'; state: 'active' | 'processing' | 'cancelled'; note?: string }
  | { t: 'call'; number: string; outcome: string; outcomeDetail: string; ringFor?: number; onHold?: boolean; then: Block[] }
  | { t: 'wrapped'; bingo: { label: string; seenOn: ScreenId[] }[] }
  | { t: 'surveySummary' }
  | { t: 'compare' }
  | { t: 'keptCount' }
  | { t: 'callout'; title: string; body: string }
  | { t: 'email'; from: string; subject: string; body?: string }
  | { t: 'image'; image: ImageKey }
  | { t: 'gate'; seconds: number; to: ScreenId }
  | { t: 'reference'; label: string; code: string }
  | { t: 'success'; text: string }
  | { t: 'keyboard' }
  | { t: 'swipe' }
  | { t: 'liveChat'; script: 'dennis' | 'dennisAgain' }
  | { t: 'mission' }
  | { t: 'profile' };

/** One breadcrumb segment. Parents with `to` are tappable; the last segment is the current location. */
export type Crumb = { label: string; to?: ScreenId };

export type Screen = {
  id: ScreenId;
  /** Step, e.g. "01 / 12  ·  FIND THE EXIT": the number goes in the goal strip, the chapter name above the title. */
  step?: string;
  /** Optional tag at the top of the card, e.g. "THE WAY IT SHOULD BE". */
  pill?: string;
  /** Small caption above the title, e.g. "REASON NOT ACCEPTED". Defaults to the chapter name. */
  kicker?: string;
  title: string;
  subtitle?: string;
  blocks: Block[];
  /** Breadcrumb under the header: parent sections, then the current location. */
  crumbs: Crumb[];
  /** Highlighted bottom tab. Defaults to Profile. */
  activeTab?: 'discover' | 'matches' | 'messages' | 'profile';
  /** Stop the time / revenue counter when this screen opens. */
  stopsCounter?: boolean;
  /**
   * 'bare': a top-level tab screen (Discover, Messages) with a large heading on the
   * canvas, no paper card, breadcrumb, sponsored card or exit link.
   */
  layout?: 'bare';
  /** Show the goal strip on a bare screen. */
  goal?: boolean;
  /** Where the footer's "Exit experience" link goes. */
  exitTo?: ScreenId;
};
