# Splitnext product specification

This document records the product behavior agreed during design discussions.
It is the durable source for what Splitnext should become. The
[README](../README.md) describes what exists today, while
[architecture decisions](./adr/) explain why the important technical choices
were made.

## Status and scope

The local device testing lab provides persistent isolated environments, real app
installations, shared frontend/API/CLI controls, independent device and server
network/process conditions, authoritative and local inspectors, structured D1/DO
edits, coordinated checkpoints, saved steps and bounded waits. It is a developer
tool with local test data; native packaging and deterministic simulation remain
deferred. Its usage and operational limits are in [the lab guide](./agents/device-lab.md).

The current MVP establishes identities, groups, ledger members, offline
synchronization, realtime revision announcements, invite links, and
expenses, repayments, Activity, safe undo and an Activity count.
Group recovery remains accepted future behavior. Account sign-in is not planned.

## First user-facing app beta

The first app beta exposes the existing groups, ledger members, and invitations
to friends traveling together. Anyone can create a group without a beta access
gate. Ship the responsive web app, public homepage, and invite join flow first;
native releases follow. Native runtime adapters and shared screens are being
prepared; device acceptance and distribution remain separate gates. Expense entry and balances are now
available, together with repayments, cached Activity, safe undo and an
Activity count. The homepage links to the privacy policy at `/privacy`, the
beta terms at `/terms`, and the support email.

Returning visitors reopen their last active group. Creation uses one view with
group name and the creator's ledger member name,
with one submission and a Back to groups action. Prefill Your name from the
last active preferred member name used on this
installation, saved in localStorage. The default stays editable and survives
reloads and leaving groups. Creating, joining, selecting a different member,
or renaming the current preferred member updates this local default.
Use the same default in the name field when joining or rejoining as someone new.
After creation, open the group screen. Its People section ends with one row
for adding a person and Invite, a labeled button at its end, since adding names
and sending people the link go together. While a name is typed, the row takes a
person row's shape: an avatar grows in where the plus was, showing the name's
initials in the tint the person will get, and the name lines up with the names
above; Add takes Invite's place while there is a name. The groups list shows
each group's name and your balance in it. Invite opens a sheet: a line saying
that anyone with the link can join, see the expenses and add their own, picking
their name from the people list; Share link as its main button where the device
can share, Copy link otherwise; the link in the monospaced face, without
https://, on one line that never wraps, smaller where it would not fit, which
tapping highlights and copies with https://, then shows Copied below; and, apart
at the foot, Reset link…, which asks first and makes a new link.
Share also sends the link with https://, and the join field accepts it either
way.
Regenerate first asks for
confirmation in the same place, explaining that it creates a new link and the
old link will stop working while everyone already in the group keeps their
access, with Cancel and Regenerate. Creating a link does not imply anyone has joined.

Follow the agreed prototype (`docs/design-alternatives/round-5.html`, “Ledger,
calmer”): ink on warm paper, barely rounded black actions, flat full-width
rows ruled by hairlines instead of cards, large titles, and progressive
disclosure, each screen answering one question and leaving detail to the next
tap. Every screen's title is 32px. The header has two states, full and
compact, and changes between them at once in one short movement: compact once
the content has scrolled past the height the header gives up, full again on the
way back. Compact keeps only the first row, with the screen's name small in its
middle, which returns to the top, and a hairline below. The header lies over the
content, which scrolls with the finger and never moves when the header changes. Fields are bare
text over an ink underline and show focus by their caret. Changing screens
moves as the prototype does: parts shown on both screens fly from one place to
the other and change shape on the way (a group's name becomes its title, a
person's row becomes their page, and a balance figure flies from a row to
the page it opens),
while the rest fades and slides 28px, forward when going deeper and back when
returning. Add expense opens the new expense as a full-screen sheet that
rises over the group screen, which stays put and dims; Cancel or Save drops
it back down. Panels that open in place, such as the join field and who paid,
grow down into place and shrink away when closed. A tap outside an open
dropdown (who paid or a leave confirmation) closes it, and still reaches
whatever was tapped; its own button still toggles it. Dropdowns stay open
while scrolling. Renaming the group or a member, adding a person,
and the join field are edited in place: nothing dims, the screen's pinned main
action steps aside until the edit ends, and a tap anywhere else ends the edit
(saving a name) and reaches nothing under it. The keyboard's key finishes the
edit; while Add a person has text, an Add button at the row's end does what
Enter does. The split bar's
shares ease to their new width. Reduced motion shows every change at once.
Long group names, a group's title, names in the balances and a person's
title, and expense names in the list, a breakdown, and the expense editor take
up to two lines, then end in an ellipsis; the editor shows the whole
description while it is being edited, and Enter saves it. Avoid repeated explanatory text, duplicate actions, unsupported controls, and rename
save actions before a name changes. Use precise control labels rather than
static explanatory paragraphs in app screens. Payer and recipient labels stay
on one line; long selected names truncate before squeezing those labels. Keep access-recovery
details in the product documentation and the current beta scope on the homepage. Keep URL handling
for public entry points and browser navigation. While offline, or while the
server cannot be reached, show a thin, neutral strip above the header in
every view. It stays outside the scrolling content, showing Offline or
Can’t reach splitnext and the number of changes saved here. Tapping it opens
connection details with that status and Retry when the network is available.
Close the details and hide the strip on reconnect. Background connection failures do not show a second banner;
keep failures of actions requiring a connection beside those actions, and
keep storage, protocol, and other background errors visible.
Keep rejected/superseded changes for review as described below. Add expense is
the primary group action and does not require invitation acceptance. See
[the app plan](./app-product-plan.md) for product direction.

Your own row leads the people list, drawn like the others but on the tint
that marks you, a little larger: your avatar, your name with "you", under it
You owe, You get back or You're settled (or No expenses yet before anything
names you), your balance, and Settle up on a line under it while a payment
of the group's plan involves you. It opens your details. The header above
it holds only the group's name.

The People section then lists everyone else with their balance, from most negative to
most positive (owing first, then owed), then people in no current expense or
repayment yet. Each row is your avatar-sized initials, the name on up to two
lines, and the signed figure; there are no balance bars, the figure's colour
says which way it goes. People who are settled fold into one line, their
avatars and N settled, which shows them when tapped. A last + Add a person row
follows. Typing a name there and pressing
Enter or Done adds the person without a confirm step and clears the field,
which keeps focus so the next name can follow; leaving the field also adds
what was typed, and Enter on an empty field finishes. An empty draft is
discarded, and a failed add keeps the draft
with inline feedback. Removing someone happens from their details only.
The avatar of someone online carries a green dot when at least one
identity selecting the name is connected. Person
details spell it out, such as Online · taken on 2 devices or Not taken on any
device. This follows current preferred-member choices, not a permanent
ownership or historical attendance record. Multiple tabs for one identity count
once.

Tapping a person opens their details: back to the group, their avatar and
their name large with "you" when it is you, a pencil that edits the name in place (committing on
leaving the field or Enter; an empty name restores the saved name). Below the
name: their presence. There is no way to make someone else you from their
details: changing who you are on this device means leaving the group and
rejoining as that member, who may already be taken on another device. Then their
balance as a large bold figure, labelled Owes, Gets back, Settled for a numeric zero, or
No expenses yet when no current expense or repayment names them. Settle up is
pinned at the foot while they are in a payment of the group's plan. The
outlined Remove appears only while no expense or repayment has named them,
removed ones included; otherwise the details offer no way to take them out
and say nothing about it. Your own member never offers Remove, in their
details or their row. Remove is immediate, without a confirmation. A toast names the person, without Undo, and
Activity can restore them later. A hidden member who has a
balance again, such as from an offline change, stays in the balances marked
removed, with Restore in their details. Below, the details count and list every current
expense and repayment behind the balance, one row each with its title and what
it did to the balance, newest first, and end with a Balance row under an ink
rule; the rows add up exactly to it.

Every app screen is a page on every device: a header with a text back action
named after where it goes (such as ‹ Groups) or Cancel, actions at its end such
as Activity, Delete, or Save, the large title, and at most one main action, a
full-width black button pinned at the foot of the screen. Nothing opens as a
sheet over the page. Fields suit phone keyboards: no browser autofill, names
start each word with a capital, and the expense's amount offers Next to the
description until the expense can be saved, then Done. Keep draft fields mounted when the keyboard
changes the visible height, allow scrolling above it, and support keyboard
Next/Done actions. Forms fill the visible area above the keyboard, including
when the browser pans to the focused field, without leaving a blank gap.
Back and Cancel leave unsaved edits unapplied.

Pending member saves protect their draft and target across UI, devtools, and
other callers. While saving, prevent repeated saves, changing or closing that
editor, navigation that discards it, and competing mutations of that member.
Unrelated ledger edits remain available. Success or failure releases the
protection; failures retain the draft. Devtools includes a live state/actions
map derived from the same workflow and catalog used for dispatch.

Confirmations apply to the group and navigation context in which they were
requested. Later navigation takes precedence over a completed leave. Connection
events update immediately during pending requests. Only connection failures use
offline fallback; protocol, server and storage failures stay visible with saved
intent retained. Background refreshes share pending work and back off retries.
Devtools traces connect action invocation, workflow changes, queued commands,
requests and outcomes without logging credentials, invite links or draft inputs.

## Agreed feature port from the earlier app

These decisions extend the accepted product behavior. Appearance, group summaries,
repayments, Activity, safe undo and the Activity count are implemented. The
earlier app is a feature reference; this repository's existing decisions
continue to govern identity, invitations, member removal, money, and sync.

### Appearance

Light appearance is near-black ink (`#141413`) on warm paper
(`#F6F5F1`), muted text `#5C5B56`, and hairline rules `#DDDBD3`. Body text and
titles use Instrument Sans; amounts and invite links use Geist Mono. Actions
are barely rounded (8px, 6px for compact ones and chips): the main one is a
black block with paper text, grey (`#DDDBD3`) while it cannot be pressed; secondary ones are outlined in ink; minor ones
are underlined text. Green figures and bars (`#00683D`, `#3DB07C`) mean
someone gets money back, orange (`#9C3A11`, `#DF7752`) means someone owes
it, and a brighter orange (`#CF6139`) marks the Activity count, new Activity
entries, and changes waiting for review. Each person appears as an avatar:
up to two initials, ink on one of eight soft tints chosen by their place in
the group, so they keep one colour everywhere, with a green dot while a device
that took their name is online. Surfaces stay flat: rows run the column's
width, separated by hairlines, never boxed inside one another.

The app follows the device's appearance. Dark turns the same design over:
paper-white ink (`#F1EFE8`) on a warm near-black page (`#151513`), with green
(`#5CCF95`) and orange (`#F2906A`) figures brightened to read on it, and each
person's avatar tint a deeper version of the same hue so everyone keeps their
colour. Every text and fill meets WCAG AA contrast in both. There is no
in-app theme setting; the device decides.

### Screens and navigation

Follow the agreed prototype. App screens use one narrow column on every
device.

The groups list has Join with a link in its first row, then the split-S mark,
in ink with paper lines, with splitnext beside it at title size, where other
screens have their large title: as tall and shrinking the same way as the page
scrolls, with no Your groups title. Join with a link opens a compact link field with an arrow button (Open) directly under
that row, above the mark; a link that is not an invite says so there, and a
valid one opens the join screen. Each group is a ruled row with its name on up
to two lines, your balance (a green tick when settled, choose who you are when
unassigned), changes waiting or needing review when there are any, and a bin that asks in place before leaving the group on this
device. Show N groups you left lists them with Rejoin, and New group is
pinned at the foot. New group does not leave the list: it opens a drawer
upward from the button, just tall enough for New group with Cancel and two
compact labelled fields, Group name (focused) and Your name in this group, while the screen above
dims. The button becomes Create group, grey until both names are filled and
Creating… while it works, and stays above an on-screen keyboard while the
fields scroll. Your name starts as the last name used here, with
the names you go by in your other groups offered under it, each once, to use
with a tap. Cancel, Back, or a tap on the dimmed screen closes it and
discards the draft.
While the keyboard is open, keep Create group above it and let the drawer
content scroll. Connection failures keep both names and leave the error and
the action within reach, including on narrow screens.

The join screen shows the group's name large and Which one are you?, with one
ruled row per name (Taken when another device has it) and a last row whose
name is typed in place as someone new; Join as the chosen name is pinned at
the foot.

A group opens on one screen with people and expenses together. Its header has
‹ Groups and Activity (with a count of new
changes and changes to review), then the group's name with a pencil that
renames it in place. Below it, your row and every other person's
without a People heading, then Expenses with its count and search, in full, in
one page scroll. While the expenses start below the screen, their heading
floats at the foot above Add expense as an "Expenses N" button, which scrolls
them up to just under the compact header. Scrolled to by hand, it rides the
foot until it reaches its place, then turns into the heading there: it slides
to the left, its fill fades, and search comes in, in one short movement
whatever the scroll does meanwhile, and back once it is well below its place. People shows the balances; Expenses shows expenses and
recorded repayments newest first, each opening its editor. A list that spans
more than one month heads each month (with the year outside the current one);
a single month has no month heading. An expense row is the
payer's avatar, what it was for on up to two lines, its amount, and under it
what it did to your balance when that is not nothing; a row that names you
neither as a payer nor in the split is faded. Saving a new expense, or recording a
repayment, puts it first in the expense list. Add expense is pinned at the foot,
including before the first expense and after the last one is removed. An
unassigned installation is asked to tap its name in the balances.

Search sits beside the Expenses heading when the group has entries. It takes
the heading's place with a field and Involves you and Paid by you filters,
rises to just under the compact header, and stays there while the results
scroll under it; the results take at least a screen, so it can always rise. It finds every word typed in what an expense
was for, or in a repayment's sentence, ignoring case and accents, and ends the
results with their count and what they come to for you. Cancel, or Search
again, closes it and shows everything. Search opens the full expense list with the people summary above it.
Opening a group starts at the top with no search.

Settle up beside your balance opens the group's settle-up page: the payments
of the plan that involve you first, then everyone else's payments folded into
one line that shows them. Every payment reads the same in both lists, as who
pays whom (You pay Ben, Ben pays you, Cy pays Dan), then its amount and Record. When nothing is owed it says
Everyone is settled up. Record always records the plain amount, never the
grouped figure shown.

This is the only Settle up; a person's details have none. Partial and other payments are recorded from Add
expense's Payment tab. The repayment form is a page with Cancel in the header, with Delete beside it
for a recorded repayment, and Save at the foot. Match the expense editor: Cancel and Delete in the header, the same
large right-aligned formatted amount field and underline, with no title below
it. A new expense or repayment has an Expense | Payment switch in the
header, opposite Cancel, that swaps between the two forms in place like tabs.
The amount and who paid carry over; the description and split, and who was
paid, are kept for when you switch back. Each new entry starts afresh, and a
recorded expense or repayment has no switch.
Paid by and Paid to appear in separate labeled rows below the amount. Each
opens the same in-place member list as the expense editor's Paid by, and
changing either member preserves the amount. Long
names truncate within the available row width. Save is pinned at the
bottom, just like the expense editor's primary action. Enter in
the amount field submits when valid. Show a quiet caption saying whether it is
the full amount owed and that payment happened outside splitnext. Earlier
repayments stay in the group ledger. Selecting the same member on both sides
prevents recording or saving. Cancel and Record return to where the form was
opened, such as Settle up.

The expense editor has Cancel in the header, alongside Delete when changing a
recorded expense. Save stays pinned at the foot like the other main actions.
When editing a recorded expense, show Created and when it was recorded, or
Last updated and when it last changed, right-aligned above the amount, in
Activity's relative wording: just now or 5m ago today, otherwise its day and
time, such as yesterday, 14:05 or Monday, 09:30, in the device's locale and
time zone. New expense
drafts have no date label. Then show a large monospaced amount over an ink rule,
a plain number with no currency (ADR 0025), and what it was for (New expense) under it. Both
shrink as the split scrolls under them. The amount accepts digits and a
decimal dot or comma, displaying a dot and two fixed decimal places after each
keystroke. Keep the caret usable for insertion, replacement, and deletion.
Reject ambiguous or over-precise pasted amounts. Paid by (and a repayment's
Paid to) opens the names in place, each drawn like the closed choice: at the
row's end, the small avatar and the name, every name as wide as the widest,
so the avatars stand in a column and the names start in line with the
closed choice. The chosen person is left out, being on the closed choice;
you are on the same tint pill that marks your own row. Then the split, always shown in full: its caption
(28.20 each for an equal split, or 5 people for a custom one), a bar of each
person's share in their avatar's tint, and one row per person,
their avatar, the name with "you", − and + side by side for their shares,
their amount, and at the end a checkbox for whether they share it, which
always stays. − shows once they have more than one share or a fixed amount
and takes a share away; on a fixed amount it leaves them out. + shows
while it changes the split: on a fixed amount, or when more than one person
divides by shares; on a fixed amount it returns them to the nearest whole
shares. Tapping an amount fixes it in place, in a field formatted like the
expense's own amount (two fixed decimals, a dot or comma for the point) with
the shown share selected; everybody else divides the
remainder by their shares, and clearing it restores one share. Without a
positive total each row shows only its checkbox, without +, an amount, or −;
they appear once a valid amount is entered. Excluded people stay in place, faded, with
an empty checkbox and no amount. Keep one person sharing the
remainder. Preserve both fixed amounts and weights when reopening and saving
an expense. Invalid precision or amounts above the total retain their input,
say so under the split, and prevent saving. Save remains unavailable until
the required fields are filled. Expense rows have no inline remove action.

Activity is one chronological list grouped by day, without filters, below a
Needs your review block (see Conflict-notice experience). Section headings stay
at the top while their entries scroll beneath them, until the next section
takes their place. The scroll divider sits below the pinned section heading,
including Needs your review, rather than below the Activity title; it is hidden
at the top of the list and on headings that are not pinned. Each entry names who
did what, with its detail in the monospaced face, an orange mark when it is
new, and Undo or, for removals, Restore where safe.

Details, forms and Activity are pages with Back to where they were opened.
Every sheet looks and moves the same: on phones it rises from the foot over a
page that dims and falls back on closing, as New group's drawer does, on wide
screens it fades in and out in the middle, and its title row has
the title and Close (Cancel where closing drops a start);
Every row's rule spans the page's column, the same in every list, and the
header, the page and the footer share one column, whether or not the browser
shows a scrollbar.
a confirmation leaves Close out, since its own Cancel closes it. On iOS and
Android every sheet is the system's own, with its grabber and swipe to
dismiss: drawers, New group and confirmations, including Leave on the groups
list, fit what they hold; Settle up opens at half the screen over the group;
and the expense and repayment editors open tall over the screen they came
from. A sheet that is saving comes back up when swiped away. The invite
sheet closes with Close, a tap above it, or browser Back. Every
screen, and the invite sheet, is in browser
Back/Forward history, and repayment drafts survive screen changes.
Opening a view afresh starts at the top with its header expanded, including
reopening a member, Activity, or a new or recorded expense. Back, Cancel, and
saving restore the position in the view they return to. Browser Back/Forward
restores the visited view's position in either direction. Opening or closing
an in-place panel, such as the invite link, keeps the current scroll position.

### Group summaries

Each group row shows the preferred member's nonzero balance. Show Settled only
when it is zero. When the
identity has no preferred member, show Choose who you are rather than a zero
balance or Settled. Retain member counts, preferred-member labels, offline
access, and left-group/rejoin behavior.

### Settlements

Explicitly identify a settlement as a recorded repayment. Do not infer one
from an ordinary expense's payer and allocation. Settlements affect balances
but do not count as spending. They record money already paid outside the app;
recording requires no recipient approval and never executes a payment.

Settle up plans the fewest payments that settle the whole group, and may skip
people in the middle: if Ana owes Ben 20 and Ben owes Cara 20, Ana pays Cara
20. The plan is exact for up to 14 people with a balance and falls back to a deterministic greedy
plan above that. The payments themselves are not listed on the group screen.

Record records a planned payment as planned. Any other repayment, such as a
partial one, is a new entry on the Payment tab of Add expense. A repayment may
be any positive amount between two distinct ledger members, including partial
repayments and overpayments. An overpayment reverses the remaining balance
normally. A removed member with an outstanding balance remains available for
repayment without being restored to the active member list; this is an
exception to excluding removed members from new activity, not permission to
add new expenses for them.

Any participant can record, edit, remove, or restore any settlement, including
offline. Apply the expense lifecycle's intent and conflict rules: edit against
the version opened, reject editing a removed record, remove without silently
discarding history, and restore exactly the recorded repayment. Balance and
history references to removed members remain valid. Settlement arithmetic uses
the pure money boundary's two-decimal precision, without silently forgiving
small balances.

### Activity and safe undo

Activity shows expense and settlement changes, member additions, removals and
renames, group creation and renames, participants joining or leaving, and invite
replacement. Presence and preferred-member selections do not appear in the
feed. Existing append-only audit attribution remains authoritative.

Activity entries offer a compact accessible record action for expenses, repayments,
and members only when the existing navigation action is available. Back or Cancel
returns to Activity. Referenced names and expense descriptions are emphasized using
structured text segments, preserving literal punctuation and flat text labels.
Unavailable Undo actions have no passive explanation; safe reversal checks, failed
action errors, and actionable conflict review remain.

Any participant may undo another participant's reversible action, without a
time limit, while it remains safe. Undo is the ordinary opposite action, such
as removing an added expense or renaming back, and Activity shows it as that
action; undoing it again is Undo or Restore on that newer entry. Expenses, repayments, group renames, and
member additions, renames, removals, and restorations have safe Undo in
Activity; a removed member, like a removed expense, shows Restore there.
Undoing a member's addition is blocked once expenses or repayments name them.
The member-removal toast has no Undo. Group creation, joining, leaving, and
invite replacement have no Undo.

An undo cannot overwrite a later change to the affected information; such an
action simply shows no Undo, without an explanation. Unrelated changes elsewhere in the
group do not make an undo stale. Recheck safety on the server when applying
the compensating command; an offline undo that becomes stale uses the normal
conflict-notice experience.

An undo creates a new visible Activity entry identifying who reversed which
action. The reversal can itself be undone while safe. Never delete, rewrite,
or hide the original audit event as the implementation of undo.

### Activity count

Changes from other people never pop up. A bell in the header of the group and of each person opens
Activity and shows, on its shoulder, a count of new Activity entries from other access identities that move
balances, plus this device's changes waiting for review. Expenses and repayments recorded, changed, removed or
restored count; an expense edit counts only when its amount, who paid or how it is split changes, not its
description alone. Group, people and access changes do not count, though Activity still tags them new. Compare identities, not preferred-member names, when
leaving out this installation's own actions. The first time a group's Activity
loads on an installation, everything already there counts as seen.

Opening Activity marks new entries in orange with a new tag and counts them
all as seen, clearing the count; the tags stay for that visit, and entries
arriving while it is open are seen too. Seen positions are kept per group on the installation.
Pending, offline, failed-sync and review feedback stay independently visible.
Background push is deferred to native releases.

### Replacement scope

Implement in this v4 repository, using the earlier app at `code/splitnext` as
the reference. Existing development and earlier-app data may be replaced; no
migration or compatibility layer is required. This is authorization for future
replacement work, not an instruction to wipe data as part of writing specs.
Native releases, native push, native storage, and native update handling remain
later work. History-based group recovery remains accepted future work outside
this feature port.

## Product principles

Every user-initiated change in the app, including navigation, opening and
closing panels, editing drafts, selecting join names, showing left groups,
copy/share, retry, and confirmation decisions, goes through the same action
catalog as domain operations. These UI actions update shared local screen
state so devtools and other callers operate the visible app. Organize the
devtools catalog into UI, Ledger changes, and Access & sync by primary
purpose; open UI by default and browse actions by tab without a search field.
Member selectors for removing a member or choosing who is you default to
another member when available while keeping the current you selectable.
Omit secondary categories and an All tab. Use a single navigation row
with an active underline for these tabs, visually distinct from the outlined
action buttons. Let the row scroll horizontally on narrow screens. Place available
actions first and fade unavailable actions at the bottom of the same list,
without a separate section, keeping them
selectable for inspection; disable dispatch with a short
reason and update availability as state or inputs change. Use the same
preconditions for discovery and execution, retaining offline ledger edits.
Keep the devtools widget and panel above app dialogs and popups, with working
pointer and keyboard controls while a dialog is open.
Keep automatic synchronization and animation
outside user actions. Draft changes do not submit ledger commands.

Use explicit local workflow phases for creation, joining, invite checking,
and settings saves. Availability and dispatch share the same transition rules.
While creating, joining, or saving, disable repeated submissions, draft edits,
and navigation until the operation settles. Failures retain the draft and
restore the editable phase. Keep fields mounted when the phase changes.
Invite checks may be abandoned or superseded by editing the link; obsolete
responses cannot change the current view, preview, or selected group.
Connection status stays independent of workflow state, and direct ledger
operations remain available without opening an editor, including offline.

- Web/PWA and React Native clients are offline-first. Losing connectivity must
  not lose user intent.
- Every participant with group access has the same authority. There are no
  owner or administrator roles.
- Access identities and ledger members are different concepts.
- The server resolves concurrent intent deterministically. Users are informed
  about unsuccessful intent, but are not asked to merge data structures.
- Network delivery, including realtime connections, is never a source of truth.
- Applied changes remain attributable and reversible through later compensating
  actions.
- The service should remain economical on Cloudflare's low-cost tiers.

## Identities and devices

- A fresh installation automatically creates an anonymous access identity and
  device credential. An identity belongs to one installation; there is no
  account sign-in or account linking.
- A fresh installation on another device creates a separate identity. Joining
  a group there grants access to that identity, so its actor handle and history
  are separate even if it chooses the same ledger member as the first device.
  The person needs a current invite link for each group they join on that
  device.
- An identity may revoke its own device credentials. Group participants cannot
  revoke another identity's device or group access.
- Each group assigns an identity a stable actor handle in join order, such as
  “User 1” or “User 6.” The handle remains usable when the identity has no
  preferred member.
- Device credentials are stored only as hashes on the server. The current
  group invite token is retained so every authorized participant can share it.

## Groups and access

- A group is created with a name and the creator's initial ledger
  member name. Creation gives the creator permanent access and makes that
  member the creator's preferred member. The same API request atomically creates
  the initial invite, ready to copy or share immediately.
- Clients generate group identifiers before creation. Repeating creation with
  the same normalized input is a retry; reusing the identifier with different
  input is a conflict. The creation request includes a client-generated invite
  id and token. Retries reuse them and cannot restore a link replaced later.
- A group can be renamed. It is never closed or deleted.
- There are no currencies anywhere, in groups, expenses, or repayments: the
  app deals in plain numbers with two decimals (ADR 0025). Wherever an amount
  is shown or typed, its whole digits are grouped in threes by commas, such as
  1,234,567.89. Pasted figures may include grouping commas or spaces. Stored and sent amounts stay plain.
- Leaving a group clears the identity's preferred member, hides the group from
  that identity, and stops its synchronization and realtime notifications.
  It does not revoke access or alter any ledger member. A preferred-member
  choice that reaches the server after leaving is rejected (`group_left`).
- Rejoining unhides the group and selects or creates a preferred member. It is
  the only way to change which member is you on this device.
- Any identity can create groups and join others' groups. Each identity has a
  list of the groups it can access that distinguishes joined groups from ones
  it left, which it can reopen and rejoin. The list may briefly show an old
  group name until that group next synchronizes.
- A group access grant is permanent and cannot be revoked by participants.
  If a malicious identity obtains access, the recovery path is to create a new
  group from a chosen trustworthy point in the old group's history.

## Ledger members and “you”

- A ledger member is a group-local name used by expenses, balances, and
  settlements. It is not a user account, identity, or access slot.
- Member names may repeat. Each added member is its own member, even when
  two devices add the same name while offline (ADR 0020). Wherever a name is
  shown and another active or hidden member shares it after normalization, the
  app adds a name ordinal, such as “Ana (2)”, numbered in creation order. The
  ordinal is never part of the name and disappears once the name is unique.
- Any participant may add or rename a member.
- Removing a member hides it when any expense names it, removed expenses
  included, and deletes it otherwise (ADR 0018). The app offers only Remove,
  for a member no expense or repayment names; it does not offer hiding.
  Hidden and deleted members are both kept in the group:
  historical references remain valid, and neither is offered for new activity.
  A hidden member still appears in the balances while it is not zero.
- An expense that arrives after its member was removed still applies; a
  deleted member it names becomes hidden.
- Restoring a hidden or deleted member makes it active again.
- Removing a member clears it as the preferred member of every identity that
  selected it. Those identities remain authorized but become unassigned, and
  restoring the member does not bring the choice back.
- Each identity may change only its own preferred member. It may select any
  active member or create a new one.
- Preferred-member selection is nonexclusive. Several identities may select the
  same member.
- Joining or rejoining as someone new adds a new member, even when an
  existing member has the same name; choosing an existing member is a
  separate choice in the join flow. Label the new-member option Someone else,
  with a dashed outline and a plus icon to distinguish it from existing names.
  Keep it a radio choice; selecting it reveals Your name.
- App member rows show the preferred member with a You label, without
  actor-handle subtitles. Selecting a member already preferred by someone else
  needs no confirmation; the UI warns afterward that the name is already taken
  on another device. Use Taken consistently for preferred-member choices in
  app labels, presence captions, and warnings; the choice stays nonexclusive.
- Joining normally requires selecting an active member or creating one, so the
  new identity initially has a preferred member. Being unassigned remains valid
  after leaving or after that member is removed.

## Offline client model

The [expense recovery contract](agents/expense-recovery.md) defines the observable
Save, reload, retry and persistence-failure outcomes for the first verification slice.

- A client keeps a durable local snapshot, its last confirmed group revision,
  an ordered command outbox, and local conflict notices.
- Production PWA clients should be able to use IndexedDB and React Native
  clients should be able to use SQLite. Synchronization logic must depend on a
  storage interface rather than either database.
- Ordinary group, member, expense, and repayment edits may be queued offline and
  projected optimistically with the same deterministic rules used by the
  server.
- Actions that establish or deliberately stop authority require an online
  server decision. These include creating or joining a group, leaving/hiding a
  group, managing invites, and revoking a device credential. Leaving starts only
  online; if the connection drops before the server answers, the group shows as
  left and the queued leave completes on reconnect instead of reporting a
  failure.
- Reconnecting sends the ordered outbox as one synchronization batch. Transport
  failure leaves the outbox intact for retry.
- Joining or rejoining first delivers the group's outbox, so intent reaches the
  server in the order it was made. Rejoining keeps unreviewed notices.
- An unreachable server is treated like being offline: ordinary edits still
  queue and project locally, and are delivered once the server responds.
- Local storage implementations and Cloudflare persistence are adapters; their
  details are not shared between clients and the server.

Retrying a conflict notice atomically retains fresh intent in the outbox and
retires the old notice. A storage failure preserves the old notice. Retry
uses the current projected rename preconditions and fresh command identifiers;
a later rejection produces a new notice.

## Synchronization contract

- One group synchronization operation accepts the client's known revision and
  zero or more ordered commands.
- Every command has a stable client-generated identifier. Repeating the same
  identifier and content returns its stored outcome without applying it twice.
  Reusing the identifier for different content is rejected.
- A group's authoritative revision increases once for each applied state
  transition. Rejected, superseded, duplicate, and no-effect commands do not
  advance it.
- The server evaluates a batch in order inside the group's serialized
  transaction. Concurrent clients therefore observe a deterministic order.
- Synchronization uses complete current-state snapshots, not replay of audit
  events. If the client's revision is current and it sent no commands, the
  server may return `unchanged`.
- After synchronization, the client replaces its confirmed state with the
  authoritative snapshot and projects any commands that remain in its outbox.
- Snapshot synchronization is deliberately optimized for small group ledgers.
  A different transfer format should be introduced only after measured payload
  size demonstrates a need.

## Concurrent intent and command outcomes

- Commands carry intent-specific preconditions, such as the name observed
  before a rename. The system does not reject every write merely because the
  group's overall revision changed.
- Do not introduce CRDTs, a generic conflict engine, or global base-revision
  rejection for ordinary edits.
- Every acknowledged command receives exactly one durable outcome:
  - **Applied**: the requested transition changed authoritative state.
  - **No effect**: authoritative state already satisfies the intent.
    Converging on the same result, such as renaming to the name another device
    already chose or adding a member someone else already added, is no effect
    and never produces a conflict notice.
  - **Superseded**: another accepted transition made the original intent stale.
  - **Rejected**: the intent is invalid or unauthorized and was not applied.
- An outcome identifies the target, a machine-readable reason when applicable,
  the relevant authoritative state, and the audit event when one was created.
- Two devices can edit while offline and synchronize simultaneously without
  silently overwriting history. The group's serialization order and each
  command's preconditions determine the outcomes.
- A rejected or superseded command is not silently retried as a new intent.

## Conflict-notice experience

- The client stores rejected and superseded outcomes locally together with the
  original command.
- Changes waiting for review count on the group's Activity count and appear
  first in Activity under Needs your review, each resolved there with Apply
  again or Dismiss. An affected expense or repayment shows a small orange dot.
  No other review status shows elsewhere. With nothing left to review, omit
  this section and show the Activity history directly.
- Target details explain the intended change, the authoritative result, and the
  reason. When available, they also identify the other actor whose change
  superseded it.
- Dismissing a notice is local UI state and does not change group history.
- “Apply again” creates a fresh command identifier against current state. It is
  not a replay of the rejected command identifier.

## Realtime delivery

- Realtime revision messages announce that a newer group revision may exist.
- A client receiving an announcement synchronizes through the normal snapshot
  path. It never applies the announcement itself as authoritative state.
- Disconnects, duplicate messages, missed messages, and reordered messages must
  be harmless.
- A client that leaves or hides a group stops receiving its announcements.
- Every new connection first announces the current revision, so reconnecting
  is how a client catches up on anything it missed.
- Announcements follow applied changes. Synchronizations that apply nothing do
  not wake other clients.
- Separate presence messages list the identities with open live connections.
  Presence is transient, never persisted in ledger snapshots or audit history,
  and never advances the group revision. Initial connections and disconnects
  refresh the roster; an identity stays connected until its last tab disconnects.
  A lost local connection clears the roster to unknown. Abrupt remote network
  loss is reflected when the server detects the connection ending; this is
  connection status, not proof that someone is viewing the screen.

## Audit history and recovery

- Audit history is append-only and separate from synchronization.
- Every applied transition records a stable audit identifier, revision, actor
  identity, actor handle, the actor's preferred-member name at that moment when
  present, timestamp, action, target, and before and after state.
- Renaming a member does not rewrite old events. History may render an old
  action as “Thomas (now John)” when the actor currently prefers John, or
  “Thomas (User 6)” when the actor is currently unassigned.
- Reversal creates a new compensating command and audit event; it never edits or
  deletes existing history.
- The audit trail must eventually support creating a new group whose ledger is
  copied from a selected timestamp in an old group. This is the recovery
  mechanism when permanent access has been abused.
- Audit events are not the client synchronization protocol.

## Invitations

- An identity joins a group for the first time only through the group's
  reusable invite link. Individual or single-use member invitations are not
  part of the first version. Identities that left rejoin without a link,
  because their access is permanent.
- Every group has exactly one current link, initialized atomically during group
  creation. The link never expires. Any participant can regenerate it,
  atomically replacing the token and invalidating the previous link while
  retaining historical records for audit and retries. There is no standalone
  revocation action that leaves a group without a link.
- The HTTP API treats this as one resource: PUT /groups/{groupId}/invite replaces
  it, with a client-generated invite id and token reused for retries. Successful
  updates return 200 and current metadata. Retrying an old replacement never
  restores its token or overwrites a newer link, and returns the current link's
  metadata. Preview uses POST /invites/preview with the code alone, or
  POST /groups/{groupId}/invite/preview for an earlier link.
- Redeeming a valid link atomically issues a permanent group access grant and
  lets the identity select an active member or create its preferred member.
- Regenerating a link never removes access already issued through it.
- Join URLs have the form `/j#{code}`, where the code is 12 random letters and
  digits (about 71 bits) that alone identify the group (ADR 0024). The code
  follows `#` so ordinary page requests and referrers omit it. Links made
  earlier, `/join/{groupId}#{token}` with a 43-character token, keep working
  until the link is replaced.
- The invite link belongs to the group. Every participant receives the same
  current token in authenticated creation, join, and synchronization responses
  and can copy or share it without regenerating it. Clients retain it with the
  group snapshot for offline sharing. Regeneration updates that shared resource
  for everyone through normal synchronization and realtime announcements.
- Clients generate tokens before creation and regeneration for retry safety.
  The server retains the current token and uses its hash to validate redemption.
  Public invite previews, audit history, and diagnostic logs omit tokens.
- Before joining, a link holder can preview the group name and its active
  members to choose who they are or join as someone new. The preview marks
  members whose names are already taken on another device (Taken); choosing
  one is still allowed. Show available names first and Taken names last,
  preserving their order within each set. Fade unselected Taken choices
  slightly; selecting one restores the full selected highlight. Apply the
  same ordering and styling when rejoining.
- Opening an invite for a group this installation already actively participates
  in opens that group directly, preserving its preferred member and clearing
  the token from the URL. No preview or Open group confirmation is shown, and
  the token need not still be current because access is permanent. A short
  link is matched against the groups stored on the installation, so it opens a
  joined group offline too. Leave the `/j` and `/join/{groupId}` entry routes
  available for future native app handoff.
  New participants and identities that left still choose a member before joining.
- Any participant can regenerate the link; there are no roles.

## Expenses and money

Expenses and settlements are accepted behavior.

- Each expense records a required description, its amount, its payer, and
  its allocations. It has no expense date; the list shows expenses newest
  recorded first. A group with no current expenses or repayments shows no
  expense list at all: no heading and no empty-state text. There are no
  currencies: every amount is a plain number with two decimal places (ADR 0025).
- Entry starts with the person's you member as payer, when they have one, and
  every active member sharing equally.
- Any participant may record, edit, remove, or restore any expense.
- Editing replaces everything entered for an expense and is superseded when
  someone changed it after the version the person saw. Editing a removed
  expense is rejected.
- Removing an expense takes it out of balances whatever version the person
  saw, since restoring undoes it. A removed expense is kept and can be
  restored exactly as recorded, with its original allocation. Restoring will
  be offered through the group's Activity; there is no removed-expense list.
- Each member has one balance, shown as one figure.
- A recorded settlement includes its amount and reduces the balance it
  settles.
- The first expense version has one payer, but the persisted model and money
  module must be extendable to multiple payers without redefining an expense.
- An expense may include any subset of active ledger members, and its payer
  need not be one of them. Entry offers only active members, but an expense
  that arrives after a member it names was removed still applies.
- Allocation supports equal shares, unequal shares, exact amounts, and a mix of
  exact amounts and shares.
- All allocation, validation, and deterministic minor-unit rounding lives
  behind one pure money module. API routes, UI code, and persistence adapters do
  not reproduce that logic.
- Final allocations in whole hundredths are persisted with the expense.
  Balances must sum to zero.
- Rounding distributes unavoidable extra minor units fairly over time:
  each expense records which members absorbed one, a member's burden counts
  those across the group's current expenses, and new
  extras go to members with the lowest burden there (ADR 0019). Removing,
  restoring, or editing an expense therefore changes the burden exactly.
- Expense mutations follow the same offline command, outcome, audit, and
  compensating-reversal model as group and member mutations.
- Splitnext records a ledger for later external settlement. It does not move
  real money or integrate payment execution in the first version.

## Data and security boundaries

- End-to-end encryption is not planned. Server-side group state is readable by
  the service.
- Attachments and receipt files are outside the planned scope.
- Knowing a group identifier is not authorization; joining needs a current
  invite link.
- There is deliberately no participant-level access revocation or moderation
  role. The history-based group recovery path is the escape hatch for abuse.

Compact headers hide the group-name pencil.
Tapping any compact screen title returns its view to the top; the expanded group title offers rename again.

Labeled form fields use a Standard-style floating label and underline. Empty,
unfocused fields show the label in the input; focus or a value lifts it above.
Focus strengthens the underline without shifting layout. Keep helper and error
text below, accessible labels intact, and disabled fields visibly quiet.
Large amount editors retain their specialized formatting.

Member balance amounts stay on one line in the list, details, and screen transitions.

The expense description uses the shared Standard floating-label field, while
keeping its two-line read display, full-text editing, and Enter-to-save behavior.

Right-align the expense editor amount; left-align its Created or Last updated timestamp.

Split rows share an amount column exactly as wide as their widest formatted
amount, with share controls directly beside it and the remaining room for names.

A two-line group title releases its extra height continuously as it compacts,
so fitting onto one line never causes a sudden header or scroll jump.

Amount text stays complete during screen transitions: no wrapping or ellipsis
while its animated box changes size. Long names retain their ellipsis.

Opening a split share amount without changing its value leaves its original
shares intact, whether the field ends with blur or Enter. Re-entering the same
amount also preserves shares; changing the amount makes it fixed.
