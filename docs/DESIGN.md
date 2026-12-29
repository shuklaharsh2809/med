# Design rules

The main user is elderly and not confident with phones. When choosing between attractive and obvious, choose obvious.

## Colours

Define once in `src/theme/`. No colour codes inside screens.

| Token | Value | Use |
|---|---|---|
| `tealDark` | #0B4F5C | Headers, headings, main buttons, text on light background |
| `teal` | #0F7C86 | Secondary buttons, icons, selected tab |
| `bg` | #E8F3F1 | Screen background |
| `surface` | #FFFFFF | Cards |
| `coral` | #D9533F | Alert borders, icons, large bold labels |
| `coralDark` | #B23A28 | Alert text, and alert buttons with white text |
| `amber` | #E3A72F | "Due now" background |
| `ink` | #12262B | Body text, and all text on amber |

`coralDark` and `ink` are additions to the original palette, needed for contrast. Measured limits:

| Pair | Contrast | Rule |
|---|---|---|
| White on `tealDark` | 9.2 | Any text |
| White on `teal` | 4.9 | Any text |
| `teal` on `bg` | 4.4 | Icons and large text only; use `tealDark` for body text |
| White on `coral` | 4.0 | Large bold text only; otherwise `coralDark` (6.0) |
| `ink` on `amber` | 7.4 | Always use this on amber, never white |
| `amber` on `bg` | 1.9 | Never use for text or as the only outline |

Aim for at least 4.5 for text and 3 for large text and icons. Light theme only in version 1.

## Text
- Minimum 18 anywhere, including tab labels, captions and chart labels. Body 20, headings 26+, dose time 32+.
- Text size setting multiplies all sizes: Normal 1.0, Large 1.2, Extra large 1.4. Also respect the phone's own font size setting.
- Always use `AppText` and `Icon`. They handle the phone's font size setting, which works differently on Android and iPhone. Do not set `lineHeight` in screens.
- Layouts must wrap and scroll at the largest size. Never cut off a medicine name or dose.
- Allow extra line height (about 1.5) for Hindi, and check that marks above and below letters are not clipped.

## Layout and touch
- Main buttons: full width, at least 60 high. Every touch target at least 48 × 48, with 12 between targets.
- One main action per screen. Avoid more than two buttons on a card.
- No swipe-only, long-press-only or hover actions. No icon-only buttons.
- Ask questions with `Confirm`, not the phone's own pop-up, whose text is too small on Android. Do not cover the screen with a `Modal`: on iPhone it would stop a dose reminder from appearing.
- Respect safe areas. The keyboard must not cover the active field or the Save button.

## Status: always icon + word

| Status | Icon | Look |
|---|---|---|
| Upcoming | Clock | White card, `tealDark` text |
| Due now | Bell | `amber` background, `ink` text |
| Taken | Tick in circle | White card, `teal` icon, `tealDark` text |
| Not confirmed | Exclamation mark | White card, `coral` border and icon, `coralDark` text |

Use one `StatusBadge` component everywhere.

## Accessibility
- Set `accessibilityRole` and `accessibilityLabel` on every control, in the current language. A dose card reads as one sentence: "8 AM, Medicine A, 1 tablet, after food, due now".
- Announce the full-screen reminder and new family alerts to screen readers.
- Respect reduced motion. No flashing.

## Tone
Calm, short, polite sentences. No blame, no jargon, no exclamation marks in alerts. Show times as "8:00 AM" and dates as "28 Dec 2026".
