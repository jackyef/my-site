---
name: Jackyef
version: alpha
policy:
  tokenPrefixes: [--color-, --shadow-, --code-, --career-, --panel-, --grid-, --type-, --z-]
  deprecated: {}
  decorative: --color-ink-4
  readable: --color-ink-3
  artwork:
    - src/components/ChessComStats/icons/**/*.tsx
    - src/components/resume/CozyRoom/**/*.{ts,tsx}
    - src/components/experiments/**/*.{ts,tsx}
    - src/pages/api/og/**/*.tsx
    - "**/*.illustration.tsx"
    - "**/*.visualization.tsx"
componentDirectory: src/components/common
sharedComponents:
  - Text
  - PageHeader
  - SectionLabel
  - Heading
  - Surface
  - SegmentedControl
  - Chip
  - TextLink
  - Button
  - TypewriterText
  - StatusDot
  - Card
  - Panel
  - AnimatedNumber
  - Table
  - HorizontalDivider
  - Mark
theme:
  # The three faces come from the active pairing in src/utils/fonts/index.ts,
  # which declares them on <html> as --font-*-face. Nothing here names a
  # typeface directly, so switching pairings is a one-line change there.
  --font-sans: var(--font-text-face), system-ui, sans-serif
  --font-serif: var(--font-display-face), Georgia, serif
  --font-mono: var(--font-mono-face), ui-monospace, SFMono-Regular, monospace
  --breakpoint-xs: 480px
  --breakpoint-sm: 640px
  --breakpoint-md: 768px
  --breakpoint-lg: 1024px
  --breakpoint-xl: 1280px
  --breakpoint-2xl: 1536px
  # Scrim and panel move as one thing, so they share a duration and a curve
  # exactly. They were 180ms on a custom curve against 140ms ease-out, which
  # is close enough to look like a mistake rather than a decision — the scrim
  # finished first and the panel appeared to lag behind its own backdrop.
  --animate-palette-in: palette-in 180ms cubic-bezier(0.32, 0.72, 0, 1) both
  --animate-palette-overlay: palette-overlay-in 180ms cubic-bezier(0.32, 0.72, 0, 1) both
  # ── Stacking order ──────────────────────────────────────────────
  # App-level chrome only. Anything that stacks inside its own card or
  # section keeps a plain z-10/z-20 — those are local and stay local.
  # The layers here all float over the page, so they need to agree on an
  # order in one place rather than each picking a bigger number than the
  # last (this ramp replaced a 48/49/50 next to a 1000/1001 next to an
  # 1100). Use as `z-(--z-modal)`.
  --z-sticky: "10"
  # section tab bars that pin under the viewport top
  --z-chrome-backdrop: "40"
  --z-chrome-panel: "45"
  --z-chrome-fab: "50"
  --z-modal-backdrop: "60"
  --z-modal: "65"
  --z-popover: "70"
  # Code syntax highlighting (for MDX/Prism token classes) — resolved per theme
  --color-code-green: var(--code-green)
  --color-code-yellow: var(--code-yellow)
  --color-code-purple: var(--code-purple)
  --color-code-red: var(--code-red)
  --color-code-blue: var(--code-blue)
  --color-code-white: var(--code-base)
  --color-code-teal: var(--code-teal)
  --color-code-comment: var(--code-comment)
defaults:
  --font-display-face: var(--font-fraunces)
  --type-body-size: 16px
  # Default pairing — mirrors DEFAULT_PAIRING_ID, and covers both the server
  # render and visitors without JavaScript.
  --font-text-face: var(--font-source-sans)
  --font-mono-face: var(--font-jetbrains-mono)
  --type-body-lh: "1.62"
pairings:
  source-sans:
    --font-text-face: var(--font-source-sans)
    --font-mono-face: var(--font-jetbrains-mono)
    --type-body-lh: "1.62"
  inter-tight:
    --font-text-face: var(--font-inter-tight)
    --font-mono-face: var(--font-jetbrains-mono)
    --type-body-lh: "1.65"
  public-sans:
    --font-text-face: var(--font-public-sans)
    --font-mono-face: var(--font-jetbrains-mono)
    --type-body-lh: "1.65"
  plex-sans:
    --font-text-face: var(--font-plex-sans)
    --font-mono-face: var(--font-plex-mono)
    --type-body-lh: "1.65"
  libre-franklin:
    --font-text-face: var(--font-libre-franklin)
    --font-mono-face: var(--font-jetbrains-mono)
    --type-body-lh: "1.65"
  figtree:
    --font-text-face: var(--font-figtree)
    --font-mono-face: var(--font-jetbrains-mono)
    --type-body-lh: "1.62"
modes:
  light:
    --color-bg: oklch(0.967 0.007 88.643)
    --color-bg-panel: oklch(1 0 0)
    --color-bg-sidebar: oklch(0.946 0.01 87.472)
    --color-bg-hover: oklch(0.92 0.013 86.832)
    --color-bg-active: oklch(0.943 0.017 187.886)
    --color-border: oklch(0.895 0.012 84.58)
    --color-border-hi: oklch(0.833 0.014 88.698)
    --color-ink: oklch(0.263 0.011 285.61)
    --color-ink-2: oklch(0.342 0.007 286.029)
    # Darkened from oklch(0.53 0.011 286.024): on --color-bg-hover the old value measured 4.17:1,
    # under the 4.5 AA floor this ramp claims. See the note above ink-4.
    --color-ink-3: oklch(0.495 0.011 285.99)
    --color-ink-4: oklch(0.653 0.01 292.682)
    --color-accent: oklch(0.466 0.059 195.327)
    --color-accent-2: oklch(0.344 0.043 195.338)
    --color-accent-l: oklch(0.88 0.03 196.625)
    --color-accent-xl: oklch(0.957 0.01 196.996)
    --color-accent-text: oklch(0.466 0.059 195.327)
    --color-on-accent: oklch(1 0 0)
    # Focus rings are neutral, not brand. A teal ring lands on teal-accented
    # controls and stops reading as a ring, and against the rest of the palette
    # it competes with the accent's real job of marking the active thing.
    # Near-black here, near-white in the dark themes — the same value as the
    # primary ink, which is the highest-contrast neutral each theme has.
    --color-focus-ring: oklch(0.263 0.011 285.61)
    --grid-primary: rgba(44, 100, 100, 0.06)
    --grid-faint: rgba(44, 100, 100, 0.025)
    --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)
    --shadow-md: 0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)
    --shadow-lg: 0 12px 48px rgba(0, 0, 0, 0.14), 0 4px 12px rgba(0, 0, 0, 0.06)
    --shadow-inset: inset 0 2px 4px rgba(0, 0, 0, 0.07), inset 0 4px 8px rgba(0, 0, 0, 0.04), inset 0 -1px 2px rgba(255, 255, 255, 0.5)
    # A thumb sitting *inside* a recessed well — the segmented control's
    # selected segment. Not the same job as --shadow-sm, which lifts a card off
    # the page: the well around this one already establishes the depth, so all
    # this has to do is agree with the well's lighting. Light from above, so a
    # lit top edge and a short shadow cast down onto the well floor.
    --shadow-thumb: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 1px 2px rgba(0, 0, 0, 0.09)
    # The floating action button. Same idea as the thumb — light from above —
    # but this one genuinely hovers over the page, so it casts as well as
    # catching. The lit top edge is what makes a flat disc read as domed.
    --shadow-fab: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 6px 16px -4px rgba(0, 0, 0, 0.26), 0 2px 6px -2px rgba(0, 0, 0, 0.16)
    # A hair lighter along the top of the fill, so the disc has a direction
    # rather than being one flat colour. Kept under ~10% — past that it stops
    # reading as light and starts reading as a second colour.
    --fab-fill: linear-gradient( to bottom, color-mix(in oklch, var(--color-accent) 91%, white), var(--color-accent) )
    # The drawer the FAB opens, given the same lighting. It can't use the FAB's
    # trick here — the panel is already pure white, so a lit top edge has
    # nowhere to go — so the gradient runs the other way and lets the foot fall
    # into shade. Same story either way: one end of the surface is nearer the
    # light than the other.
    # The foot is derived from the page background rather than by darkening the
    # panel, so it lands in the same warm family as the paper the card is lying
    # on. Darkening pure white gives a neutral grey, which reads cool here.
    --panel-fill: linear-gradient( to bottom, var(--color-bg-panel), oklch(from var(--color-bg) calc(l + 0.007) c h) )
    # The recessed strip a panel's controls sit in, and the hairline along its
    # top. Exactly one of the two is ever visible: a tone step and a rule are
    # two ways of saying the same thing, and drawing both is what made the
    # bottom of the mobile nav read as a stack of boxes.
    # Which one does the work is decided by how much tonal room the theme has.
    # Light has almost none — the panel is pure white and the well below it is
    # --color-bg at 0.967, so a tray tucked between them lands inside 3% of
    # lightness and disappears, while a tray darker than the well makes the well
    # look raised instead of sunk. So light draws the rule and leaves the fill
    # alone; the dark themes have room to spare and use the fill. Same
    # asymmetry, and the same cause, as --panel-fill's direction flip.
    --panel-tray: transparent
    --panel-tray-edge: var(--color-border)
    --color-success: oklch(0.683 0.114 162.37)
    --color-success-bg: oklch(0.982 0.018 155.826)
    --color-info: oklch(0.546 0.215 262.881)
    --color-info-bg: oklch(0.97 0.014 254.604)
    --color-warning: oklch(0.66584 0.15742 58.31834)
    --color-warning-bg: oklch(0.987 0.021 95.277)
    --color-danger: oklch(0.577 0.215 27.325)
    --color-danger-bg: oklch(0.971 0.013 17.38)
    # Status colours as *text*. The fills above are tuned to read as a dot or a
    # bar; at 9px in a grade badge the same green measured 2.13:1. Same split as
    # the career ramp — one hue, two jobs, two values.
    --color-success-text: oklch(0.448 0.108 151.328)
    --color-warning-text: oklch(0.473 0.125 46.201)
    --color-danger-text: oklch(0.505 0.19 27.518)
    --code-bg: oklch(0.961 0.007 88.643)
    --code-text: oklch(0.351 0.01 285.856)
    --code-green: oklch(0.439 0.118 148.065)
    --code-yellow: oklch(0.466 0.137 43.346)
    --code-purple: oklch(0.563 0.207 294.969)
    --code-red: oklch(0.552 0.205 24.525)
    --code-blue: oklch(0.451 0.164 258.179)
    --code-base: oklch(0.351 0.01 285.856)
    --code-teal: oklch(0.49938 0.08268 199.25786)
    # Darkened from oklch(0.565 0.019 250.968) (4.06:1 on --code-bg). Comments are prose, and
    # often the part of a snippet doing the explaining.
    --code-comment: oklch(0.503 0.021 253.465)
    # Pure black at 10%, never a tinted neutral: a tinted line picks up the
    # surface behind the image and reads as grime along the edge rather than a
    # boundary. Dark themes use pure white at the same alpha.
    --image-outline: rgb(0 0 0 / 0.1)
    --scroll-gutter: hsl(0deg 0% 92%)
    --color-selection-bg: var(--color-accent)
    --color-selection-text: var(--color-on-accent)
    # ── Career timeline: label colours ──────────────────────────────
    # The chart bars are painted with the vivid -500 hexes in CareerView, and
    # the org link beside each row used to reuse that exact value as text.
    # A 12px "Sticker Mule" in oklch(0.769 0.165 70.08) lands at 1.69:1 on the light panel —
    # the same colour is fine as a 20px block of fill and unreadable as a
    # word. These are the -800s, for the text half of that job only; the
    # dark themes get the -400s below, where the polarity flips. The -700s
    # cleared white but not --color-bg-hover, which is the row you are on
    # when you are actually reading one of these.
    --career-amber: oklch(0.473 0.125 46.201)
    --career-sky: oklch(0.443 0.1 240.79)
    --career-green: oklch(0.448 0.108 151.328)
    --career-blue: oklch(0.424 0.181 265.638)
    --career-fuchsia: oklch(0.452 0.192 324.591)
    --career-teal: oklch(0.437 0.071 188.216)
    --career-red: oklch(0.444 0.161 26.899)
    --career-slate: oklch(0.372 0.039 257.287)
    --career-violet: oklch(0.432 0.211 292.759)
  dim:
    --color-bg: oklch(0.24 0.01 276.674)
    --color-bg-panel: oklch(0.271 0.013 279.056)
    --color-bg-sidebar: oklch(0.223 0.01 276.612)
    --color-bg-hover: oklch(0.31 0.015 274.409)
    --color-bg-active: oklch(0.31 0.029 195.76)
    --color-border: oklch(0.31 0.015 274.409)
    --color-border-hi: oklch(0.362 0.019 273.349)
    --color-ink: oklch(0.876 0.008 91.492)
    --color-ink-2: oklch(0.774 0.01 87.485)
    # Lightened from oklch(0.655 0.013 296.209): 4.13:1 on hover and 4.08:1 on active, both under AA.
    --color-ink-3: oklch(0.7 0.013 296.24)
    --color-ink-4: oklch(0.516 0.016 295.014)
    --color-accent: oklch(0.625 0.075 195.399)
    --color-accent-2: oklch(0.733 0.077 195.598)
    --color-accent-l: oklch(0.346 0.04 195.475)
    --color-accent-xl: oklch(0.282 0.03 195.58)
    --color-accent-text: oklch(0.733 0.077 195.598)
    # Ink, not white. The dark themes' accent is a mid teal, so white sits at
    # 3.45:1 on it — and the primary Button lightens the fill on hover, which
    # drops it to 2.89:1. Dark ink reverses both: 5.56:1 at rest, 6.63:1 hovered.
    --color-on-accent: oklch(0.169 0.004 285.951)
    --color-focus-ring: oklch(0.876 0.008 91.492)
    --grid-primary: rgba(74, 150, 150, 0.07)
    --grid-faint: rgba(74, 150, 150, 0.028)
    # Rings, not shadows. A stacked black shadow is depth you can only see
    # against a light surface — on oklch(0.24 0.01 276.674) it lands on near-black and
    # disappears, which is why panels, the palette and the mobile nav all read
    # as flat here while looking raised in light mode. A low-opacity white ring
    # is what separates surfaces in a dark theme; the wider blur stays only on
    # the top elevation, where something genuinely floats over the page.
    --shadow-sm: 0 0 0 1px rgba(255, 255, 255, 0.06)
    --shadow-md: 0 0 0 1px rgba(255, 255, 255, 0.09)
    # Cast shadow and a lit top edge, so a floating panel reads as a card lying
    # over the page rather than a hole cut into it.
    # No ring here, unlike --shadow-sm and --shadow-md. Those sit on elements
    # that draw no border of their own, so the ring *is* their edge. Everything
    # at this elevation comes through Surface, which always draws
    # `border border-(--color-border)` — a ring as well gave the mobile nav and
    # the command palette two outlines a pixel apart, brightest in dim and dark
    # where the ring was the lighter of the two. The lit edge stays: it is
    # inset, so it describes the top face rather than tracing the outline
    # again.
    --shadow-lg: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 16px 48px rgba(0, 0, 0, 0.5)
    --shadow-inset: inset 0 2px 4px rgba(0, 0, 0, 0.3), inset 0 4px 10px rgba(0, 0, 0, 0.2), inset 0 -1px 1px rgba(255, 255, 255, 0.04), inset 0 -2px 4px rgba(255, 255, 255, 0.02)
    # Directional, like the well it sits in. A uniform ring here read as a grey
    # halo: it implies light arriving from every side at once, while the well
    # two pixels away is lit from above.
    --shadow-thumb: inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 1px 2px rgba(0, 0, 0, 0.45)
    # Brighter top edge than light mode: on a dark ground the cast shadow has
    # little room to work, so the highlight does most of the describing.
    --shadow-fab: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 8px 20px -6px rgba(0, 0, 0, 0.65), 0 2px 6px -2px rgba(0, 0, 0, 0.45)
    --fab-fill: linear-gradient( to bottom, color-mix(in oklch, var(--color-accent) 89%, white), var(--color-accent) )
    # Room to spare below the panel here, so the fill separates the tray and the
    # hairline stands down. Lands between --color-bg (the well) and the panel, so
    # the card reads panel → tray → well as one descent. Deliberately not
    # --color-bg-sidebar, tried first: in dim and dark that value is *darker than
    # the page*, which made the footer the darkest thing on screen and read as a
    # hole cut in the card rather than a shelf on it.
    --panel-tray: oklch(from var(--color-bg) calc(l + 0.015) c h)
    --panel-tray-edge: transparent
    # Runs the FAB's way here rather than light mode's: there *is* headroom
    # above a dark panel, so the top of the surface catches the light and the
    # lit edge in --shadow-lg is the sharp terminator on top of it.
    # Lifted with relative colour rather than mixed towards white. `white` is
    # achromatic, so its hue is `none`, and the mix hands `none` back as the
    # result's hue — hue 0. That turned the top of this cool-grey panel visibly
    # pink. Reading `c` and `h` straight off the source keeps the lift on the
    # panel's own axis, which is all a light source does to a surface.
    --panel-fill: linear-gradient( to bottom, oklch(from var(--color-bg-panel) calc(l + 0.032) c h), var(--color-bg-panel) )
    --color-success: oklch(0.683 0.114 162.37)
    --color-success-bg: oklch(0.28 0.034 156.99)
    --color-info: oklch(0.714 0.143 254.624)
    --color-info-bg: oklch(0.282 0.034 255.804)
    --color-warning: oklch(0.837 0.164 84.429)
    --color-warning-bg: oklch(0.266 0.024 89.427)
    --color-danger: oklch(0.711 0.166 22.216)
    --color-danger-bg: oklch(0.25 0.019 18.495)
    # Status colours as text — the bright end reads on a dark panel.
    --color-success-text: oklch(0.8 0.182 151.711)
    --color-warning-text: oklch(0.837 0.164 84.429)
    --color-danger-text: oklch(0.711 0.166 22.216)
    --code-bg: oklch(0.224 0.014 278.83)
    --code-text: oklch(0.871 0.005 286.286)
    --code-green: oklch(0.905 0.123 139.389)
    --code-yellow: oklch(0.921 0.12 94.117)
    --code-purple: oklch(0.809 0.128 309.295)
    --code-red: oklch(0.749 0.151 21.33)
    --code-blue: oklch(0.86 0.086 227.1)
    --code-base: oklch(0.92 0.005 286.294)
    --code-teal: oklch(0.829 0.092 180.699)
    # Lightened from oklch(0.551 0.023 264.364) (3.9:1 on --code-bg).
    --code-comment: oklch(0.666 0.024 256.762)
    --image-outline: rgb(255 255 255 / 0.1)
    --scroll-gutter: hsl(225deg 13% 15%)
    --color-selection-bg: var(--color-accent)
    --color-selection-text: var(--color-on-accent)
    # Career timeline label colours — the -400s. On a near-black panel the
    # bright end of each ramp is the readable one, the mirror of light mode.
    --career-amber: oklch(0.837 0.164 84.429)
    --career-sky: oklch(0.754 0.139 232.661)
    --career-green: oklch(0.8 0.182 151.711)
    --career-blue: oklch(0.714 0.143 254.624)
    --career-fuchsia: oklch(0.748 0.207 322.16)
    --career-teal: oklch(0.785 0.133 181.912)
    --career-slate: oklch(0.711 0.035 256.788)
    --career-red: oklch(0.711 0.166 22.216)
    --career-violet: oklch(0.709 0.159 293.541)
  dark:
    --color-bg: oklch(0.169 0.004 285.951)
    --color-bg-panel: oklch(0.201 0.004 286.04)
    --color-bg-sidebar: oklch(0.155 0.004 285.899)
    --color-bg-hover: oklch(0.237 0.008 285.806)
    --color-bg-active: oklch(0.248 0.019 195.981)
    --color-border: oklch(0.254 0.007 285.856)
    --color-border-hi: oklch(0.304 0.011 285.745)
    --color-ink: oklch(0.876 0.008 91.492)
    --color-ink-2: oklch(0.748 0.01 87.488)
    # Nudged from oklch(0.631 0.012 297.486), which passed at only 4.58:1 on active — enough
    # headroom to match the other two themes' ~4.8 floor.
    --color-ink-3: oklch(0.644 0.012 297.495)
    --color-ink-4: oklch(0.473 0.016 294.949)
    --color-accent: oklch(0.625 0.075 195.399)
    --color-accent-2: oklch(0.772 0.074 195.73)
    --color-accent-l: oklch(0.311 0.034 195.545)
    --color-accent-xl: oklch(0.223 0.018 195.926)
    --color-accent-text: oklch(0.772 0.074 195.73)
    # See the dim theme's note — same accent, same reason.
    --color-on-accent: oklch(0.169 0.004 285.951)
    --color-focus-ring: oklch(0.876 0.008 91.492)
    --grid-primary: rgba(74, 150, 150, 0.08)
    --grid-faint: rgba(74, 150, 150, 0.03)
    # See the dim theme's note. Slightly brighter rings, since this ground is
    # darker still.
    --shadow-sm: 0 0 0 1px rgba(255, 255, 255, 0.07)
    --shadow-md: 0 0 0 1px rgba(255, 255, 255, 0.1)
    # See the dim theme's note on why there is no ring here.
    --shadow-lg: inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 16px 48px rgba(0, 0, 0, 0.6)
    --shadow-inset: inset 0 2px 4px rgba(0, 0, 0, 0.45), inset 0 4px 12px rgba(0, 0, 0, 0.3), inset 0 -1px 1px rgba(255, 255, 255, 0.06), inset 0 -2px 4px rgba(255, 255, 255, 0.03)
    --shadow-thumb: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 1px 2px rgba(0, 0, 0, 0.55)
    --shadow-fab: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 8px 20px -6px rgba(0, 0, 0, 0.75), 0 2px 6px -2px rgba(0, 0, 0, 0.55)
    --fab-fill: linear-gradient( to bottom, color-mix(in oklch, var(--color-accent) 89%, white), var(--color-accent) )
    --panel-tray: oklch(from var(--color-bg) calc(l + 0.015) c h)
    --panel-tray-edge: transparent
    --panel-fill: linear-gradient( to bottom, oklch(from var(--color-bg-panel) calc(l + 0.028) c h), var(--color-bg-panel) )
    --color-success: oklch(0.683 0.114 162.37)
    --color-success-bg: oklch(0.223 0.019 158.155)
    --color-info: oklch(0.714 0.143 254.624)
    --color-info-bg: oklch(0.235 0.033 263.623)
    --color-warning: oklch(0.837 0.164 84.429)
    --color-warning-bg: oklch(0.236 0.022 91.791)
    --color-danger: oklch(0.711 0.166 22.216)
    --color-danger-bg: oklch(0.216 0.02 18.801)
    # Status colours as text — the bright end reads on a dark panel.
    --color-success-text: oklch(0.8 0.182 151.711)
    --color-warning-text: oklch(0.837 0.164 84.429)
    --color-danger-text: oklch(0.711 0.166 22.216)
    --code-bg: oklch(0.179 0.004 285.981)
    --code-text: oklch(0.871 0.005 286.286)
    --code-green: oklch(0.905 0.123 139.389)
    --code-yellow: oklch(0.921 0.12 94.117)
    --code-purple: oklch(0.809 0.128 309.295)
    --code-red: oklch(0.749 0.151 21.33)
    --code-blue: oklch(0.86 0.086 227.1)
    --code-base: oklch(0.92 0.005 286.294)
    --code-teal: oklch(0.829 0.092 180.699)
    # Lightened from oklch(0.551 0.023 264.364) (3.9:1 on --code-bg).
    --code-comment: oklch(0.666 0.024 256.762)
    --image-outline: rgb(255 255 255 / 0.1)
    --scroll-gutter: hsl(240deg 10% 9%)
    --color-selection-bg: var(--color-accent)
    --color-selection-text: var(--color-on-accent)
    # Career timeline label colours — the -400s. On a near-black panel the
    # bright end of each ramp is the readable one, the mirror of light mode.
    --career-amber: oklch(0.837 0.164 84.429)
    --career-sky: oklch(0.754 0.139 232.661)
    --career-green: oklch(0.8 0.182 151.711)
    --career-blue: oklch(0.714 0.143 254.624)
    --career-fuchsia: oklch(0.748 0.207 322.16)
    --career-teal: oklch(0.785 0.133 181.912)
    --career-slate: oklch(0.711 0.035 256.788)
    --career-red: oklch(0.711 0.166 22.216)
    --career-violet: oklch(0.709 0.159 293.541)
---

# Jackyef

## Implementation workflow

1. Start with the closest example on `/design`. The examples live in
   `src/components/design-system/sections`. Check the component's actual props
   and an existing call site before changing its API.
2. Compose the page with shared UI from `src/components/common`. For example,
   `<Text variant="caption">Updated today</Text>` inherits its colour and size.
   Check `Heading`, `Text` and `SectionLabel` before choosing a raw size.
3. Use Tailwind's CSS variable shorthand, for example
   `bg-(--color-bg-panel) text-(--color-ink) border-(--color-border)`.
   Theme selectors resolve the values. Check keyboard focus, reduced motion,
   a narrow screen and all three themes. The contrast table on `/design`
   shows how each foreground reads against different surfaces.
4. For a shared change, update the example and the registry in
   `src/components/design-system/constants.ts`. For token changes, edit the
   YAML above and run `pnpm ds:theme`. Include `src/styles/theme.generated.css`
   in the same change. Run `pnpm typecheck`, `pnpm lint` and
   `pnpm test:conventions`. Lint compares generated CSS byte for byte.

## Theme structure

The project uses custom YAML sections for Tailwind v4 and runtime theme switching.
`theme` supplies Tailwind's font, breakpoint, animation, stacking and syntax
utilities. `defaults` sets the root fonts and reading size. `pairings` follows
the IDs in `src/utils/fonts/pairings.ts`. Each entry in `modes` supplies the
same CSS properties. Light also applies at the root before theme selection.

## Current roles from /design

- `--color-bg` — Page background.
- `--color-bg-panel` — Cards, dialogs, anything raised.
- `--color-bg-sidebar` — Sidebar.
- `--color-bg-hover` — Hover fill.
- `--color-bg-active` — Selected / active fill.
- `--color-border` — Default hairline.
- `--color-focus-ring` — Keyboard focus.
- `--color-border-hi` — Controls, scrollbar thumb.
- `--color-ink` — Headings, primary text.
- `--color-ink-2` — Body copy.
- `--color-ink-3` — Secondary / meta text.
- `--color-ink-4` — Decorative marks. For captions use `--color-ink-3` because ink-4 is too faint for reading.
- `--color-accent` — Fills and indicators.
- `--color-accent-2` — Secondary accent.
- `--color-accent-text` — Links, accent text and icons.
- `--color-accent-l` — Tinted fill.
- `--color-accent-xl` — Faintest tinted fill.
- `--color-on-accent` — Text on an accent fill.
- `--color-selection-bg` — Selection background.
- `--color-selection-text` — Selected text.
- `--color-success` — Success marker.
- `--color-success-text` — Success label.
- `--color-success-bg` — Success fill.
- `--color-info` — Info foreground.
- `--color-info-bg` — Info fill.
- `--color-warning` — Warning marker.
- `--color-warning-text` — Warning label.
- `--color-warning-bg` — Warning fill.
- `--color-danger` — Danger marker.
- `--color-danger-text` — Danger label.
- `--color-danger-bg` — Danger fill.
- `--code-bg` — Code block background.
- `--code-base` — Plain text and punctuation.
- `--code-comment` — Comments.
- `--code-red` — Tags and booleans.
- `--code-blue` — Functions and variables.
- `--code-green` — Strings.
- `--code-purple` — Keywords and numbers.
- `--code-yellow` — Operators, classes and attributes.
- `--code-teal` — Properties and methods.
- `--shadow-sm` — Resting cards, the default Surface.
- `--shadow-md` — Hover lift, toasts, code playgrounds.
- `--shadow-lg` — Dialogs, popovers, the font menu.
- `--shadow-inset` — Segmented control track.
- `--shadow-thumb` — Selected segment.
- `--shadow-fab` — Floating navigation button.

## Components

Shared UI lives in `src/components/common`. Read the adjacent `*.meta.ts`
for a usage example and its source, then check the implementation for props.
The front matter lists the covered exports in `sharedComponents`.
HorizontalDivider lives in the Divider folder.

MDXProvider, MDX internals and the highlight helper are infrastructure.
Empty limits and replacement lists mean no constraint has been agreed.

### Choosing a component

Reuse the closest variant. Compose shared parts for structural changes. Extend
a shared API for a recurring capability. Create a primitive when these options
cannot express the behavior. Document the change here, in metadata and on
`/design`, then verify it. The metadata's `whenNotToUse` entries guide review.
Use Heading for a section title and choose its HTML tag from the document
outline. For a compact group caption, SectionLabel accepts a heading tag.
Aim for one primary action per independent group. Review selectors with more
than five choices and check standalone touch targets at 44 × 44px or larger.

## Verification

Run `pnpm lint` for ESLint and the design validator. Layout is caller-owned.
Use variant props for shared visuals. Keep illustration palettes in the artwork
paths listed above. Shared controls inside artwork still use component contracts.
Arbitrary visual values and extra primary actions prompt review. A warning
does not block CI. Use explicit layout style objects on shared components.

The initial ESLint errors are counted by file and rule in
`eslint-suppressions.json`. When fixing one, run
`pnpm exec eslint src --prune-suppressions`. The validator tracks other
findings and legacy warnings by file, rule and source in `ds-baseline.json`.
Local lint prunes resolved entries. CI rejects stale counts. Commit reductions
with the fix. To debug a single edit, pipe hook JSON containing
`tool_input.file_path` into `node scripts/ds-validate.ts --hook`.
