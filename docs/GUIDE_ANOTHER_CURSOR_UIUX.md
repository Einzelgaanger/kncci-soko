# Guide for Cursor — write the UI brief we will give to Claude

You are Cursor, open inside **someone else’s product**. Your only job is to study **that** product’s interface as it actually exists in the repository you have open, and write **one markdown file** that a later reviewer can use without opening the code.

That file will be handed to Claude. Claude will act as a senior UI/UX designer and return a blueprint of how to make this interface modern, clear, and consistent. You do not make those design changes. You do not redesign anything. You write the brief that makes a good redesign possible.

Do this at the depth of a design audit, not a tour. A short summary is a failed job.

---

## What “the same depth” means

A useful brief lets a designer who has never seen the app answer, for every screen:

- What is on the screen, in what order, with what exact words.
- What every control does, including controls that look interactive and do nothing.
- How the screen behaves when it is empty, loading, in error, and on a narrow viewport.
- Which shared components and which colour, type, and spacing tokens it uses.
- What feels current, what feels unfinished, and what must not be thrown away because it is part of the brand or the task.

Guessing from the homepage is not enough. Reading a README and paraphrasing it is not enough. If you have not opened the file that renders a control, you may not describe that control.

Document the product you find. Do not copy the structure of an unrelated marketplace, chamber, or dashboard. If this product has no roles, do not invent roles. If it has five roles and twelve tabs each, document all of them.

---

## What you must not do

- Do not edit the application, restyle it, add components, or “fix” the UI while you research.
- Do not commit or push unless the person asks.
- Do not write the Claude blueprint yourself. Claude writes that, later, from your file.
- Do not recommend a visual trend (glass, gradients, a new font, a dark mode) inside the product description. Trends belong in Claude’s review. Your job is the truth of the current interface.
- Do not invent screens, buttons, or copy. If a label is unclear, quote it and name the file and line.
- Do not paste secrets, production passwords, private keys, or live customer data. Describe the shape of the data the UI shows (“a phone number”, “an email”) without copying real personal data into the brief.
- Do not stop at the happy path.

---

## How to study the interface

Work in this order. Use the repository, not memory.

### 1. Find every screen

Search for routes and entry points: `page.tsx`, `page.jsx`, router files, `routes`, screen components, navigation configs, and layout files. Build a list of every URL or screen a person can reach, including modals that are really screens, wizards, settings, auth, empty states, and error pages.

Note which screens are public, which require a session, and which change by role, plan, or feature flag. If the only “auth” is a demo switch or a role picker, say that plainly.

### 2. Find the design system that already exists

Read the global CSS, Tailwind theme, `tokens`, styled-components theme, CSS variables, and the shared component folder. Record the actual values:

- Fonts and where they load. Weights actually used.
- Colour tokens: background, text, muted text, border, primary action, danger, success, warning. Quote the hex or the token name.
- Radius, shadow, border, and spacing scale, if one exists.
- Breakpoints, and what the layout does at each (sidebar collapses, table becomes cards, type size changes).
- Motion: what animates, how long, and whether `prefers-reduced-motion` is respected.
- Icon set.
- Dark mode, if any. If the tokens exist and no screen uses them, say that.

Name the shared components a designer must reuse: buttons, inputs, tabs, nav, cards, tables, dialogs, toasts, page headers. For each, say the visual rules (fill, height, label, hover, disabled) and the file it lives in.

If there is no system, say so, and list the one-off styles that repeat anyway. That repetition is the system, even when nobody named it.

### 3. Walk every screen

For every route, read the file that renders it and the components it imports. Write from the code. Cover:

- The layout shell: nav items in order, what the active item looks like, footer, skip link, account menu, sign out.
- The page title, the supporting sentence, and the order of regions from top to bottom.
- Every button, link, tab, input, select, checkbox, toggle, and menu. Exact label. What happens on activate. Where it navigates or what state it writes. If it only looks clickable, say it does nothing.
- Tables and lists: columns, sort, filter, empty copy, row click target.
- Feedback: loading copy, skeleton or spinner, error copy, success copy, disabled reasons, validation messages.
- What a first-time visitor sees versus a person with data.
- Mobile: what is hidden, what moves to a bottom bar or a hamburger, what overflows.

Group screens by the person who uses them (role, persona, or job). Inside each, go page, then tab, then control. Do not merge three settings pages into one paragraph.

### 4. Record the content voice

Quote the real headlines and button labels. Note the language, the tone (operational, marketing, playful, stiff), and places where two screens use different words for the same action (“Save” and “Submit” and “Done”). Note truncation, placeholder text, and any screen that says “lorem”, “TODO”, “test”, or “click here”.

### 5. Note the modernity facts, without designing

These are observations, not a redesign. A designer needs them:

- Which screens share one shell, and which screens look like a different product.
- Type: one family or many, a scale or arbitrary sizes, all-caps eyebrows, letter-spacing.
- Colour: a restrained palette or many one-off hexes. Whether primary buttons are consistent.
- Density: comfortable, cramped, or large empty marketing sections beside cramped tools.
- Chrome that feels dated for a reason you can point at: default browser form controls, inconsistent radii, mixed icon styles, shadows on every card, tiny type, low contrast, a hero that pushes the task below the fold.
- Chrome that should survive a redesign because it is the brand or the task: a mark, a photograph, a colour that means “waiting”, a layout an expert relies on.
- Accessibility you can see in code: labels, button names, focus, contrast pairs, keyboard traps, icon-only buttons with no accessible name.

Do not write “make it modern” in the product description. Write the evidence. Claude will judge modernity.

---

## The file you must write

Create **`docs/CLAUDE_UIUX_BRIEF.md`** in the repository you are documenting.

If `docs/` does not exist, create it. Do not overwrite an existing file of that name; if one exists, write `docs/CLAUDE_UIUX_BRIEF_v2.md` and say so at the top.

The file has two parts and both are mandatory.

**Part A** is the assignment for Claude. Adapt the template below. Replace the bracketed product facts with what you found. Do not leave brackets in the finished file. Keep Claude’s job focused on interface quality: visual modernity, hierarchy, consistency, craft, responsive behaviour, accessibility, and whether each screen helps its person finish the task. Do not ask Claude to invent a new product strategy, a new data model, or a security architecture unless a UI problem cannot be stated without it. One sentence of context is enough, then back to the interface.

**Part B** is the evidence: the design system, every person, every screen, every control, and the modernity notes. Part B has to be long enough that Claude never has to guess what a screen contains.

Write Part A so it can be read first. Write Part B so a designer can jump to one screen and know it completely.

---

## Part A template — put this in the file, filled in

Use this text as the opening of `docs/CLAUDE_UIUX_BRIEF.md`. Fill the brackets from the repo. Delete the bracket characters.

```
# [Product name] — interface brief for Claude

You are reviewing the interface of [product name], as it exists today. [Two or three sentences: who it is for, what they are trying to finish, and the stack if it affects the UI, for example Next.js, a component library, or a native shell.]

The evidence is the rest of this document. It was taken from the code. Do not invent screens that are not described. If a detail you need is missing, name it as a gap instead of filling it with a typical pattern.

## Your job

You are one reviewer with three skills, used together:

1. **Senior UI designer.** Judge whether the interface looks and feels current for [the year and the category: a public marketing site, an operational desk, a mobile app]. Current means clear hierarchy, a real type scale, a disciplined colour system, consistent controls, honest spacing, and motion that explains rather than decorates. Current does not mean a trend. Do not prescribe glass, a gradient mesh, a new display font, or a dark theme unless you can say which decision on which screen it improves. If the product already has a brand, extend it. Do not replace it with a generic kit.

2. **UX designer.** For each person and each screen, judge whether the next action is obvious, whether the empty, loading, and error states are designed, and whether the same action has the same name and the same visual weight everywhere. Cut decoration that pushes the task down. Keep density where the person is doing repetitive work.

3. **Design-systems designer.** Say what should become one component, what is already one component and is being bypassed, and what must stay bespoke. Name the file from this brief when you tell an engineer what to change.

## What you must return

Write **one markdown blueprint**, as long as it needs to be. Do not shorten it to a moodboard. Title it **[Product name] UI blueprint**.

Use this structure:

1. **Verdict.** In one page: what already feels like a finished product, what feels assembled from several eras, and the three changes that would move the whole interface the most.
2. **Visual system.** Type, colour, spacing, radius, elevation, icons, motion. What to keep, what to unify, what to stop using. Give concrete values only when you are changing a token that this brief already records. Do not introduce a parallel palette without saying which old token it replaces.
3. **Shell.** Navigation, headers, footers, account, and how the product behaves on a narrow screen. One shell, or a deliberate difference between marketing and the working product, with the difference stated.
4. **Screen by screen.** For every screen in this brief: keep, change, or rebuild. For each change: what the person sees, what problem it solves, which existing component it uses, and the empty, loading, and error state. Skip no screen because it is “just a table”.
5. **Cross-screen consistency.** The same action, status, and object should look the same. List the collisions you found in the evidence (two primaries, two tab styles, two words for one verb) and the rule that replaces them.
6. **Accessibility and input.** Contrast, focus, names for icon buttons, hit size, keyboard, reduced motion, form errors. Only the issues the evidence supports, plus the checks an engineer should run because the brief could not see pixels.
7. **Sequence.** A build order an engineer can start from. Mark each item S (one screen or one component), M (a token or a shared component used in many screens), or L (a shell or a navigation change). Put M items first when later screens depend on them.

Rules:

- Recommend a change only when it improves a task, a reading order, or consistency. “More modern” is not a reason by itself.
- Do not add product features that are not already on screen, unless the current screen cannot be understood without a missing state (an empty state, a confirmation, a back button). Mark those as interface gaps, not as a new product.
- Preserve the product’s constraints. [List the real ones you found: for example no checkout, a fixed brand colour, a language, a density the operators need.]
- Name files and components from this brief so the work can be implemented.
- Where a visual claim depends on a screenshot you do not have, say “verify on the running app” and describe the code evidence you do have.
- The blueprint may be as long as the interface requires. A short memo is a failed review.
```

After that template, the file continues with the evidence. Do not put the evidence in a fenced code block. The block above is only a template for you, the author. In the finished brief, Part A is normal markdown.

---

## Part B — required evidence headings

Use these headings. Omit a heading only when you have checked and it truly does not exist, and write one sentence that says you checked.

### B1. Product, in one page

What the product is. Who it is for. The main task of each person. The platforms (web, width assumptions, native). How someone gets in (password, magic link, role picker, none). What the interface is explicitly not, if the product says so.

### B2. How the app is built, only as it affects the UI

Framework, styling method, component library, font loading, layout shells, and where global styles live. File path for each. An engineer will implement Claude’s blueprint in this codebase, so name the real paths.

### B3. Tokens and foundations

A table of colours actually used, with token name and value. Type styles actually used (family, size, weight), not every size that appears once if you can group them. Spacing, radius, shadow, breakpoints. State the collisions: the same green defined twice, a button that ignores the token, a page that hardcodes a font.

### B4. Shared components

For each shared UI component: name, file, what it looks like, the variants, and which screens use it. Then a list of screens that rebuild the same thing locally instead of using it.

### B5. Shell and navigation

Every persistent region. Exact nav labels, order, active style, overflow on small screens, sign-in and sign-out, footer links. Quote them.

### B6. Inventory of screens

A table: route or screen name, file path, who can open it, one-line purpose. This is the index. The following sections are the full description.

### B7. Each person, then each screen, then each control

Repeat this block until the inventory is exhausted.

For each person: who they are, what they are trying to finish, which screens are theirs.

For each screen:

- Path and source file.
- Purpose in one sentence.
- Regions from top to bottom.
- A control list. One control per bullet. Format:

  - **Label** — kind (button, link, tab, input, select). Exact visible text. Action. Destination or state change. Disabled and empty behaviour.

- Statuses, chips, badges: exact text and colour.
- Loading, empty, and error copy, quoted.
- What changes on a narrow viewport, from the code (hidden nav, stacked columns, a different component).
- Local styles that do not match the system in B3.

Do not write “the usual form fields”. Name them.

### B8. Voice and content

Quoted headlines. Inconsistent verbs. Unfinished copy. The language of the interface.

### B9. Where the interface already disagrees with itself

A numbered list. Each item is a fact: two tab implementations, two primary button colours, a marketing page and a tool that do not share type, a status that is green in one place and amber in another, a control present on one role’s screen and missing on another’s for the same object. This list is the brief’s gift to the designer. Make it specific.

### B10. What you could not verify

Pixels you did not see, breakpoints you inferred, flows you could not click because the app was not running. Say so. Do not paper over them with a plausible layout.

---

## A control, described well

This is the standard. Match it. The product in the example is fictional; do not copy the feature, copy the level of detail.

Weak, and not acceptable:

> The settings page has a form where the user can update their profile and save.

Strong, and the level to hit:

> **Settings → Profile** (`app/settings/profile/page.tsx`). Regions: page title “Profile”, a short line “This name is what other members see.”, then a form, then a danger zone.
>
> - **Name** — text input, label “Name”, required, max 80, current value from the account. Helper text none.
> - **Work email** — email input, label “Work email”, disabled. Caption: “Email is changed by an administrator.”
> - **Save** — primary button, label “Save”. Calls `updateProfile`. While pending, label becomes “Saving…” and the button is disabled. Success: a toast “Saved.” Error: the form stays, and the text under the button is the server message.
> - **Delete account** — ghost button, danger colour, label “Delete account”. Opens a dialog titled “Delete this account?”. Buttons: “Cancel” (closes) and “Delete” (calls `deleteAccount`, then routes to `/`). There is no undo.
>
> Below `768px` the form is one column and the danger zone stacks under it. The page does not use `Button` from `components/ui/button.tsx`; it uses a local `<button className="bg-black">`.

Every interactive control in the real product gets this treatment. A table with six columns gets its columns named. A tab bar gets every tab named, including the query or state key it sets.

---

## Modernity notes, described well

Put these in B9 or inside the screen. They are observations.

Weak:

> The dashboard feels dated and should be modernised.

Strong:

> The working screens use Inter at 14px on `#F6F6F4`, with 1px `#E6E6E2` borders and no shadow (`app/globals.css`). The home page uses a second font, serif, 64px, and a full-bleed gradient that appears nowhere else (`app/page.tsx`). Primary actions are black pills on the home page and blue rectangles inside the app (`components/SaveButton.tsx` hardcodes `#2563EB`). Status “pending” is an amber chip on Orders and a grey text label on the detail page. Nothing in the CSS listens for `prefers-reduced-motion`, and the home hero runs a continuous zoom animation.

That is enough for a designer to act. A vibe is not.

---

## Checklist before you finish

Do not write the file and then look. Look first. Before you stop, confirm each line:

- [ ] Every route or screen in the app is in the B6 table, and fully described later.
- [ ] Every nav item is quoted.
- [ ] Every button and link you found has a label and an action.
- [ ] Empty, loading, and error behaviour is described where the code has it, and marked missing where the code has none.
- [ ] Tokens are values from the repo, not a palette you wish it had.
- [ ] Shared components are named with file paths.
- [ ] Narrow-viewport behaviour is from the code.
- [ ] Part A has no leftover brackets, names this product, and asks Claude for one UI blueprint in the structure given.
- [ ] Part A does not ask Claude for a business strategy, a new backend, or a feature list.
- [ ] You did not change the product’s code.
- [ ] You did not include secrets or real personal data.
- [ ] A designer who only has this file could mark up any screen without asking what is on it.

If a box is unchecked, the file is not done.

---

## Quality bar

The finished `docs/CLAUDE_UIUX_BRIEF.md` is long. Length is not the goal. Coverage is. A fifty-screen product does not fit in fifty lines. A five-screen product still describes every control.

Stop when a designer can review the whole interface from the file alone, and when Claude’s instructions at the top tell it to return a blueprint that is allowed to be as long as that review requires.

When you are done, tell the person the path of the file and the number of screens it covers. Do not paste the whole brief into the chat.
