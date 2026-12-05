---
version: 1
slug: "apps-web-app-page-tsx"
primary_target: "apps/web/app/page.tsx"
related_targets: ["apps/web/app/products/page.tsx"]
---

Scope: apps/web home route (/) and /products index. Mode: Persuade.

Audience: individual engineers and productivity-minded builders; secondary audience is open-source contributors.
Action: View products. The hero introduces Onefold and ends in a View products button that goes to /products. The products are NOT on the hero (user instruction). Each product will get its own landing page later; /products links out via brand.products[].href.
Proof: Expense Digest v1 is in use. Agent Board is in design. No metrics, users or testimonials exist.
Constraints: dark ground (user-pinned dark). The user rejected the earlier minimal build as "plain, no design". Founder named only as "software engineer". Codename Onefold.

## Direction contract

THESIS: Onefold introduces itself the way engineers' tools always have: as its own manual page, ONEFOLD(1), set at poster scale. Refuses both the dark SaaS hero (glow, headline, cards) and the quiet text-on-dark page it replaces.

OWN-WORLD: Terminal-black ground #0b0c0a with a faint dot at every character cell of an 80-column grid. Ink #e9e6dc. Amber #ffb547 is used only for "bold" and inverse-video blocks. Martian Mono throughout: condensed, heavy width axis for headers, regular for body. Man-page conventions are the components: running header and footer strips, hanging-indent section labels, bold = command, underline = argument, inverse video = the action.

STORY: Visitor reads NAME (what it is) and SYNOPSIS (its values, written as flags), presses View products. Scrolling on: DESCRIPTION, AUTHOR, RATIONALE (why), CONTRIBUTING (community), FUTURE DIRECTIONS (end goal), SEE ALSO.

FIRST VIEWPORT: Running header strip "ONEFOLD(1) · Onefold Manual · ONEFOLD(1)" holds the nav. NAME label in the left gutter; "onefold" at about 14vw, heavy and condensed; the one-line description beneath it. SYNOPSIS: `onefold --for one --with agents --own data`, with bold and underlined flags and a blinking block cursor. SEE ALSO: an amber inverse-video block, "View products(7) →".

FORM: assigned direction, rank 7 of own grounded list. Raises: one visible character grid (oscilloscope); inverse-video modular blocks (Dumbar); headers about 10x body (specimen); banded sections (coil). seed:fa6340a1df1e5bc3

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Signature interaction: hovering or focusing a SYNOPSIS flag inverse-highlights it and swaps the line under the synopsis to that flag's explanation. Cursor blink is the only ambient motion, and it's disabled under reduced motion.
