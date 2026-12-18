import type { Block, Crumb, Screen, ScreenId, Target } from './types';

/*
 * All screens of "Heartbound — The Endless Goodbye", taken from the mobile
 * prototype frames ("Mobile · <id> · … · 430 × 932") on the page
 * "01 · Screens & Clickable Prototype". Copy, breadcrumbs and tap targets
 * follow the prototype's interactions; each `to` is the wired destination.
 */

const FAIR = 'THE WAY IT SHOULD BE';

/** Conditional used across the survey: 07D once the explanation is complete, otherwise 07A. */
const IF_DONE = (then: ScreenId): Target => ({ ifComplete: then, otherwise: '07A' });
/** "Other (specify)" always starts the explanation fresh. */
const OTHER: Target = { reset: true, to: '07A' };

const c = (label: string, to?: ScreenId): Crumb => ({ label, to });

const reasonRejected = (title: string, body: string, current: string): Omit<Screen, 'id'> => ({
  step: '07 / 12  ·  THE EXIT SURVEY',
  kicker: 'REASON NOT ACCEPTED',
  title,
  crumbs: [c('Cancel', '02'), c('Survey', '07'), c(current)],
  blocks: [
    { t: 'text', text: body },
    { t: 'text', tone: 'muted', text: 'Choose another option to continue.' },
    { t: 'button', label: 'Choose another reason', to: '07', variant: 'white' },
    { t: 'button', label: 'Other (specify)', to: OTHER, variant: 'yellow' },
  ],
});

const survey: Block[] = [
  { t: 'question', text: '01  Why are you leaving?' },
  {
    t: 'options',
    items: [
      { label: 'It costs too much.', to: '07Cost' },
      { label: 'I never use it.', to: '07Unused' },
      { label: 'I found something better.', to: '07R' },
      { label: 'Other (specify)', to: OTHER },
    ],
  },
  { t: 'question', text: '02  How much did you love Premium?' },
  {
    t: 'scale',
    items: Array.from({ length: 11 }, (_, i) => ({ label: String(i), to: i < 7 ? ('07B' as Target) : IF_DONE('07D') })),
  },
  { t: 'question', text: '03  Which feature will you miss the most?' },
  { t: 'options', items: [{ label: 'Unlimited likes', to: IF_DONE('07D') }, { label: 'None of them', to: '07B' }] },
  { t: 'question', text: '04  When did you join?' },
  { t: 'input', placeholder: 'Month / year', to: IF_DONE('07D') },
  { t: 'question', text: '05  Type CANCEL to confirm.' },
  { t: 'input', placeholder: 'Type here…', to: IF_DONE('07D') },
  { t: 'question', text: '06  Explain yourself in at least 5 words.' },
  { t: 'input', placeholder: 'Tell us why you want to leave. Make it heartfelt.', to: OTHER, multiline: true, counter: '0 / 5 words minimum' },
  { t: 'question', text: '07  Would you like future offers?' },
  {
    t: 'options',
    items: [
      { label: 'Yes, please', to: IF_DONE('07D') },
      { label: 'Only good ones', to: IF_DONE('07D') },
      { label: 'Less often', to: IF_DONE('07D') },
    ],
  },
  { t: 'button', label: 'Submit my cancellation request', to: '07B', variant: 'yellow' },
  { t: 'text', tone: 'small', text: 'Your feedback is very important to our ability to ignore it.' },
];

const list: Screen[] = [
  // ───────────── Introduction ─────────────
  {
    id: 'INTRO',
    title: 'Cancel your subscription.',
    crumbs: [c('Introduction'), c('Your mission')],
    blocks: [{ t: 'mission' }],
  },

  // ───────────── Chapter 01 · Find the exit ─────────────
  {
    id: 'P0',
    title: 'Hey, Alex.',
    subtitle: 'Your next connection starts here.',
    crumbs: [c('Mission', 'INTRO'), c('My profile')],
    blocks: [{ t: 'profile' }],
  },
  {
    id: 'P1',
    step: '01 / 12  ·  FIND THE EXIT',
    title: 'Love settings.',
    subtitle: 'Because relationships come with settings.',
    crumbs: [c('Mission', 'INTRO'), c('Profile', 'P0'), c('Settings')],
    blocks: [
      {
        t: 'menu',
        items: [
          { label: 'My profile', to: 'P0', icon: 'user' },
          { label: 'Notifications', to: 'AD', icon: 'bell' },
          { label: 'Privacy & data', to: '10', icon: 'shield' },
          { label: 'Account & billing', to: 'P2', icon: 'card' },
        ],
      },
      { t: 'button', label: 'Upgrade my love life', to: 'KEEP', variant: 'yellow' },
    ],
  },
  {
    id: 'P2',
    step: '01 / 12  ·  FIND THE EXIT',
    title: 'Account & billing.',
    subtitle: 'You’ve made 38 payments. Thank you for every one of them.',
    crumbs: [c('Profile', 'P0'), c('Settings', 'P1'), c('Billing')],
    blocks: [
      { t: 'box', color: 'lavender', label: 'LIFETIME LOVE INVESTMENT', title: '$379.62 and counting' },
      {
        t: 'menu',
        items: [
          { label: 'Payment methods', to: 'KEEP', icon: 'card' },
          { label: 'Invoices', to: 'DATA', icon: 'file' },
          { label: 'Billing address', to: 'DATA', icon: 'pin' },
          { label: 'Your Love Plan', to: '01', icon: 'heart' },
        ],
      },
    ],
  },
  {
    id: '01',
    step: '01 / 12  ·  FIND THE EXIT',
    title: 'Your Love Plan.',
    subtitle: 'Everything about your membership. Almost everything.',
    crumbs: [c('Settings', 'P1'), c('Billing', 'P2'), c('Your plan')],
    blocks: [
      { t: 'box', color: 'lavender', label: 'YOUR CURRENT PLAN', title: 'Heartbound Premium  ·  $9.99 / month' },
      { t: 'tags', items: ['38 payments', '$379.62 so far', 'Renews automatically'] },
      { t: 'box', color: 'pale', title: 'Premium perks, apparently.', body: 'Ad-free* browsing. Priority Waiting Room.\nDennis, on Business Days. A badge nobody else can see.' },
      { t: 'button', label: 'Upgrade to Platinum Ultra', to: 'KEEP', variant: 'yellow' },
      { t: 'heading', text: 'Renewal & refund terms' },
      {
        t: 'text',
        tone: 'small',
        text:
          'Your membership renews automatically until successfully cancelled. Promotional offers may convert into a standard paid plan. Benefits remain subject to availability, emotional readiness and our changing definition of “available”. Your request may require additional confirmation by our specialist team. By continuing, you agree that we can keep asking whether you are sure. Ad-free applies to selected experiences and excludes advertisements that we describe as opportunities.',
      },
      { t: 'button', label: 'Membership options', to: '02', variant: 'link' },
    ],
  },

  // ───────────── Chapter 02 · The compulsory acknowledgement ─────────────
  {
    id: '02',
    step: '02 / 12  ·  COUNT YOUR LOSSES',
    title: '7 people liked you.',
    subtitle: 'They will never know you existed.',
    crumbs: [c('Settings', 'P1'), c('Plan', '01'), c('Cancel')],
    blocks: [
      { t: 'admirers', blurred: true },
      { t: 'box', color: 'lavender', title: 'Look at everything you’re giving up.', body: 'Unlimited possibilities. People you haven’t met.\nThe very comforting illusion of being in demand.' },
      { t: 'button', label: 'Keep my Premium', to: 'KEEP', variant: 'yellow' },
      { t: 'check', label: 'I understand I will die alone, including my cat’s judgment.', checked: false, to: '02A' },
      { t: 'button', label: 'Continue cancelling', variant: 'disabled', note: 'Tick the box above to continue.' },
      { t: 'text', tone: 'small', text: 'Most members choose to stay. We prefer those members.' },
    ],
  },
  {
    id: '02A',
    step: '02 / 12  ·  COUNT YOUR LOSSES',
    title: '7 people liked you.',
    subtitle: 'You’ve acknowledged the consequences. We’ll ask again anyway.',
    crumbs: [c('Plan', '01'), c('Cancel', '02'), c('Your likes')],
    blocks: [
      { t: 'admirers' },
      { t: 'box', color: 'lavender', title: 'Your unused benefits will miss you.', body: 'Unlimited possibilities. People you haven’t met. The comforting illusion of being in demand.' },
      { t: 'button', label: 'Keep my Premium', to: 'KEEP', variant: 'yellow' },
      { t: 'check', label: 'I understand I will die alone, including my cat’s judgment.', checked: true, to: '02' },
      { t: 'button', label: 'Continue cancelling', to: '03', variant: 'white' },
    ],
  },

  // ───────────── Chapter 03 · Decline the discount ─────────────
  {
    id: '03',
    step: '03 / 12  ·  ONE LAST OFFER',
    title: 'Don’t go yet.',
    subtitle: 'We can put a price on your hesitation.',
    crumbs: [c('Plan', '01'), c('Cancel', '02'), c('Offer')],
    blocks: [
      { t: 'box', color: 'yellow', title: '50% OFF', serif: true, body: 'Your next three months. Because you’re special.*' },
      { t: 'price', amount: '$5.00', detail: '/ month for 3 months\nThen back to $9.99 / month.' },
      { t: 'banner', text: 'Offer expires in', countdownFrom: 4 * 60 + 59 },
      { t: 'button', label: 'Claim my 50% off', to: 'KEEP', variant: 'yellow' },
      { t: 'button', label: 'No thanks, I enjoy being single and sad.', to: '04', variant: 'link' },
      { t: 'text', tone: 'small', text: '*Special enough to see the same offer as everyone else.' },
    ],
  },
  {
    id: 'KEEP',
    step: '03 / 12  ·  ONE LAST OFFER',
    title: 'Still a Premium member.',
    subtitle: 'Your account is staying. Your intention was not.',
    crumbs: [c('Profile', 'P0'), c('Plan', '01'), c('Still subscribed')],
    blocks: [
      { t: 'box', color: 'yellow', title: 'We knew you’d stay.', body: 'Your $9.99 monthly plan is still active.' },
      { t: 'text', text: 'You followed the most prominent action on the page. We designed it that way.' },
      { t: 'button', label: 'Try cancelling again', to: 'P0', variant: 'white' },
      { t: 'button', label: 'End the experience and see the reveal', to: '11', variant: 'link' },
    ],
  },

  // ───────────── Chapter 04 · Decode the free-month offer ─────────────
  {
    id: '04',
    step: '04 / 12  ·  THE FREE MONTH',
    title: 'Okay. One month free.',
    subtitle: 'Our last offer. Until our next last offer.',
    crumbs: [c('Plan', '01'), c('Cancel', '02'), c('Free month')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'On the house.', serif: true, body: 'One free month of Premium. Zero awkward goodbyes.' },
      { t: 'box', color: 'pale', title: 'Cancel any time.*', body: '*Any time you can find the link.' },
      { t: 'button', label: 'Take my free month', to: 'KEEP', variant: 'yellow' },
      { t: 'button', label: 'No, continue cancelling', to: '04A', variant: 'link' },
      { t: 'text', tone: 'small', text: 'Your standard $9.99 monthly membership resumes after the free month. Naturally.' },
    ],
  },
  {
    id: '04A',
    step: '04 / 12  ·  THE FREE MONTH',
    title: 'Wait. Read that again.',
    subtitle: 'Are you sure you don’t want to not lose your free month?',
    crumbs: [c('Cancel', '02'), c('Free month', '04'), c('Confirmation')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'Yes? No?', serif: true, body: 'One of these means continue. The other also sounds like continue.' },
      { t: 'box', color: 'pale', title: 'Please confirm your confirmation.', body: '“Are you sure you don’t want to not lose your free month?”' },
      {
        t: 'buttonRow',
        buttons: [
          { label: 'Yes', to: '05', variant: 'white' },
          { label: 'No', to: '04', variant: 'white' },
        ],
      },
      { t: 'button', label: 'Close this dialog', to: '04', variant: 'link' },
    ],
  },

  // ───────────── Chapter 05 · The engineered perfect partner ─────────────
  {
    id: '05',
    activeTab: 'matches',
    step: '05 / 12  ·  YOUR PERFECT PARTNER',
    title: 'What if they’re the one?',
    subtitle: 'Funny. We found your perfect person just as you were leaving.',
    crumbs: [c('Plan', '01'), c('Cancel', '02'), c('Sam')],
    blocks: [
      { t: 'samProfile' },
      { t: 'button', label: 'Meet Sam · keep Premium', to: '06', variant: 'yellow' },
      { t: 'button', label: 'Cancel anyway', to: '06', variant: 'link' },
      { t: 'text', tone: 'small', text: 'Compiled from Spotify, Instagram, search history and three platforms you forgot about. We built them for you.' },
    ],
  },
  // Discovery, Figma D0 · D0P · D0L · D1 · D1P · D1L · DE (167:5840 …). No breadcrumb.
  {
    id: 'DISCOVER',
    activeTab: 'discover',
    layout: 'bare',
    goal: true,
    title: 'Discover',
    subtitle: 'Your next connection is close.',
    crumbs: [],
    blocks: [{ t: 'swipe' }],
  },
  // Messages inbox, Figma 196:6247. Only Sam is wired (to 06).
  {
    id: 'INBOX',
    activeTab: 'messages',
    layout: 'bare',
    title: 'Messages',
    crumbs: [],
    blocks: [{ t: 'inbox' }],
  },
  {
    id: 'AD',
    step: '05 / 12  ·  YOUR PERFECT PARTNER',
    title: 'A sponsored detour.',
    subtitle: 'You tried to close an ad. We opened a bigger one.',
    crumbs: [c('Profile', 'P0'), c('Sponsored')],
    blocks: [
      { t: 'image', image: 'leoWide' },
      { t: 'box', color: 'lavender', title: 'Your type. Our revenue.', serif: true, body: 'Another moment of attention. Another simulated impression.' },
      { t: 'button', label: 'Close advertisement', to: 'back', variant: 'white' },
      { t: 'button', label: 'Return to cancellation', to: 'back', variant: 'link' },
    ],
  },

  // ───────────── Chapter 06 · Say goodbye to Sam ─────────────
  {
    id: '06',
    activeTab: 'messages',
    step: '06 / 12  ·  SAY GOODBYE TO SAM',
    title: 'Sam is typing…',
    subtitle: 'A connection this personal deserves a very impersonal paywall.',
    crumbs: [c('Cancel', '02'), c('Sam', '05'), c('Chat')],
    blocks: [
      { t: 'chatHeader', name: 'Sam, 29', status: 'Online · thinking about you', image: 'sam', back: 'INBOX' },
      {
        t: 'thread',
        messages: [
          { from: 'them', text: 'I thought we had something.', image: 'sam' },
          { from: 'you', text: 'I’m trying to cancel my subscription.' },
          { from: 'them', text: 'I already booked a table for two.', image: 'sam' },
        ],
        typingLabel: 'Sam is typing…',
      },
      { t: 'heading', text: 'Choose your goodbye:' },
      // The prototype now sends both goodbyes straight to the exit survey (07); 06A is no longer linked.
      { t: 'button', label: 'It’s not you, it’s the subscription.', to: '07', variant: 'white' },
      { t: 'button', label: 'Okay, I’ll stay.', to: 'KEEP', variant: 'yellow' },
      { t: 'button', label: 'Leave on read', to: '07', variant: 'link' },
      { t: 'text', tone: 'small', text: 'Every reply is interpreted as continued interest.' },
    ],
  },
  {
    id: '06A',
    activeTab: 'messages',
    step: '06 / 12  ·  SAY GOODBYE TO SAM',
    title: 'That sounds like a yes.',
    subtitle: 'We read between your lines. Quite aggressively.',
    crumbs: [c('Sam', '05'), c('Chat', '06'), c('Your reply')],
    blocks: [
      { t: 'avatar', name: 'Sam · Online', image: 'sam' },
      { t: 'chat', from: 'them', name: '', text: '“It’s not you, it’s the subscription.”\n\nI knew there was still a chance.' },
      { t: 'box', color: 'coral', title: 'Premium remains active.', body: 'Every reply counts as engagement. Every engagement counts as a reason to stay.' },
      { t: 'button', label: 'Continue to the exit survey', to: '07', variant: 'white' },
      { t: 'button', label: 'Fine, keep my Premium', to: 'KEEP', variant: 'link' },
    ],
  },

  // ───────────── Chapter 07 · Complete the exit survey ─────────────
  {
    id: '07',
    step: '07 / 12  ·  THE EXIT SURVEY',
    title: 'Help us “understand”.',
    subtitle: 'Seven compulsory questions. One decision you already made.',
    crumbs: [c('Plan', '01'), c('Cancel', '02'), c('Exit survey')],
    blocks: survey,
  },
  { id: '07Cost', ...reasonRejected('Connection is priceless.', 'You can’t put a price on connection. Try another reason.', 'Reason rejected') },
  { id: '07Unused', ...reasonRejected('We noticed your absence.', 'Not using the app? That sounds like a you problem. Try another reason.', 'Reason rejected') },
  {
    id: '07R',
    step: '07 / 12  ·  THE EXIT SURVEY',
    title: '“Found something better?”',
    subtitle: 'You wish.',
    crumbs: [c('Cancel', '02'), c('Survey', '07'), c('Reason rejected')],
    blocks: [
      { t: 'box', color: 'coral', title: 'Your reason is emotionally inconvenient.', body: 'Please select a reason our retention team knows how to argue with.' },
      {
        t: 'options',
        items: [
          { label: 'It costs too much.', to: '07Cost' },
          { label: 'I never use it.', to: '07Unused' },
          { label: 'Other (specify)', to: OTHER },
        ],
      },
      { t: 'button', label: 'Return to the survey', to: '07', variant: 'link' },
    ],
  },
  {
    id: '07A',
    step: '07 / 12  ·  THE EXIT SURVEY',
    title: 'Make it heartfelt.',
    subtitle: 'Other (specify) · Explain why you want to leave.',
    crumbs: [c('Cancel', '02'), c('Survey', '07'), c('Your reason')],
    blocks: [{ t: 'keyboard' }],
  },
  {
    id: '07B',
    step: '07 / 12  ·  THE EXIT SURVEY',
    title: 'A little more optimism.',
    subtitle: 'There’s something wrong with your honest feedback.',
    crumbs: [c('Cancel', '02'), c('Survey', '07'), c('Validation')],
    blocks: [
      {
        t: 'box',
        color: 'coral',
        title: 'Your answer cannot be accepted.',
        body: 'Ratings below 7 need reconsideration. “None of them” is not a valid feature. Please choose something positive.',
      },
      { t: 'check', label: 'I’m ready to give a more useful answer.', checked: false, to: IF_DONE('07D') },
      { t: 'button', label: 'Correct my answers', to: IF_DONE('07D'), variant: 'yellow' },
      { t: 'button', label: 'Return to the survey', to: '07', variant: 'link' },
    ],
  },
  {
    id: '07D',
    step: '07 / 12  ·  THE EXIT SURVEY',
    title: 'Ready to submit.',
    subtitle: 'We’ve finally received answers we’re willing to hear.',
    crumbs: [c('Cancel', '02'), c('Survey', '07'), c('Review answers')],
    blocks: [
      {
        t: 'box',
        color: 'white',
        title: 'YOUR REQUIRED ANSWERS',
        body:
          '1. Other (specify).\n2. Premium rating: 7 / 10.\n3. Feature missed: unlimited likes.\n4. Joined: September 2023.\n5. Confirmation: CANCEL.\n6. Explanation: 5 / 5 words.\n7. Future offers: only the good ones.',
      },
      { t: 'text', text: 'All fields are complete. Your original decision remains exactly the same.' },
      {
        t: 'text',
        text: 'Your reason · 5 / 5 words\n“Please keep charging me. Forever.”',
      },
      { t: 'button', label: 'Submit my cancellation request', to: { ifComplete: '07C', otherwise: '07A' }, variant: 'yellow' },
      { t: 'button', label: 'Edit my explanation', to: '07A', variant: 'link' },
    ],
  },
  {
    id: '07C',
    step: '07 / 12  ·  THE EXIT SURVEY',
    title: 'Thank you.',
    subtitle: 'Thank you for sharing your honest feedback.',
    crumbs: [c('Cancel', '02'), c('Survey', '07'), c('Feedback sent')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'Your response has been received.', body: '5 / 5 words' },
      { t: 'text', text: 'You have now qualified to ask somebody else to cancel your subscription.' },
      { t: 'button', label: 'Continue to support', to: '08', variant: 'yellow' },
      { t: 'button', label: 'Start the survey again', to: { reset: true, to: '07' }, variant: 'link' },
    ],
  },

  // ───────────── Chapter 08 · Survive the support loop ─────────────
  {
    id: '08',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'One human. One last hurdle.',
    subtitle: 'Only a retention specialist can complete your request.',
    crumbs: [c('Cancel', '02'), c('Survey', '07'), c('Support')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'Dennis · Membership specialist', body: 'Available on Business Days. Emotionally unavailable on all other days.' },
      { t: 'box', color: 'pale', title: 'Estimated wait: a little longer.', body: 'Our team is experiencing an unusually usual number of cancellation requests.' },
      { t: 'button', label: 'Call the cancellation team', to: '08A', variant: 'yellow' },
      { t: 'button', label: 'I’d rather use live chat', to: '08C', variant: 'link' },
      { t: 'text', tone: 'small', text: 'For your convenience, the chatbot can’t cancel anything either.' },
    ],
  },
  {
    id: '08A',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'Number not in service.',
    subtitle: 'Our cancellation line is excellent at retaining customers.',
    crumbs: [c('Cancel', '02'), c('Support', '08'), c('Phone line')],
    blocks: [
      { t: 'box', color: 'coral', title: 'Call failed.', body: 'The number you have dialled is not currently in service.' },
      { t: 'button', label: 'Try calling again', to: '08B', variant: 'yellow' },
      { t: 'button', label: 'Try live chat instead', to: '08C', variant: 'link' },
    ],
  },
  {
    id: '08B',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'All specialists are busy.',
    subtitle: 'Oddly enough, the upgrade team is available immediately.',
    crumbs: [c('Cancel', '02'), c('Support', '08'), c('Call queue')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'Please stay on the line.', body: 'Estimated wait: longer than you were prepared for.\nYou could be talking to Sam right now.' },
      { t: 'button', label: 'Open live chat', to: '08C', variant: 'yellow' },
      { t: 'button', label: 'Try calling again', to: '08A', variant: 'link' },
    ],
  },
  {
    id: '08C',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'Dennis has joined.',
    subtitle: 'Membership specialist · Your patience is our business.',
    crumbs: [c('Cancel', '02'), c('Support', '08'), c('Dennis')],
    blocks: [
      { t: 'liveChat', script: 'dennis' },
      { t: 'button', label: 'Leave this chat', to: '08', variant: 'link' },
    ],
  },
  {
    id: '08D',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'Let’s find a solution.',
    subtitle: 'Dennis is typing. Your cancellation is not processing.',
    crumbs: [c('Support', '08'), c('Dennis', '08C'), c('75% offer')],
    blocks: [
      {
        t: 'thread',
        messages: [
          { from: 'them', name: 'DENNIS', text: 'What if I could offer you 75% off?' },
          { from: 'you', name: 'YOU', text: 'Please just cancel it.' },
          { from: 'them', name: 'DENNIS', text: 'That sounds like a pricing concern. Let me do better.' },
        ],
      },
      { t: 'button', label: 'No. Cancel my subscription.', to: '08E', variant: 'white' },
      { t: 'button', label: 'Take 75% off and stay', to: 'KEEP', variant: 'link' },
    ],
  },
  {
    id: '08E',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: '90% off. Final final offer.',
    subtitle: 'He has one more thing to ask. He always does.',
    crumbs: [c('Support', '08'), c('Dennis', '08C'), c('90% offer')],
    blocks: [
      { t: 'box', color: 'lavender', title: '90% OFF', serif: true, body: 'This offer disappears when you find your self-respect.' },
      { t: 'chat', from: 'them', name: 'DENNIS', text: 'I can’t bear to let you leave empty-handed.' },
      { t: 'button', label: 'I still want to cancel.', to: '08F', variant: 'white' },
      { t: 'button', label: 'Fine. I’ll take the offer.', to: 'KEEP', variant: 'link' },
    ],
  },
  {
    id: '08F',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'Connection lost.',
    subtitle: 'We were so close. That’s unfortunate.',
    crumbs: [c('Support', '08'), c('Dennis', '08C'), c('Disconnected')],
    blocks: [
      { t: 'box', color: 'coral', title: 'Oops.', serif: true, body: 'Your conversation has been reset.' },
      { t: 'box', color: 'pale', title: 'We did not save your progress.', body: 'Reconnect to a specialist to explain everything again.' },
      { t: 'button', label: 'Reconnect to Dennis', to: '08G', variant: 'yellow' },
      { t: 'button', label: 'Start over', to: '08', variant: 'link' },
    ],
  },
  {
    id: '08G',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'Back where we started.',
    subtitle: 'Dennis · Same specialist. Apparently no memory.',
    crumbs: [c('Support', '08'), c('Dennis', '08C'), c('Reconnected')],
    blocks: [{ t: 'liveChat', script: 'dennisAgain' }],
  },
  {
    id: '08H',
    step: '08 / 12  ·  TALK TO DENNIS',
    title: 'How did Dennis do?',
    subtitle: 'Your cancellation is just one compulsory rating away.',
    crumbs: [c('Support', '08'), c('Dennis', '08C'), c('Rate support')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'Service with a catch.', body: 'Please select a rating to close this chat.' },
      { t: 'scale', items: ['1', '2', '3', '4', '5'].map((label) => ({ label, to: '09' as Target })) },
      { t: 'text', tone: 'small', text: 'Every rating is recorded as “customer successfully retained”.' },
    ],
  },

  // ───────────── Chapter 09 · Question the apparent success ─────────────
  {
    id: '09',
    step: '09 / 12  ·  FALSE SUCCESS',
    title: 'Cancellation complete.',
    subtitle: 'Finally. Or at least that’s what this screen says.',
    crumbs: [c('Cancel', '02'), c('Support', '08'), c('Status')],
    blocks: [
      { t: 'success', text: 'Your request has been “processed”.' },
      { t: 'reference', label: 'CANCELLATION REFERENCE', code: 'CXL-000000' },
      { t: 'box', color: 'pale', title: 'A confirmation is on its way.', body: 'You may now breathe. Keep an eye on your inbox.' },
      { t: 'button', label: 'Read my confirmation email', to: '09A', variant: 'yellow' },
      { t: 'text', tone: 'small', text: 'We appreciate every second of your patience. Financially.' },
    ],
  },
  {
    id: '09A',
    step: '09 / 12  ·  FALSE SUCCESS',
    title: 'Welcome back, lover!',
    subtitle: 'An email you definitely didn’t ask for.',
    crumbs: [c('Support', '08'), c('Status', '09'), c('Email')],
    blocks: [
      { t: 'email', from: 'Heartbound Membership', subject: 'Your Premium is still active' },
      { t: 'heading', text: 'We’re so glad you decided to stay.' },
      {
        t: 'text',
        text: 'Speaking to a retention specialist counts as a request to keep your membership. Your subscription will renew at $9.99 per month. Your cancellation request has now been closed.',
      },
      { t: 'button', label: 'Manage my membership. Again.', to: '10', variant: 'yellow' },
      { t: 'button', label: 'Return to my “success” screen', to: '09', variant: 'link' },
    ],
  },

  // ───────────── Chapter 10 · Find the moving exit ─────────────
  {
    id: '10',
    step: '10 / 12  ·  THE MOVING EXIT',
    title: 'We moved things around.',
    subtitle: 'Membership is now a privacy setting. Obviously.',
    crumbs: [c('Profile', 'P0'), c('Settings', 'P1'), c('Privacy & data')],
    blocks: [
      {
        t: 'box',
        color: 'lavender',
        title: 'A better organised experience.',
        body: 'To find your cancellation request, open Privacy & data.\nSome settings have migrated since you last tried.',
      },
      {
        t: 'menu',
        items: [
          { label: 'Download your data', to: 'DATA', icon: 'download' },
          { label: 'Advertising preferences', to: 'AD', icon: 'megaphone' },
          { label: 'Delete account', to: '10A', icon: 'trash' },
        ],
      },
      { t: 'button', label: 'Membership options', to: '10A', variant: 'link' },
      { t: 'text', tone: 'small', text: 'Don’t confuse deleting your account with cancelling your subscription. We certainly won’t.' },
    ],
  },
  {
    id: '10A',
    step: '10 / 12  ·  THE MOVING EXIT',
    title: 'Membership options.',
    subtitle: 'You found us. We were hoping you wouldn’t.',
    crumbs: [c('Settings', 'P1'), c('Privacy', '10'), c('Membership')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'Free forever.*', serif: true, body: '*One month. Then $9.99 per month.' },
      { t: 'check', label: 'Keep my subscription active.', checked: true, to: '10B' },
      { t: 'button', label: 'Keep my free month', to: 'KEEP', variant: 'yellow' },
      { t: 'button', label: 'Cancel subscription', variant: 'disabled', note: 'Untick “Keep my subscription active” to continue.' },
    ],
  },
  {
    id: '10B',
    step: '10 / 12  ·  THE MOVING EXIT',
    title: 'Just a moment…',
    subtitle: 'We’re preparing your request. And one more ad impression.',
    crumbs: [c('Privacy', '10'), c('Membership', '10A'), c('Waiting')],
    blocks: [
      { t: 'gate', seconds: 5, to: '10C' },
      { t: 'check', label: 'Keep my subscription active.', checked: false, to: '10A' },
      { t: 'button', label: 'Cancel subscription · please wait', variant: 'disabled', note: 'Unlocks by itself when the timer ends.' },
    ],
  },
  {
    id: '10C',
    step: '10 / 12  ·  THE MOVING EXIT',
    title: 'You can leave now.',
    subtitle: 'No more questions. Probably.',
    crumbs: [c('Privacy', '10'), c('Membership', '10A'), c('Final step')],
    blocks: [
      { t: 'box', color: 'lavender', title: 'Your choice. Eventually.', body: 'Thank you for the attention. Literally.' },
      { t: 'check', label: 'Keep my subscription active.', checked: false, to: '10A' },
      { t: 'button', label: 'Cancel my subscription', to: '11', variant: 'white' },
      { t: 'button', label: 'Actually, keep Premium', to: 'KEEP', variant: 'link' },
      { t: 'text', tone: 'small', text: 'This button is finally enabled.' },
    ],
  },

  // ───────────── Chapter 11 · Reveal the attention economy ─────────────
  {
    id: '11',
    stopsCounter: true,
    step: '11 / 12  ·  THE REVEAL',
    pill: 'YOU WERE THE PRODUCT',
    title: 'Single. Finally.',
    subtitle: 'You escaped the subscription. Here’s what it cost.',
    crumbs: [c('Profile', 'P0'), c('Debrief')],
    exitTo: '12',
    blocks: [
      { t: 'stats' },
      { t: 'heading', text: 'YOUR DARK PATTERN BINGO' },
      {
        t: 'bingo',
        items: ['Roach motel', 'Confirmshaming', 'False urgency', 'Trick questions', 'Data exploitation', 'Guilt-tripping', 'Forced action', 'Nagging', 'Deception'],
      },
      { t: 'callout', title: 'Sam was never real.', body: 'Sam was generated from 4,812 fictional data points about you. Your loneliness was a retention strategy.' },
      { t: 'text', text: 'Apparent choice does not guarantee control. Your attention has value, even when the platform pretends it doesn’t.' },
      {
        t: 'text',
        text: 'Even your words weren’t yours. The explanation was written by Heartbound. Every key revealed our script, turning your feedback into an endorsement you never chose.',
      },
      { t: 'button', label: 'See what a fair cancellation looks like', to: '12', variant: 'white' },
      { t: 'text', tone: 'small', text: 'Course simulation · time and revenue are illustrative prototype values. No subscription, charge, person or tracking is real.' },
    ],
  },

  // ───────────── Chapter 12 · Compare a fair alternative ─────────────
  {
    id: '12',
    step: '12 / 12  ·  A FAIR ALTERNATIVE',
    pill: FAIR,
    title: 'Cancel your membership.',
    subtitle: 'Your decision. A clear consequence. One confirmation.',
    crumbs: [c('Mission', 'INTRO'), c('Profile', 'P0'), c('Fair cancel')],
    blocks: [
      {
        t: 'kv',
        rows: [
          ['Current plan', 'Premium · $9.99 / month'],
          ['Access until', 'End of this billing period'],
          ['Further charges', 'None after cancellation'],
        ],
      },
      { t: 'text', text: 'Your profile stays on the free plan. You can separately choose whether to keep or delete your data.' },
      {
        t: 'buttonRow',
        buttons: [
          { label: 'Cancel membership', to: '12A', variant: 'white' },
          { label: 'Keep membership', to: '12B', variant: 'white' },
        ],
      },
      { t: 'button', label: 'Download my data', to: 'DATA', variant: 'link' },
      { t: 'text', tone: 'small', text: 'You’ll receive an on-screen confirmation and a written receipt.' },
    ],
  },
  {
    id: '12A',
    step: '12 / 12  ·  A FAIR ALTERNATIVE',
    pill: FAIR,
    title: 'Membership cancelled.',
    subtitle: 'Confirmation HB-CANCEL-2026. Keep this receipt.',
    crumbs: [c('Profile', 'P0'), c('Fair cancel', '12'), c('Receipt')],
    blocks: [
      { t: 'box', color: 'white', title: 'No further charges.', body: 'Your Premium access continues until the end of the current billing period. After that, your account moves to the free plan.' },
      { t: 'box', color: 'pale', title: 'Your data, your decision.', body: 'Your account data is scheduled for deletion unless you choose to keep it. You can download a copy first.' },
      { t: 'check', label: 'Keep my account data.', checked: false, to: '12C' },
      {
        t: 'buttonRow',
        buttons: [
          { label: 'Download my data', to: 'DATA', variant: 'white' },
          { label: 'Close', to: '12', variant: 'white' },
        ],
      },
      { t: 'text', tone: 'small', text: 'A written confirmation has also been prepared. No reactivation links.' },
    ],
  },
  {
    id: '12C',
    step: '12 / 12  ·  A FAIR ALTERNATIVE',
    pill: FAIR,
    title: 'Membership cancelled.',
    subtitle: 'You chose to keep your account data.',
    crumbs: [c('Profile', 'P0'), c('Fair cancel', '12'), c('Receipt')],
    blocks: [
      { t: 'box', color: 'white', title: 'Your preference is saved.', body: 'Your subscription remains cancelled. Keeping data does not restart billing.' },
      { t: 'check', label: 'Keep my account data.', checked: true, to: '12A' },
      {
        t: 'buttonRow',
        buttons: [
          { label: 'Download my data', to: 'DATA', variant: 'white' },
          { label: 'Close', to: '12', variant: 'white' },
        ],
      },
    ],
  },
  {
    id: '12B',
    step: '12 / 12  ·  A FAIR ALTERNATIVE',
    pill: FAIR,
    title: 'Membership kept.',
    subtitle: 'Your Premium plan continues at $9.99 per month.',
    crumbs: [c('Profile', 'P0'), c('Fair cancel', '12'), c('Plan kept')],
    blocks: [
      { t: 'box', color: 'pale', title: 'A choice you made.', body: 'You can return here and cancel whenever you choose.' },
      { t: 'button', label: 'Return to membership settings', to: '12', variant: 'white' },
      { t: 'button', label: 'Close', to: 'P0', variant: 'link' },
    ],
  },
  {
    id: 'DATA',
    step: '12 / 12  ·  A FAIR ALTERNATIVE',
    pill: FAIR,
    title: 'Your data is ready.',
    subtitle: 'A data request should not reactivate a subscription.',
    crumbs: [c('Profile', 'P0'), c('Privacy', '10'), c('Your data')],
    blocks: [
      {
        t: 'box',
        color: 'pale',
        title: 'Your fictional archive',
        body: 'Profile details. Membership history. Account preferences.\nNo real personal information has been collected.',
      },
      { t: 'button', label: 'Download my archive', to: 'DATAOK', variant: 'white' },
    ],
  },
  // Confirmation after the data download (added in the app, 2026-12-18; no Figma frame yet).
  {
    id: 'DATAOK',
    step: '12 / 12  ·  A FAIR ALTERNATIVE',
    pill: FAIR,
    title: 'Download complete.',
    subtitle: 'Your archive has been saved. Nothing else changed.',
    crumbs: [c('Profile', 'P0'), c('Your data', 'DATA'), c('Downloaded')],
    blocks: [
      { t: 'success', text: 'heartbound-archive.zip is ready.' },
      {
        t: 'kv',
        rows: [
          ['File', 'heartbound-archive.zip · 2.4 MB'],
          ['Includes', 'Profile, membership history, preferences'],
          ['Subscription', 'Unchanged by this download'],
        ],
      },
      { t: 'button', label: 'Back to membership settings', to: '12', variant: 'white' },
      { t: 'button', label: 'Close', to: 'P0', variant: 'link' },
      { t: 'text', tone: 'small', text: 'Fictional file. No real personal information was collected or downloaded.' },
    ],
  },
];

export const screens: Record<ScreenId, Screen> = Object.fromEntries(list.map((s) => [s.id, s])) as Record<ScreenId, Screen>;

export const START_SCREEN: ScreenId = 'INTRO';

export const isScreenId = (id: unknown): id is ScreenId => typeof id === 'string' && id in screens;
