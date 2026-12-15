# CompuSAT Design System

CompuSAT uses a calm, high-contrast green visual language with selective liquid-glass depth. Glass is reserved for navigation, authentication, overlays, toasts, and a small set of high-value dashboard tiles. Content-heavy surfaces remain solid for clarity and performance.

## Color

| Token | Value | Role |
| --- | --- | --- |
| `--color-base` | `#F6FBF7` | Light theme app background |
| `--color-surface` | `#FFFFFF` | Solid reading and form surfaces |
| `--color-surface-soft` | `#ECF7EF` | Lightly tinted supporting surfaces |
| `--color-text` | `#11231A` | Primary text; AA contrast on glass and solid surfaces |
| `--color-text-secondary` | `#4B5B52` | Secondary text; AA contrast on glass and solid surfaces |
| `--color-primary` | `#16A34A` | Primary actions, active navigation, and links |
| `--color-primary-dark` | `#166534` | Hover states, strong labels, and dark green details |
| `--color-primary-soft` | `#DCFCE7` | Selected and success backgrounds |
| `--color-accent` | `#84CC16` | Streaks and celebrations only |
| `--color-error` | `#DC2626` | Errors and destructive feedback |
| `--color-warning` | `#D97706` | Warnings and review states |
| `--color-line` | `#CFE2D4` | Standard borders and dividers |
| `--color-focus` | `#15803D` | Visible keyboard focus ring |
| `--color-glass-start` | `rgba(255,255,255,.72)` | Light glass gradient start |
| `--color-glass-end` | `rgba(255,255,255,.42)` | Light glass gradient end |
| `--color-glass-border` | `rgba(255,255,255,.76)` | Light glass edge |
| `--color-glass-shade` | `rgba(17,35,26,.08)` | Glass inset bottom shade |
| `--color-overlay` | `rgba(7,18,11,.38)` | Modal and sheet scrim |
| `--color-base-dark` | `#07120B` | Dark theme app background |
| `--color-surface-dark` | `#102418` | Dark solid surface |
| `--color-surface-soft-dark` | `#153020` | Dark tinted supporting surface |
| `--color-glass-dark` | `rgba(16,36,24,.55)` | Dark theme glass |
| `--color-text-dark` | `#E8F5EC` | Dark theme primary text |
| `--color-text-secondary-dark` | `#B6C8BC` | Dark theme secondary text |
| `--color-primary-dark-theme` | `#22C55E` | Dark theme primary action |
| `--color-line-dark` | `#31523B` | Dark theme borders |

## Typography

The only type family is Inter when locally available, followed by the system UI stack. No external font request is made.

| Token | Value | Role |
| --- | --- | --- |
| `--font-family` | `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Entire interface |
| `--font-12` | `0.75rem` | Micro labels |
| `--font-14` | `0.875rem` | Supporting labels |
| `--font-16` | `1rem` | Minimum body size |
| `--font-20` | `1.25rem` | Card headings |
| `--font-24` | `1.5rem` | Section headings |
| `--font-32` | `2rem` | Screen titles |
| `--font-44` | `2.75rem` | Auth headline |
| `--font-60` | `3.75rem` | Display metrics |
| `--weight-regular` | `400` | Body copy |
| `--weight-medium` | `500` | Controls and labels |
| `--weight-semibold` | `600` | Emphasis and headings |
| `--weight-bold` | `700` | Display metrics |
| `--line-body` | `1.6` | Readable body rhythm |
| `--line-heading` | `1.12` | Compact headings |
| `--measure` | `68ch` | Body line length, within the 60–75 character target |

## Spacing

All spacing follows a 4px base.

| Token | Value | Role |
| --- | --- | --- |
| `--space-1` | `4px` | Tight detail spacing |
| `--space-2` | `8px` | Icon and label gaps |
| `--space-3` | `12px` | Compact control spacing |
| `--space-4` | `16px` | Default component spacing |
| `--space-5` | `20px` | Card interior gaps |
| `--space-6` | `24px` | Standard card padding |
| `--space-8` | `32px` | Section rhythm |
| `--space-10` | `40px` | Large panel spacing |
| `--space-12` | `48px` | Major section spacing |
| `--space-16` | `64px` | Display spacing |

## Shape and depth

| Token | Value | Role |
| --- | --- | --- |
| `--radius-12` | `12px` | Inputs and compact controls |
| `--radius-20` | `20px` | Cards |
| `--radius-28` | `28px` | Hero, sheets, and large glass panels |
| `--radius-pill` | `999px` | Pills, tabs, and round controls |
| `--shadow-glass-soft` | `0 18px 50px rgba(22,101,52,.12)` | Resting glass elevation |
| `--shadow-glass-lift` | `0 28px 80px rgba(22,101,52,.2)` | Hovered glass and modal elevation |
| `--glass-blur` | `22px` | Glass backdrop blur |
| `--glass-saturation` | `170%` | Glass backdrop saturation |
| `--transition-fast` | `160ms` | Press and focus feedback |
| `--transition-view` | `320ms` | View changes and sheets |

Only the two named shadows are used. Glass includes a one-pixel light border, an inset top highlight, and an inset bottom shade.

## Components

- **Primary button:** solid primary green, white label, 48px minimum height, 12px radius.
- **Secondary button:** soft green surface, primary-dark label, 48px minimum height.
- **Glass panel:** translucent gradient, blur/saturation, light border, inset highlights, and `glass-soft` shadow. It is never nested inside another backdrop-filter surface.
- **Solid card:** opaque surface with a standard line border and 20px radius.
- **Dock:** floating glass navigation with a moving liquid active indicator, icon, and tooltip.
- **Bottom tab bar:** five mobile destinations plus a More sheet for remaining views.
- **Input:** persistent label, 48px minimum height, explicit error text, and high-contrast focus ring.
- **Toast:** short glass pill with `role="status"`.
- **Dialog/sheet:** glass only, modal semantics, focus management, and an opaque fallback.
- **Skeleton:** surface-soft block with an opacity shimmer.
- **Empty state:** original inline SVG illustration, concise copy, and one action.

## Imagery and icons

- Icons use one original inline SVG symbol set with 24px Lucide-style geometry, round caps, and 1.8px strokes.
- The auth character is an original layered inline SVG with separate head, facial feature, torso, hoodie, arm, and leg groups.
- `assets/boy.svg` or `assets/boy.png` may replace the inline character inside the same container without changing layout.
- No emoji are used as interface icons.
- Living background imagery consists of four abstract green blobs and subtle CSS grain. It uses transform and opacity animation only.
- Purple gradients, gradient text, decorative stock photography, and repetitive three-card feature layouts are not used.

## Adjustment record

No starting token values were changed. Additional neutral, border, focus, overlay, and dark-surface tokens were added so components can avoid raw values while maintaining AA contrast and explicit states.
