# Splitnext architecture

How the system fits together and the rules each part keeps. The
[README](../README.md) covers running and checking it,
[CONTEXT.md](../CONTEXT.md) the domain language,
[docs/product-spec.md](./product-spec.md) accepted product behavior, and
[docs/adr/](./adr/) why each consequential decision was made.

## Overview

- **Worker** (`src/app.ts`, `src/routes/`): Hono routes with OpenAPI
  contracts. D1 holds identities, device credentials, and a derived index of
  which identity can access which group.
- **One Durable Object per group** (`src/groupObject.ts`, `src/groupStore.ts`):
  the authoritative group state, command outcomes, join outcomes, and audit
  history in that object's SQLite storage
  ([ADR 0001](./adr/0001-one-durable-object-per-group.md)).
- **Shared domain** (`src/domain/`): schemas and pure rules used by the server
  and by every client's optimistic projection. Each group command is one file
  in `src/domain/commands/`, registered in `src/domain/commands.ts`.
  `verify:check` mechanically rejects imports outside this directory other than
  Zod, including dynamic imports, exports and type imports.
- **Client SDK** (`src/client/`): the HTTP transport, the stateful sync client,
  the replica store over a swappable storage adapter, and realtime
  subscriptions.
- **App** (`apps/client/`): one Expo Router app for web, Android, and iOS. Its
  `model/` holds the controller over the SDK, the action catalog every caller
  uses, the workflow state machine, and the shared UI state; `design/` holds
  the design system; `ui/` the screens built from it; `devtools/` the in-app
  development panel; `catalog/` the design system's catalog; and
  `workbench/` the in-memory fake app the catalog and tests run screens on.

## The web app

The local [device lab](./agents/device-lab.md) owns isolated Worker persistence
and real persistent browser installations. Its frontend and CLI share one
supervisor operations API; the screen bridge exposes the same dispatcher that
renders each app. `model/runtime.ts` assembles storage, transport, preferences
and replica notifications independently of browser globals. `AppScreen` accepts
an `AppSubstrate` for runtime creation, navigation, lifecycle, seen markers and
clipboard/share capabilities; the default browser assembly keeps existing web
behavior. See [ADR 0027](./adr/0027-own-real-browser-installations-in-a-local-device-lab.md).

A screen that does not own the browser window, such as an in-page lab device
in its frame of the lab page, receives a `ScreenHost` (`ui/screenHost.tsx`):
its box, an overlay layer inside it, its size and a clipboard. Modals
(`ScreenModal`), the toast, the edit cover, outside-tap dismissal, keyboard
dismissal and focus checks, viewport sizing, the homepage test and the invite
origin read the host when there is one and the window, document and router
otherwise. Never reach for `document.body`, `document.activeElement`,
`document.getElementById`, `window.innerWidth` or `position: fixed` in shared
screen code without going through the host. See
[ADR 0028](./adr/0028-run-lab-devices-inside-one-document.md) and
[ADR 0029](./adr/0029-give-each-in-page-lab-device-its-own-frame.md).

The Worker serves a public homepage, invite entry pages, and the Expo web app
at `/app`.

### Design system

`apps/client/src/design/` is the design system, imported from `../design`. It
knows nothing about groups or money; `ui/` composes it into screens.

- **Tokens** (`design/tokens.ts`): a light and a dark palette named by role
  (raw values in `design/palette.ts`, which imports nothing so the Expo config
  and asset scripts can read it). `colors` follows the device's appearance with
  no re-render: CSS variables on the web (`colors.ts`, defined in the document
  head by `colorStyleSheet()`), `DynamicColorIOS` on iOS and `sn_*` resources
  in `values`/`values-night` on Android (`colors.native.ts`, written by
  `app.config.js`). Code never parses a color; `mixColors` and `fadeColor`
  compute in-between ones. The palettes are
  near-black ink on warm paper, hairline rules instead of cards, barely rounded
  black main actions, green for money someone gets back and orange for money someone
  owes (each as an ink figure, and a lighter fill), and a brighter orange for
  counts and marks that need attention; `splitHues` for each person in an
  expense's split; the type ramp (`typeScale`, Instrument Sans for text and
  Geist Mono for figures); a 2-point spacing scale (`space`); control
  `sizes`, line `strokes`, `opacities`, column `layout` widths, `radii`
  (8px controls, 6px chips, round avatars, dots and counts), `avatarTints`, and `durations` with one easing.
  Nothing casts a shadow: a header shows a hairline once content scrolls under it.
- **Primitives**: `Text` (a type step in a tone; nested text inherits),
  `Input`, `Stack` and `Row` (gaps and padding only from `space`),
  `Touchable` (press feedback and disabled dimming), and `IconButton`.
- **Components**: `Button` (primary or secondary; compact, field, small,
  regular, and `block` for a screen's one main action), `TextButton`,
  `Field`, `RadioRow`, `Checkbox`, `SegmentedControl`, `Chip`, `Notice`,
  `ErrorMessage`, `EmptyState`, `Tag`, `YouBadge`, `CountBadge`, `Dot`,
  `Skeleton`, `ListRow`, `SectionHeading`, `Divider` and `rules`,
  `BalanceBar`, `Avatar`, `Tabs`, `ToggleChip`, outline icons, and `BrandMark`.

Browser assets share the mark's paths (`design/brand.ts`) and palette.
`npm run assets:brand` generates the favicon and install manifest; builds and
fast checks reject stale copies. `ToastContent` shares toast text, actions,
and styling between platform hosts. Check marks use the outline icon family.

### Native runtime

Metro selects `entry.native.ts` and `ui/platform.native.ts` on Android and iOS.
The shared controller, action rules, and sync SDK stay unchanged.
`native/storage.ts` implements atomic document updates with SQLite transactions;
it returns success only after commit. Native preferences use a separate SQLite
key-value store. The credential stays in SecureStore, never in a replica key.
A local installation marker selects its secure key; missing credentials stop
startup, and a fresh installation gets a new identity even if an old iOS
Keychain entry remains. Android backup is disabled for this installation data.

Native adapters supply network and foreground events, clipboard, sharing,
and Back requests through the same navigation action rules. Safe areas and
keyboard avoidance belong to the native root. Fonts and the generated launcher
icon are embedded. Native screen transitions currently change at once.
Verified web-link handoff, push notifications, and store distribution remain
separate work. See [native development](native-app.md) for acceptance limits.

Screens take every color, size, and duration from tokens and build from these
components rather than their own copies. App chrome that needs the app's
scrolling or modal plumbing lives in `ui/` on top of them: `ScreenHeader`
with `BackButton` and `HeaderAction`, `Drawer`, `ConfirmSheet`,
`FooterDrawer`, `Toast`, and `SyncStatus`. Rows that run to the screen's edges for their
press tint use `bleedRow` and draw their rule with `RowRule`, across the
column only, like every other list's. `ui/balance.ts` formats balances
(`signedFigure`, `balanceColor`) and `ui/errors.ts` turns error codes into copy.
Every sheet's title row is `SheetTitle`, and every modal sheet is a `Drawer`
(`ConfirmSheet` is one around `Confirmation`), so they share the panel style,
the rise from the foot and the fading scrim. Callers keep a `Drawer` rendered
and set `open`; it rises a frame after opening and holds its last content while
it falls away, like `FooterDrawer`'s `Reveal`.
On iOS and Android, `NativeSheet` (the universal `BottomSheet` of `@expo/ui`,
with the screen inside `RNHostView`) presents `Drawer`, `FooterDrawer` with its
footer's button, and the groups list's Leave confirmation. `AppScreen` also
presents the `expense`, `settlements` and `settle` views in one: the screen
below stays the nearest view on the trail, and while the sheet slides away it
renders what it held with the UI state frozen as it was. The web keeps its own
drawers and pages (`nativeSheets` is false there).
`withTransition` eases a style property on the web, where views are elements,
with the shared `easeOut` curve. Recorded repayments use the expense list's
`RepaymentRow` everywhere. Pressing a control fades it, pressing a row tints
it (`Touchable`'s `feedback`), and dimming only marks something unavailable.

### Screens

Screens follow the agreed prototype, in one narrow column on every device.
`AppScreen` picks each view's header, body, and main action, and `Frame` lays
them out: a header (`ScreenHeader`: a first row with the back or Cancel action
and actions at its end, then the large title, then anything `below` it such as
the invite link or a balance), the scrolling content, and the main action
pinned at the foot. The header has two states. Compact keeps only the first
row, with the screen's name small in its middle to return to the top; the
title and `below` fold away whole, reading full-size progress while they close.
Compact progress moves between 0 and 1 in one eased 240ms movement
(`createCompactProgress`); parts outside `ScreenHeader`'s fold, such as the
expense amount, read the same progress. The groups list pins New group, which opens the create form upward above
itself (the `create` view, drawn on the groups list) and becomes Create group.
`FooterDrawer` limits its content to the visible height and scrolls its body,
so the action stays above the keyboard. `Drawer` also keeps above an
on-screen keyboard through the visible viewport's height, and `busy` holds it
open while what it holds is saved. `Frame` measures its scrollbar and keeps the
header and footer that much short of the right edge, so their column stands
over the page's.
The join screen pins Open link or Join as the chosen name; the group screen
pins Add expense; the expense editor pins Save. The repayment form puts Record or Save in its
header beside Cancel and Delete.

`ScreenMorph` moves screens as the prototype does. It wraps `Frame` and, being
a class component, measures the old screen in `getSnapshotBeforeUpdate` just
before React replaces it: every element marked with `morph(key)` (a ref that
sets `data-morph`), and a copy of the whole screen. After the update, the copy
fades and slides 28px out over the new screen while the new screen slides in;
each key on both screens flies from its old box to its new one, crossfading
the old and new text as it scales, over the shared 300ms duration. Each
screen's main footer button is marked `foot`; when neither screen's button
flies elsewhere, the two pair up, so the button stays solid in place while its
label crossfades. Flying text
copies retain explicit font longhands, including tabular numerals; Chromium's
empty font shorthand must never reset their typography. Background boxes
scale with transforms rather than animating layout dimensions. Each flying copy keeps its
endpoint layout width so names retain their line breaks and right-aligned
amounts scale about their right edge and follow a straight path. Parts are
measured a frame after the change and again each frame of the flight, and
the flying copies are steered to where their part has moved, as when a header
settles or a scrollbar appears, so they land on it. Depth from
`AppScreen` picks the direction. With `sheet`, a new expense instead rises over a still copy of
the group screen kept under a shade in an underlay, and falls away over the
returning screen, without flying parts. The screen container never scrolls.
Keyboard visibility adjustments scroll only fields inside the page's scroll
area; pinned header and footer fields cannot pan the screen while sliding in.
Keys pair a group's name in the list with its title, your
balance with your row, a person's row with their page, an expense row's title (in the list or a person's breakdown)
and amount with the editor's, Settle
up, New group, and Activity with their titles. `Reveal` opens content in place,
growing it down from nothing and shrinking it away before it unmounts. Both
skip motion when reduced motion is preferred, and native shows changes at once.

A group has one screen (`home`) with People and Expenses together, each in
full, in the one page scroll. While the expenses section is below the visible
page, its heading floats at the page's foot through `StickyFoot` (CSS sticky
positioning on the web, so it moves with the scroll itself), drawn as a button
that scrolls the section up to just under the compact header through `Frame`'s
`RevealContext`. `StickyFoot` has two states, docked once the heading reaches
its place and floating again only 24px below it, and plays a change as one
eased movement through `createCompactProgress`; the heading morphs from button
to heading by that progress.
`GroupHeader` holds ‹ Groups and Activity with its
count as icons, the group's name with a pencil that renames it in place
through `renameGroup`. The scroll content holds the people, led by `YourRow`,
section and the expense list. Search sits beside the Expenses heading and
filters only that list; open, it takes the heading's place in a `StickyTop`
held under the compact header's height from `CompactHeaderContext`, and the
list keeps at least that context's `room`. `TitleField` sizes itself from an invisible,
in-flow copy of the name, with the editable field laid over it, so opening
and typing never wait for a second layout to set the height. Invite, at the
end of `AddPersonRow`, shows `InviteSheet` (a `Drawer` around `InvitePanel`)
while the view is `invite`, so Back closes it. Search keeps its query and filters in
`AppUiState.search`, changed through `searchExpenses` and cleared by
`closeExpenseSearch` or opening a group; `ExpenseList` filters with
`matchesSearch` and `expenseEffect` from `model/expenses.ts`. `Frame`
holds a thin `SyncStatus` strip above the header across all views while
offline or unreachable. Tapping it opens a `Drawer` with the connection state,
locally queued change count, and Retry when online. Reconnecting closes it and
hides the strip. Background network/offline errors use this status rather than
a second banner; other background errors remain visible. The web
`AmountInput` uses `react-number-format` to keep two fixed decimals while
managing the caret, accepts dot/comma entry, and rejects ambiguous pasted
amounts. `Frame`'s one `ScrollView` is the only scroll area on every screen.
The header lies over it, and the content starts below the full header, so a
header change never moves the content or the scroll offset. The header turns
compact once the content has scrolled past the height it gives up, which
`ScreenHeader` reports as soon as it is measured, and full again 8px before
that on the way back. Page measurements live outside render state, so scrolling
never renders the page. Each screen keeps its full header height and the
height it gives up; returning restores them with its scroll offset, so compact
headers stay compact instead of growing on return.
The group screen's content is `GroupView`: on People, everyone else as
full-width rows of `MemberAvatar`, name and figure, settled people folded
behind `setBalancesExpanded`, ending with `AddPersonRow`; on Expenses,
`ExpenseList` with expenses and repayments newest first, under month
headings when they span more than one month, each led by its payer's avatar and faded when it leaves you out.
`YourRow`'s Settle up opens `settle` without a person, a page of its own
(`SettleUpPlan`): your payments of the plan, then everyone else's folded.
It is the only Settle up; `person` has none. Record there records a planned payment through
`recordSettlement` at once. Other payments are new entries on the Payment
tab of Add expense, the repayment form (`settlements`).
`AppUiState.trail` records the views a page was opened from, so Back, Cancel,
and saving return there, and history restores the trail with the view and the
person. Leaving a group is asked in place on its row in the groups list, then
opens the group and leaves it confirmed. `Frame` starts fresh screen openings
at the top, restoring saved positions when navigation depth decreases or
browser history is restored. The compact header jumps to the arriving screen's
position before the transition; in-place panels keep the same scroll key.
Before React replaces a screen, `Frame` snapshots its actual web scroll offset.
This also preserves a movement whose scroll event has not arrived yet; reading
after replacement would instead save the offset clamped by the new content.
Removing a member sets `AppUiState.removal`, which `RemovalToast` shows without
an Undo action until it is dismissed or times out. `GroupSettings` stays in the catalog as `settings`
without an entry point on screen. Appearance assets are served locally and
precached; their contents contribute to the service worker's release cache
key.

- Creating a group uses one form for group name and your name in it, with
  Create group and Back to groups actions. The app remembers the last name used
  as you on this installation in localStorage and prefills it when creating a
  group or joining as someone new. The name stays editable. The group opens on
  its group screen.
- The groups list shows `BrandMark` in place of a title. Join with a link
  opens a link field in `ScreenHeader`'s `underRow`, directly under its row;
  Open checks that it is an invite link (`parseInviteLink`) before opening the join screen
  with it. Invite recipients preview the group and choose an existing name,
  even when it is already taken on another device, or type their own in the
  last row as a new member. Invite links for a group already joined on this
  installation open that group directly, keeping the selected member. The
  invite entry route remains available for future native app handoff. A link
  that no longer works shows why and a field to try a different one.
- The invite sheet explains the link, offers Share link (Copy link where the
  device cannot share), shows the link to tap and copy, and puts Reset link… apart at its
  foot, which makes a new link after confirming,
  in the same place, that the old one will stop working.
- The groups list shows each group as a ruled row with its name, your balance
  (a tick when settled), and a bin that asks in place before
  leaving; left groups list with Rejoin. Offline captions name the blocked
  action. When joining or rejoining, names already taken by a current
  participant are marked Taken.
- Locally stored active groups show the preferred member's nonzero balance as
  a signed plain number, settled when it is zero, or choose who you are when
  unassigned. Summaries derive from the same projected snapshot, without
  additional storage reads or currency conversion. A placeholder list shows
  while local storage opens. Errors appear beside the row or button that
  caused them; background sync errors appear at the top of the page. Every
  control except a text field has a visible keyboard focus outline; fields
  show focus by their caret.
- The balances list everyone else with a balance or still active, settled
  people folded into one line, and end with an Add a person field that adds on
  blur without confirm/cancel controls; your own balance leads the list in
  `YourRow`. People without current records keep a blank amount.
  Person details show their avatar and the balance large with Owes, Gets back,
  Settled, or No expenses yet. They rename inline and remove someone else
  immediately. Which member is you changes only by leaving the group and
  rejoining as them; the client has no action for `preference.set`, which the
  server still accepts from older queued commands.
  `memberBreakdown` in `model/breakdown.ts` lists the expenses and repayments
  behind a balance, adding up exactly to it. An avatar's green dot shows
  someone online; person details spell out online, offline, or unused;
  multiple tabs count once.
- Forms are pages with keyboard-aware scrolling on every device. Member
  editing is allowed on the group screen and in person details.
- Settle up shows the payments in `planTransfers` (`src/domain/settlements.ts`)
  that involve one person. The plan has the fewest payments: it splits nonzero
  balances into as many zero-sum sets as possible with a bitmask search for up
  to 14 people, and settles each set greedily; larger groups use the greedy
  plan alone. The repayment form lists earlier repayments. Its Paid by
  and Paid to rows use the expense editor's member choice, with Cancel, Record
  or Save, and Delete for an existing repayment in the header. Member changes
  dispatch the same prepareRepayment action as other callers.
  A new entry's `EntrySwitch` dispatches `switchEntryKind`, which replaces
  `expense` with `settlements` or back without a history entry. Both drafts
  stay in UI state; `entryStart` marks them as one entry and keeps the sheet
  presentation the entry opened with.
  The expense editor has Cancel and Delete in the header and Save in the
  shared pinned footer, a large amount and description that shrink as the
  split scrolls, Paid by opening the names in
  place, then the split, always in full: a bar of each person's share in their avatar
  tint, and one row per person with − and + side by side for whole shares (−
  only above one share or on a fixed amount), an amount that can be fixed in
  place, and a checkbox at the end.
  `ExpenseDraft.parts` retains each person's whole shares or typed fixed amount
  independently. Per-person actions increase or decrease shares, include or
  exclude a person, and fix or clear an amount; the catalog protects the last
  person sharing the remainder. The preview uses the shared allocator,
  including the rounding burden with the edited expense excluded. Mixed
  weights and fixed amounts survive reopening and saving. Removal excludes an
  expense from balances while retaining it for future restoration. The SDK and
  server share the same money and command rules.

Browser app replicas use IndexedDB; the installation credential and last group
are retained in localStorage. Losing that credential loses this installation's
access. On a fresh installation, use a current invite link to join each group
again.

All of an installation's replicas live in one document, which every local
operation reads, validates, and rewrites whole. `test/storageBudget.test.ts`
keeps that affordable: for 12 groups of 40 members with notices and a queued
offline session, the document must stay under 128 KiB (88 KiB today), local
operations under 20 ms each (2 to 3 ms on a development machine), and each
operation within a fixed number of storage round trips. Expenses will grow the
document; when a budget fails, split storage per group rather than raising it
blindly.

After an online visit has cached the app shell, `/app` can reload without a
connection. The service worker caches public entry HTML and build assets only;
API responses and invite previews are not cached. Saved ledger replicas stay in
IndexedDB, and supported edits queue through the SDK. Startup restores those
replicas before refreshing in the background, so a stalled server does not
block opening a saved group. Other tabs on the same origin share the
installation and reread replicas through a BroadcastChannel.

Refresh keeps device connectivity distinct from server reachability. A request
that discovers an outage can disable SDK delivery while another refresh is
between listing groups and synchronizing one; that SDK offline result remains
transient and schedules another retry while the device itself stays online.

### Design system catalog

`/components` (or `:8081/components` under Expo) opens the catalog: a page
per token family (colors, typography, spacing, sizes and lines, motion,
icons), per component (usage, live examples, and props), per piece of app
chrome, and per screen. Screen pages run the real screen on the production
`AppController`, SDK, and group engine over an isolated memory transport
(`workbench/`), seeded with one fixed scenario. Add a page to
`catalog/foundations.tsx`, `catalog/components.tsx`, or `catalog/screens.tsx`
when a token or component is added; every color and type step must have a
described role there, or the catalog does not typecheck. The Worker serves
this route only when `ENABLE_DEBUG_INSPECTION` is true.

## App actions

Everything a person can do in the app is an app action
([ADR 0016](./adr/0016-dispatch-app-actions-through-one-caller-agnostic-catalog.md)).
Actions are declared per group in `apps/client/src/model/actions/` (`ui.ts`,
`ledger.ts`, `access.ts`) with `defineAction` and the shared requirement
checks in `define.ts`; `apps/client/src/model/actions.ts` assembles the
catalog. `createDispatcher(controller)` returns one caller-agnostic surface:

- `dispatch(name, input, { confirmed, origin })` checks preconditions (online,
  reachable, open group) and validates input with the action's zod schema, in
  the same order as `availability`, and returns an `Outcome`: `done`,
  `needs_confirmation` with a message, or `failed` with an error code. It
  never throws.
- `dispatchJson(name, json)` does the same for callers holding only names and
  JSON, such as RPC or an assistant.
- `describe()` lists every action with its description, preconditions,
  group, current availability, whether it needs confirmation, an example
  input, and a JSON Schema.
- `inputOptions(source)` resolves state-backed choices and suggestions for any
  caller.
- `availability(name, input?)` checks current state and platform support
  without running anything; with input, it also validates the proposed values.
  Unavailable results include a short reason and the same failure code dispatch
  enforces. This is a local preflight, not a guarantee of server success.
  `test/actionModel.test.ts` checks this for generated sequences of every
  action, some dispatched twice or alongside another before the first
  finishes, as a double click would: dispatch fails exactly when and why
  availability said when it was called, available actions fail only for
  server decisions about someone else's group, nothing stays running, and
  every view keeps the group it shows.
- `stateActionMap()` returns the live state/action map.
- `executions.snapshot()` and `executions.subscribe()` expose shared pending
  work.
- `observe(listener)` reports each dispatch with its origin and status.

Actions that need approval (replacing the invite link and leaving) return `needs_confirmation` until called
with `confirmed: true`; each caller obtains approval its own way. The UI uses
`useActionCall()`. Navigation, form drafts, member editors, join choices,
visibility toggles, and copy/share also use the catalog. `showGroups` returns
to the group list; `showSettings`, `showInvite`, and related actions open the
same views from any caller. `changeDraft` updates a named field without saving;
submission actions consume the shared draft. `ui.snapshot()` and
`ui.subscribe()` expose the shared screen state, and `state()` includes it.
`confirmAction` and `cancelConfirmation` resolve a pending request by id.
Every screen changes data only through actions; startup, background refresh,
and online tracking stay on the controller.

`model/workflow.ts` defines the local view/phase state machine and pure
transitions. The catalog declares each workflow intent and uses the same rules
for availability and execution. Shared checking, creating, joining, and saving
phases work across callers; repeated submissions are blocked, failed requests
retain their draft, and obsolete invite responses are ignored. Direct ledger
operations still work from any view and can queue offline. No state-machine
library is required.

Pending action executions are observable and shared across callers. Each
action declares the locks it `holds` while running and the locks it
`waitsFor`, so direct mutations and draft submissions use the same guards.
Member saves protect the editor and target while unrelated ledger edits remain
available, including offline; navigation always waits for a running member
save, and other workflow steps wait for a navigation still loading its group.
Locks release after success or failure. A panel or member editor whose group
goes away, for example because another tab left it, returns to the groups
list, and a leave that finishes while another step runs leaves the view to
that step. `stateActionMap()` exposes the current workflow, evaluated
completion edges, action metadata and availability, and pending executions.
Devtools renders it in the Map tab; there is no separate transition table to
maintain.

`availability()` is the only thing that decides whether a control is enabled.
Screens disable a control when its action is unavailable or when that
control's own call is still running, through `useActionCall().can(name,
input)`; they add no busy rules of their own. A dependency a screen needs,
such as not choosing a member who is being removed, is declared on the action,
so devtools and every other caller see the same reason.

## Devtools

Open `/app?devtools` to switch on a development panel inside the app; the
choice is remembered on that device, and `?devtools=0` switches it off. A
`</>` button opens a panel with four tabs. The button and panel remain above
app dialogs and popups; devtools fields stay usable while a dialog is open.
Escape inside devtools closes its panel without closing the app dialog.

The tabs are:

- **Map** shows the current workflow, completion transitions, action
  availability, requirements, input fields, and pending operations, generated
  from the catalog and transition evaluator.
- **Actions** calls any app action against the real open group, through the
  same dispatcher as the screens (origin `devtools`). Actions are grouped into
  **UI**, **Ledger changes**, and **Access & sync**, according to their main
  purpose; UI opens first. Member selectors default to another member when
  available and include you. Browse actions through these tabs, without a
  search field, secondary categories, or an All tab. Available actions come
  first; unavailable actions are faded at the bottom and remain selectable for
  inspection. Dispatch is disabled with a short reason until state and inputs
  permit the action; approval also rechecks the original pending action. Each
  action gets a form generated from its input schema: dropdowns for fixed
  options and for values that must be a member, group, or notice of this
  installation (labelled by name); text fields with suggestions where app
  state can help, such as the current invite link; plain text, number, and
  switch fields otherwise; and a kind dropdown for inputs with variants. The
  JSON it sends is shown below the form. A confirmation shows its message with
  Approve and Cancel.
- **Log** lists every dispatch from any caller, with its origin (`ui`,
  `devtools`, `history`), result, and time, collected from when the app
  opened. It includes action UUIDs, durations and workflow changes alongside
  SDK command, request, and outcome diagnostics.
- **State** shows the connection, groups, open group, and UI drafts and view as
  the action layer sees them, including the workflow phase and request id.
  Invite credentials are omitted from this display.

Devtools run in Expo development and in builds served by a Worker with
`ENABLE_DEBUG_INSPECTION` enabled, as `npm run dev` does; the app asks
`GET /debug/status`, which answers only then. Production never enables them,
and every build is identical, so no build setting can switch them on.

To try several devices by hand, open `/app` in separate browser profiles or
a private window; tabs in one profile share an installation. Compare their
devtools Log request IDs, and read the server's state with
`GET /debug/groups/{groupId}`.

## Diagnostics

Every SDK request carries an `x-request-id` header, and the Worker writes one
JSON log line per request under that id, echoing it in the response: route,
status, duration, error code, identity and group ids, and for synchronization
the known and new revision and each command's id, type, status, and reason.
Lines never contain names, tokens, credentials, or request bodies.
`LOG_REQUESTS` switches them off (tests do); deployed Workers keep them on,
and Workers Logs (`observability` in `wrangler.jsonc`) retains them. See
[operations](./operations.md#monitoring). Uncaught browser errors
and rejections are sent to `POST /client-errors` as their type, stack frames
and path, never their message, and logged as `client_error` lines.

The app's dispatcher keeps the last 100 dispatches and SDK request events from
the moment it starts, in every build. Devtools show them, and their **Copy
diagnostics** action copies them as a report for
support: app and connection state, this installation's identity id, group ids
with their outboxes and notices as ids and codes, recent actions with
invocation ids and failure codes, and requests with their request ids. Search
the Worker logs for those request ids to see what the server decided.

`observeDiagnostics` is available on the SDK and the dispatcher. Request IDs
match HTTP observer IDs; offline command attribution survives local reload
until acknowledgment. Observer failures cannot change operation results.
Diagnostics contain IDs and outcome codes, with credentials, invite links and
draft inputs excluded.

## Synchronization contract

`POST /groups/{groupId}/sync` receives the client's last confirmed revision and
its ordered outbox. Each command has a stable client-generated id. The server
processes the batch in order and returns an immutable outcome for every command
plus a complete authoritative snapshot whenever state may differ
([ADR 0003](./adr/0003-synchronize-commands-and-full-snapshots.md)).

The client retains its outbox when transport fails. Edits made while the server
is unreachable resolve with the queued local state, as they would offline;
only server rejections report a failure. Leaving can start only online, but
once queued it is not undone by a lost response: the group shows as left and
the leave is delivered on reconnect. If the server applied a command but the
response was lost, retrying the same command id returns the stored outcome
without applying the change twice. Concurrent intent conflicts are returned as
`superseded` or `rejected`; the SDK replaces its confirmed snapshot and
preserves those outcomes as local notices.

Joining or rejoining a group first delivers its queued commands, so a leave
whose response was lost reaches the server before the rejoin. Rejoining keeps
unreviewed notices. Once a synchronized snapshot shows this identity's access
is active, the SDK drops any join it was still retrying.

Each local operation's last write also returns the replica it produced, so an
operation that fails to save has changed nothing and one that saved is never
reported as failed. Once a command or retry is in the outbox, its call has
succeeded: if delivery then finds the server unreachable or storage failing,
the next synchronization delivers it, and a storage failure is reported like
a failed background synchronization. An outcome becomes a notice only through
the update that removes its command from the outbox, so another tab's late
response cannot bring back a notice already retried or dismissed. A join
retried after a lost request carries the newest link, since the old one may
have been replaced meanwhile.

A successful link replacement shows its new link locally even if the device
goes offline before the follow-up synchronization.

`test/syncConvergence.test.ts` checks this contract with generated scenarios:
three devices, each with two tabs sharing one installation's storage, work in
two groups, one of which a device joins through its link. They go offline,
reload, lose requests or responses, fail to read or save local storage, list
their groups, and issue every command, join, leave, rejoin, notice retry and
dismissal, some of them concurrently. Realtime announcements reach every tab
and start background synchronization while steps run. After everyone
reconnects, each device must match the server snapshot of every group it can
access and list exactly those groups, and every queued command must have
exactly one stored outcome and one audit event per revision. Unresolved
rejections must still be visible as notices, resolved ones must never return,
and background synchronization may fail only from injected faults. A failure
prints the shortest failing sequence of steps. Add new commands to its
`commandArbitrary`, and add sequences that once failed to its `examples`.
`test/groupCommandRules.test.ts` lists the outcome of every command rule as a
table.

## Group lists

`GET /identity/groups` lists the groups an identity can access, active ones
first, marking those it left. The list comes from a D1 index derived from group
snapshots: the Worker refreshes an identity's row whenever it creates, joins,
or receives a snapshot of a group, writing only when something changed. Each
group's Durable Object stays authoritative, so a rename by someone else
appears in your list after you next synchronize that group, which realtime
announcements trigger. The SDK's `listGroups()` merges the list with its local
replicas and caches it for offline use; `syncGroup` fetches a group that has no
local replica. Groups an identity left stop synchronizing; `refreshGroup`
fetches one explicitly, for example to choose a member before rejoining. See
[ADR 0010](./adr/0010-derive-group-lists-from-snapshots.md).

## Invite links

Every group has exactly one current invite link, shared as `{app}/j#{code}`
with a 12-character code of letters and digits (ADR 0024). The client generates
the code before creation or regeneration so retries reuse it. The D1
`invite_codes` table maps each code's hash to its group, written by
`InviteIndex.claim` before the group stores the code and kept after
replacement, so `POST /invites/preview` can find the group from the code alone
and still report a replaced link; a code already opening another group is
refused with 409. Groups created before keep their
`{app}/join/{groupId}#{token}` link and 43-character token until it is
replaced. The server retains the current token in
the authoritative group snapshot and its hash for redemption checks. Every
participant receives the same usable link in authenticated creation, join,
and synchronization responses, and caches it with the group for offline
sharing. Regeneration replaces the link for everyone through normal
synchronization; links never expire with time. There is no standalone revoke
action. Public previews, audit history, and SDK diagnostic logs omit tokens.

`PUT /groups/{groupId}/invite` replaces this single resource and returns 200
with current metadata. A retry reuses the client-generated invite id and token;
retrying an older replacement never overwrites a newer link. The SDK exposes
this as `regenerateInvite(groupId)`.

`POST /groups` requires `invite: { invite_id, token }` alongside the group id,
group name, and creator member name. It creates the group, member, access
grant, and invite in one transaction and returns public invite metadata. The
sync SDK generates and saves the token before sending the request, then makes
the link available through `projected_snapshot.invite.token`; callers supply
only the group and member names. A retry returns the original creation result
without replacing a newer invite.

A new identity previews the group with the token, then joins with it and
either an existing member or a new one. An identity that left rejoins without
a link. Regenerating a link never removes access it already granted. See
[ADR 0015](./adr/0015-share-the-current-invite-through-group-snapshots.md).

## Realtime announcements

`GET /groups/{groupId}/realtime` upgrades to a WebSocket. Because browsers
cannot set headers on WebSockets, the client offers two subprotocols:
`splitnext.v1` and `splitnext.auth.v1.<device secret>`. The server selects
`splitnext.v1`, rejects identities that lack access or have left the group,
and closes a subscription with code 4403 when its identity leaves.

The revision message is `{ "type": "revision", "revision": n }`, sent on
connect and after every applied change. It is a hint, not state: the SDK
synchronizes through the normal snapshot path when the announced revision is
newer than its confirmed one. The announcement on connect makes every
reconnect a catch-up, so missed, duplicate, or reordered messages are
harmless. Synchronizations are serialized per group, so a burst of
announcements costs at most one extra request. See
[ADR 0008](./adr/0008-announce-revisions-over-hibernatable-websockets.md).

Separate `{ "type": "presence", "identity_ids": [...] }` messages identify
connected participants, deduplicating their tabs. The SDK exposes the current
roster through `client.presence(groupId)` and `on_presence_change`; a
disconnected client returns `null` for unknown presence. These updates do not
advance revisions or write snapshots or audit history. Abrupt network loss is
reflected when the server detects the disconnect.

## Client SDK

The low-level transport validates shared request and response contracts. The
stateful client owns identity initialization, confirmed snapshots, optimistic
projections, ordered outboxes, reconciliation, and conflict notices. An
optional observer receives one credential-redacted event stream whose stable
request identifiers correlate requests with responses or network failures,
and realtime connection phases with their messages:

```ts
import {
  MemoryClientStorage,
  SplitnextClient,
  SplitnextSyncClient,
} from './src/client';

const api = new SplitnextClient({ baseUrl: 'https://api.example.com' });
const client = new SplitnextSyncClient({
  api,
  device_secret: deviceSecret,
  storage: new MemoryClientStorage(),
  on_background_sync: (replica) => console.log(replica.revision),
});

await client.initializeIdentity();
const group = await client.createGroup({
  name: 'Berlin flat',
  creator_member_name: 'Santi',
});

client.setOnline(false);
await client.submit(group.group_id, {
  type: 'member.create',
  payload: { display_name: 'Robin' },
});
client.setOnline(true);
await client.syncGroup(group.group_id);

// Receive other devices' changes as they happen.
client.watchGroup(group.group_id);
```

Every group command goes through `submit(groupId, intent)`. An intent is the
command without its identifiers; omitted preconditions, such as the name a
rename expects to replace, default to what the local projection shows. The app
controller and app actions use the same path. Each command is one file in
`src/domain/commands/` holding its schema, the rule the server and every
client projection apply, its target, intent completion, retry intent, and
audit change. A new command is that file, its
entries in `groupCommandSchema`, `registered`, and `groupCommandTypes`, its
notice wording, and one app action; the registry's type rejects a missing or
mismatched entry, and the notice wording is an exhaustive switch. Each command
keeps one name everywhere: the `groupCommandTypes` key, such as
`removeMember`, names its app action, and its value, such as
`member.remove`, is the wire type.

`MemoryClientStorage` is useful for tests. `IndexedDbClientStorage` is the
atomic browser adapter used by the app. React Native can provide a SQLite
adapter at the same opaque storage seam.

Realtime connections go through the same kind of seam: `browserWebSocket` is
the default `RealtimeSocketFactory`, and tests or other platforms can supply
their own.

The client persistence module validates its versioned document and serializes
updates so concurrent client instances and in-flight synchronization cannot
discard newly queued intent. Startup upgrades saved pre-shared-invite
documents automatically while retaining identities, pending edits, and
retries. A device without the saved link token needs one connection to fetch
its group's current snapshot for that upgrade; failed attempts preserve the
original data.

The SDK owns notice retries through `retryNotice(groupId, commandId)`. It
creates fresh command identifiers and rename preconditions from the current
projection, retaining that intent and retiring the old notice in one atomic
storage update. Ordinary retries work offline; retrying a leave must start
online. The app uses this SDK operation.

`SplitnextSyncClient.installationState(groupIds)` returns group summaries,
notice counts, and requested replicas from one local storage read. The app
uses it to publish consistent state without reparsing the entire installation
once per group. Pending responses reread current storage before publication so
newer local work takes precedence.

SDK failures distinguish network, server, protocol, storage and offline causes
through `clientErrorKind(error)`. Cached identity and queued-command fallback
apply only to `SplitnextNetworkError`. Invalid server replies are observable
as `protocol_error` in SDK transport diagnostics; storage and programming
failures are surfaced rather than marked offline.

HTTP and memory transports run the same contract suite for input validation,
access and invite failures, replacement, directory discovery, idempotency and
lost sync responses. Failure status mapping is shared with Worker routes;
memory transports keep independent device identities over the same isolated
server state.

## Storage seams

- D1 stores global access identities and device credentials.
- `DurableObjectGroupRepository` transactionally persists current group state,
  audit events, command outcomes, and join outcomes in normalized SQLite tables
  inside that group's Durable Object.
- `MemoryGroupRepository` runs the same group engine without Cloudflare and is
  used for fast tests with the same commit and rollback behavior.
- Client storage is accessed only through `ClientStorageAdapter`.

`AuditHistory` validates action-specific before/after state, captures actor
attribution, and reads events in durable order. It remains internal until a
future history or recovery slice exposes product behavior. Protected Hono
routes share one authenticated-request module for credential parsing, device
authentication, identity availability, and consistent unauthorized responses.

In local development, debug-only inspection routes read current server state.
`GET /debug/groups` lists groups represented in the D1 identity-group index;
`GET /debug/groups/{groupId}` reads one group's Durable Object state, including
its realtime subscribers; and `GET /debug/identity-directory` lists identities
and devices. These routes return 404 unless `ENABLE_DEBUG_INSPECTION` is
enabled.

The pure command transition rules are shared by the server and the optimistic
client projection. Cloudflare storage and client-local persistence remain
separate implementations.

Shared snapshot selectors in `src/domain/selectors.ts` define active members,
joined participants, preferred members, and invite-preview choices for the
server, SDK, and app. Display ordering and presence markers live in the app
model; devtools input choices also live in the model.

## HTTP surface

- `GET /health`
- `GET /ready`
- `POST /identities/anonymous`
- `GET /identity`
- `GET /identity/groups`
- `POST /groups`
- `POST /groups/{groupId}/join`
- `PUT /groups/{groupId}/invite`
- `POST /groups/{groupId}/invite/preview`
- `POST /groups/{groupId}/sync`
- `GET /groups/{groupId}/realtime` (WebSocket)
- `GET /openapi.json`
- `GET /docs`

Debug-only routes, hidden unless `ENABLE_DEBUG_INSPECTION` is enabled:

- `GET /debug/status`
- `GET /debug/identity-directory`
- `GET /debug/groups`
- `GET /debug/groups/{groupId}`

Repayments are explicit versioned settlement records in the group snapshot. They use the same durable outbox and command rules as expenses, contribute only to balances, and retain both member references even when removed. Settle up derives the fewest deterministic transfers from the net balances and provides a catalog-backed review form.

Settlement edits preserve the version opened by the editor. Removal and restoration retain the recorded amount and both member references, following the expense command lifecycle.

Activity is read through GET /groups/{groupId}/activity after group authorization. The SDK caches validated history independently of snapshots and preserves the newest complete sequence when requests race. The Activity panel refreshes on group revisions, excludes preferred-member selection, and offers restoration for removed monetary records.

Undo sends the ordinary opposite command, which `inverseIntent` (`src/domain/reversals.ts`) derives from an audit event: removing what it added or restored, restoring what it removed, and renaming or editing back with the name or record version the event left as the precondition. The resulting events are ordinary ones, so undoing an undo is Undo or Restore on the newer entry (ADR 0026). `undoProblem` decides whether Activity offers Undo: the event must be the latest for its target and the target must still match it. Unrelated state changes do not affect eligibility. The server still accepts `change.undo` from older queued commands, and existing `change.undone` events stay in history.

Group renames compare their affected state and the latest audit event for that target, including intervening changes that returned to an earlier value. Member additions, renames, removals, restorations, and their reversals compare the member's current state and latest audit event the same way; undoing an addition is refused with `undo_member_referenced` once expenses or repayments name the member. Group creation, access changes and invite replacement have no reversal.

The Activity count refreshes canonical Activity for the open group on each new revision while connected (`useActivityFeed`). It counts events from other identities that move balances after the installation's seen sequence for that group, plus the replica's conflict notices; Activity still tags every new visible event. `AppUiState.activitySeen` keeps seen sequences per group in localStorage through a `SeenStorage` adapter; the first Activity read for a group sets the baseline, so existing history never counts as new. Opening `ActivityPanel` dispatches `markActivitySeen` to advance it, and again as entries arrive while it is open; new tags come from the seen sequence on arrival. Conflict notices are reviewed in Activity's Needs your review block, and affected expenses and repayments show a dot; nothing else shows review status. Sync errors and outbox indicators stay independent.

Activity entries offer a compact accessible record action for expenses, repayments,
and members only when the existing navigation action is available. Back or Cancel
returns to Activity. Referenced names and expense descriptions are emphasized using
structured text segments, preserving literal punctuation and flat text labels.
Unavailable Undo actions have no passive explanation; safe reversal checks, failed
action errors, and actionable conflict review remain.
