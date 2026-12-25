# Style guide: cute soft neo-brutalism

Change the look in `src/app/theme.css`.

## Tokens

| Token | Light | Dark | Used for |
| --- | --- | --- | --- |
| cream | #F3F0E8 | #1E1D1A | page background |
| paper | #FBFAF4 | #292723 | cards |
| ink / edge | #1A1A1A | cream | text / borders and shadows |
| yellow | #FFD84D | #EFCD5C | titles, active tab, streak |
| coral | #F28B76 | #E39482 | main button, IELTS tag |
| blue | #4A5FD6 | #8B9AEC | progress, links, GMAT tag (lighter in dark so text stays readable) |
| lavender | #E4E8FA | #353849 | soft panels, chart fills |
| mint | #BFE8D6 | #A9D3C1 | done, correct |
| pink | #F9C6D4 | #E3B2C0 | wrong, warning |

- Borders 2.5px (2px on pills). Card radius 20px, pills fully round.
- Shadow 4px 4px 0, 6px on hover, 0 when pressed. No blur.
- Baloo 2 for headings and big numbers (rounded, like the reference), Space Grotesk for text, JetBrains Mono
  for labels and navigation. All include Vietnamese.
- Focus ring: 3px blue outline. Reduced motion turns off lift, bounce, confetti and pulse.

## Components

| Component | File |
| --- | --- |
| Card, Button, Pill, Tag, StatGroup, StatCard | `src/components/ui.tsx` |
| TabBar (header buttons, phone tab bar) | `src/components/TabBar.tsx` |
| DoneCheck (tick and confetti) | `src/components/DoneCheck.tsx` |
| TodaySkeleton (loading) | `src/components/TodaySkeleton.tsx` |

## Still to restyle

Practice, Writing, Mistakes, Settings and the question screen (option buttons: yellow selected, mint correct,
pink wrong; timer pill; coral flag sticker). They already use the new colours and fonts.

No chart exists in the app yet. When analytics arrives: blue line, lavender fill, dotted grid, value bubble on the
latest point, yellow milestone tags, segmented pill toggles.
