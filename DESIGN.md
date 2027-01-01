---
version: alpha
name: Jacky Soft Controls
description: Editorial pages with tactile controls and one teal accent.
colors:
  surface-page: "{primitives.neutral.33}"
  surface-raised: oklch(1 0 0)
  surface-sidebar: "{primitives.neutral.54}"
  surface-hover: "{primitives.neutral.80}"
  surface-selected: "{primitives.neutral.57}"
  border: "{primitives.neutral.105}"
  border-strong: "{primitives.neutral.167}"
  content-primary: "{primitives.neutral.737}"
  content-secondary: "{primitives.neutral.658}"
  content-tertiary: "{primitives.neutral.505}"
  content-decorative: "{primitives.neutral.347}"
  accent: "{primitives.h200.534}"
  accent-secondary: "{primitives.h200.656}"
  accent-tint: "{primitives.h200.120}"
  accent-subtle: "{primitives.neutral.43}"
  accent-text: "{primitives.h200.534}"
  on-accent: oklch(1 0 0)
  focus-ring: "{primitives.neutral.737}"
  success: "{primitives.h160.317}"
  success-bg: "{primitives.neutral.18}"
  info: "{primitives.h260.454}"
  info-bg: "{primitives.neutral.30}"
  warning: "{primitives.h60.334}"
  warning-bg: "{primitives.h100.13}"
  danger: "{primitives.h30.423}"
  danger-bg: "{primitives.neutral.29}"
  success-text: "{primitives.h150.552}"
  warning-text: "{primitives.h50.527}"
  danger-text: "{primitives.h30.495}"
  selection-bg: var(--color-accent)
  selection-text: var(--color-on-accent)
  action-edge: "color-mix(in srgb, var(--color-accent) 65%, #181615)"
typography:
  hero:
    fontSize: clamp(40px, 5vw, 64px)
    lineHeight: "1.1"
    fontWeight: 700
    letterSpacing: -0.03em
  page:
    fontSize: clamp(32px, 4vw, 50px)
    lineHeight: "1.15"
    fontWeight: 700
    letterSpacing: -0.025em
  body:
    fontSize: 16px
    lineHeight: var(--type-body-lh)
  label:
    fontSize: 11px
    fontWeight: 600
    letterSpacing: 0.08em
  meta:
    fontSize: 12px
  caption:
    fontSize: 13px
  body-sm:
    fontSize: 14px
  action-compact:
    fontSize: 18px
  action:
    fontSize: 20px
    lineHeight: "1"
    fontWeight: 900
    letterSpacing: -0.018em
  action-featured:
    fontSize: 22px
rounded:
  nested: 7px
  surface: 8px
  track: 10px
  specimen: 11px
  action: 0.86em
  capsule: 9999px
spacing:
  action-x: 1em
  action-y: 0.69em
  action-icon: 0.42em
  control-gap: 0.6em
  group-gap: 1.2em
  target: 44px
primitives:
  neutral:
    "18": oklch(0.982 0.018 155.826)
    "29": oklch(0.971 0.013 17.38)
    "30": oklch(0.97 0.014 254.604)
    "33": oklch(0.967 0.007 88.643)
    "39": oklch(0.961 0.007 88.643)
    "43": oklch(0.957 0.01 196.996)
    "54": oklch(0.946 0.01 87.472)
    "57": oklch(0.943 0.017 187.886)
    "80": oklch(0.92 0.013 86.832)
    "81": oklch(0.92 0.005 286.294)
    "105": oklch(0.895 0.012 84.58)
    "124": oklch(0.876 0.008 91.492)
    "129": oklch(0.871 0.005 286.286)
    "167": oklch(0.833 0.014 88.698)
    "226": oklch(0.774 0.01 87.485)
    "252": oklch(0.748 0.01 87.488)
    "300": oklch(0.7 0.013 296.24)
    "347": oklch(0.653 0.01 292.682)
    "356": oklch(0.644 0.012 297.495)
    "484": oklch(0.516 0.016 295.014)
    "505": oklch(0.495 0.011 285.99)
    "527": oklch(0.473 0.016 294.949)
    "638": oklch(0.362 0.019 273.349)
    "649": oklch(0.351 0.01 285.856)
    "658": oklch(0.342 0.007 286.029)
    "690": oklch(0.31 0.015 274.409)
    "696": oklch(0.304 0.011 285.745)
    "729": oklch(0.271 0.013 279.056)
    "737": oklch(0.263 0.011 285.61)
    "746": oklch(0.254 0.007 285.856)
    "750": oklch(0.25 0.019 18.495)
    "752": oklch(0.248 0.019 195.981)
    "760": oklch(0.24 0.01 276.674)
    "763": oklch(0.237 0.008 285.806)
    "776": oklch(0.224 0.014 278.83)
    "777": oklch(0.223 0.01 276.612)
    "778": oklch(0.223 0.018 195.926)
    "779": oklch(0.223 0.019 158.155)
    "799": oklch(0.201 0.004 286.04)
    "821": oklch(0.179 0.004 285.981)
    "831": oklch(0.169 0.004 285.951)
    "845": oklch(0.155 0.004 285.899)
  h200:
    "120": oklch(0.88 0.03 196.625)
    "228": oklch(0.772 0.074 195.73)
    "267": oklch(0.733 0.077 195.598)
    "375": oklch(0.625 0.075 195.399)
    "501": oklch(0.49938 0.08268 199.25786)
    "534": oklch(0.466 0.059 195.327)
    "654": oklch(0.346 0.04 195.475)
    "656": oklch(0.344 0.043 195.338)
    "689": oklch(0.311 0.034 195.545)
    "690": oklch(0.31 0.029 195.76)
    "718": oklch(0.282 0.03 195.58)
  h160:
    "317": oklch(0.683 0.114 162.37)
    "720": oklch(0.28 0.034 156.99)
  h260:
    "289": oklch(0.711 0.035 256.788)
    "334": oklch(0.666 0.024 256.762)
    "454": oklch(0.546 0.215 262.881)
    "549": oklch(0.451 0.164 258.179)
    "628": oklch(0.372 0.039 257.287)
    "718": oklch(0.282 0.034 255.804)
    "765": oklch(0.235 0.033 263.623)
  h60:
    "334": oklch(0.66584 0.15742 58.31834)
  h100:
    "13": oklch(0.987 0.021 95.277)
  h30:
    "423": oklch(0.577 0.215 27.325)
    "495": oklch(0.505 0.19 27.518)
    "556": oklch(0.444 0.161 26.899)
  h150:
    "200": oklch(0.8 0.182 151.711)
    "552": oklch(0.448 0.108 151.328)
    "561": oklch(0.439 0.118 148.065)
  h50:
    "527": oklch(0.473 0.125 46.201)
  h40:
    "534": oklch(0.466 0.137 43.346)
  h290:
    "291": oklch(0.709 0.159 293.541)
    "437": oklch(0.563 0.207 294.969)
    "568": oklch(0.432 0.211 292.759)
  h20:
    "251": oklch(0.749 0.151 21.33)
    "289": oklch(0.711 0.166 22.216)
    "448": oklch(0.552 0.205 24.525)
    "784": oklch(0.216 0.02 18.801)
  h250:
    "286": oklch(0.714 0.143 254.624)
    "497": oklch(0.503 0.021 253.465)
  h240:
    "557": oklch(0.443 0.1 240.79)
  h270:
    "576": oklch(0.424 0.181 265.638)
  h320:
    "252": oklch(0.748 0.207 322.16)
    "548": oklch(0.452 0.192 324.591)
  h190:
    "563": oklch(0.437 0.071 188.216)
  h80:
    "163": oklch(0.837 0.164 84.429)
  h90:
    "79": oklch(0.921 0.12 94.117)
    "734": oklch(0.266 0.024 89.427)
    "764": oklch(0.236 0.022 91.791)
  h140:
    "95": oklch(0.905 0.123 139.389)
  h310:
    "191": oklch(0.809 0.128 309.295)
  h230:
    "140": oklch(0.86 0.086 227.1)
    "246": oklch(0.754 0.139 232.661)
  h180:
    "171": oklch(0.829 0.092 180.699)
    "215": oklch(0.785 0.133 181.912)
theme:
  font-sans: var(--font-text), system-ui, sans-serif
  font-serif: var(--font-display), Georgia, serif
  font-mono: var(--font-mono-face), ui-monospace, SFMono-Regular, monospace
  breakpoint-xs: 480px
  breakpoint-sm: 640px
  breakpoint-md: 768px
  breakpoint-lg: 1024px
  breakpoint-xl: 1280px
  breakpoint-2xl: 1536px
  animate-palette-in: palette-in 180ms cubic-bezier(0.32, 0.72, 0, 1) both
  animate-palette-overlay: palette-overlay-in 180ms cubic-bezier(0.32, 0.72, 0, 1) both
  z-sticky: "10"
  z-chrome-backdrop: "40"
  z-chrome-panel: "45"
  z-chrome-fab: "50"
  z-modal-backdrop: "60"
  z-modal: "65"
  z-popover: "70"
  color-code-green: var(--code-green)
  color-code-yellow: var(--code-yellow)
  color-code-purple: var(--code-purple)
  color-code-red: var(--code-red)
  color-code-blue: var(--code-blue)
  color-code-white: var(--code-base)
  color-code-teal: var(--code-teal)
  color-code-comment: var(--code-comment)
  font-display: var(--font-bricolage)
  font-text: var(--font-figtree)
  font-mono-face: var(--font-jetbrains-mono)
  type-body-lh: "1.62"
  font-action: var(--font-source-sans), sans-serif
  font-key: var(--font-inter-tight), sans-serif
  font-weight-key: "800"
  tracking-key: -0.025em
  ease-release: cubic-bezier(0.2, 1.8, 0.4, 1)
  shadow-action-pressed: 0 0.04em var(--color-action-edge), 0 0.05em 0.1em rgb(0 0 0 / 0.2)
  duration-feedback: 130ms
  duration-button: 180ms
  duration-lift: 200ms
  duration-title: 210ms
  duration-segment: 240ms
  duration-preview: 340ms
  duration-press: 65ms
  duration-slide: 220ms
  duration-release: 250ms
modes:
  light:
    grid-primary: rgba(44, 100, 100, 0.06)
    grid-faint: rgba(44, 100, 100, 0.025)
    shadow-card: 0 1px 3px rgba(0, 0, 0, 0.06), 0 1px 2px rgba(0, 0, 0, 0.04)
    shadow-lift: 0 4px 16px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.04)
    shadow-overlay: 0 12px 48px rgba(0, 0, 0, 0.14), 0 4px 12px rgba(0, 0, 0, 0.06)
    shadow-inset: inset 0 2px 4px rgba(0, 0, 0, 0.07), inset 0 4px 8px rgba(0, 0, 0, 0.04), inset 0 -1px 2px rgba(255, 255, 255, 0.5)
    shadow-thumb: inset 0 1px 0 rgba(255, 255, 255, 0.6), 0 1px 2px rgba(0, 0, 0, 0.09)
    shadow-fab: inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 6px 16px -4px rgba(0, 0, 0, 0.26), 0 2px 6px -2px rgba(0, 0, 0, 0.16)
    fab-fill: linear-gradient( to bottom, color-mix(in oklch, var(--color-accent) 91%, white), var(--color-accent) )
    panel-fill: linear-gradient( to bottom, var(--color-surface-raised), oklch(from var(--color-surface-page) calc(l + 0.007) c h) )
    panel-tray: transparent
    panel-tray-edge: var(--color-border)
    code-bg: "{primitives.neutral.39}"
    code-text: "{primitives.neutral.649}"
    code-green: "{primitives.h150.561}"
    code-yellow: "{primitives.h40.534}"
    code-purple: "{primitives.h290.437}"
    code-red: "{primitives.h20.448}"
    code-blue: "{primitives.h260.549}"
    code-base: "{primitives.neutral.649}"
    code-teal: "{primitives.h200.501}"
    code-comment: "{primitives.h250.497}"
    image-outline: rgb(0 0 0 / 0.1)
    scroll-gutter: hsl(0deg 0% 92%)
    career-amber: "{primitives.h50.527}"
    career-sky: "{primitives.h240.557}"
    career-green: "{primitives.h150.552}"
    career-blue: "{primitives.h270.576}"
    career-fuchsia: "{primitives.h320.548}"
    career-teal: "{primitives.h190.563}"
    career-red: "{primitives.h30.556}"
    career-slate: "{primitives.h260.628}"
    career-violet: "{primitives.h290.568}"
    background-image-action-face: linear-gradient(175deg, color-mix(in srgb, white 14%, var(--color-accent)), var(--color-accent) 85%)
    background-image-dock-face: "linear-gradient(#373430, #211f1d)"
    background-image-cap-face: "linear-gradient(165deg, #fffef9, #f4ede2)"
    shadow-action: inset 0 0.08em 0.08em rgb(255 255 255 / 73%), inset 0 -0.12em 0.2em color-mix(in srgb, var(--color-action-edge) 15%, transparent), 0 0.17em var(--color-action-edge), 0 0.32em 0.35em color-mix(in srgb, var(--color-action-edge) 28%, transparent)
  dim:
    color-surface-page: "{primitives.neutral.760}"
    color-surface-raised: "{primitives.neutral.729}"
    color-surface-sidebar: "{primitives.neutral.777}"
    color-surface-hover: "{primitives.neutral.690}"
    color-surface-selected: "{primitives.h200.690}"
    color-border: "{primitives.neutral.690}"
    color-border-strong: "{primitives.neutral.638}"
    color-content-primary: "{primitives.neutral.124}"
    color-content-secondary: "{primitives.neutral.226}"
    color-content-tertiary: "{primitives.neutral.300}"
    color-content-decorative: "{primitives.neutral.484}"
    color-accent: "{primitives.h200.375}"
    color-accent-secondary: "{primitives.h200.267}"
    color-accent-tint: "{primitives.h200.654}"
    color-accent-subtle: "{primitives.h200.718}"
    color-accent-text: "{primitives.h200.267}"
    color-on-accent: "{primitives.neutral.831}"
    color-focus-ring: "{primitives.neutral.124}"
    grid-primary: rgba(74, 150, 150, 0.07)
    grid-faint: rgba(74, 150, 150, 0.028)
    shadow-card: 0 0 0 1px rgba(255, 255, 255, 0.06)
    shadow-lift: 0 0 0 1px rgba(255, 255, 255, 0.09)
    shadow-overlay: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 16px 48px rgba(0, 0, 0, 0.5)
    shadow-inset: inset 0 2px 4px rgba(0, 0, 0, 0.3), inset 0 4px 10px rgba(0, 0, 0, 0.2), inset 0 -1px 1px rgba(255, 255, 255, 0.04), inset 0 -2px 4px rgba(255, 255, 255, 0.02)
    shadow-thumb: inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 1px 2px rgba(0, 0, 0, 0.45)
    shadow-fab: inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 8px 20px -6px rgba(0, 0, 0, 0.65), 0 2px 6px -2px rgba(0, 0, 0, 0.45)
    fab-fill: linear-gradient( to bottom, color-mix(in oklch, var(--color-accent) 89%, white), var(--color-accent) )
    panel-tray: oklch(from var(--color-surface-page) calc(l + 0.015) c h)
    panel-tray-edge: transparent
    panel-fill: linear-gradient( to bottom, oklch(from var(--color-surface-raised) calc(l + 0.032) c h), var(--color-surface-raised) )
    color-success: "{primitives.h160.317}"
    color-success-bg: "{primitives.h160.720}"
    color-info: "{primitives.h250.286}"
    color-info-bg: "{primitives.h260.718}"
    color-warning: "{primitives.h80.163}"
    color-warning-bg: "{primitives.h90.734}"
    color-danger: "{primitives.h20.289}"
    color-danger-bg: "{primitives.neutral.750}"
    color-success-text: "{primitives.h150.200}"
    color-warning-text: "{primitives.h80.163}"
    color-danger-text: "{primitives.h20.289}"
    code-bg: "{primitives.neutral.776}"
    code-text: "{primitives.neutral.129}"
    code-green: "{primitives.h140.95}"
    code-yellow: "{primitives.h90.79}"
    code-purple: "{primitives.h310.191}"
    code-red: "{primitives.h20.251}"
    code-blue: "{primitives.h230.140}"
    code-base: "{primitives.neutral.81}"
    code-teal: "{primitives.h180.171}"
    code-comment: "{primitives.h260.334}"
    image-outline: rgb(255 255 255 / 0.1)
    scroll-gutter: hsl(225deg 13% 15%)
    color-selection-bg: var(--color-accent)
    color-selection-text: var(--color-on-accent)
    career-amber: "{primitives.h80.163}"
    career-sky: "{primitives.h230.246}"
    career-green: "{primitives.h150.200}"
    career-blue: "{primitives.h250.286}"
    career-fuchsia: "{primitives.h320.252}"
    career-teal: "{primitives.h180.215}"
    career-slate: "{primitives.h260.289}"
    career-red: "{primitives.h20.289}"
    career-violet: "{primitives.h290.291}"
    color-action-edge: "color-mix(in srgb, var(--color-accent) 47%, #101013)"
    background-image-action-face: linear-gradient(175deg, color-mix(in srgb, white 34%, var(--color-accent)), var(--color-accent) 85%)
    background-image-dock-face: linear-gradient(var(--color-surface-hover), var(--color-surface-sidebar))
    background-image-cap-face: linear-gradient(160deg, color-mix(in srgb, var(--color-border-strong) 84%, white), var(--color-surface-hover))
    shadow-action: inset 0 0.08em 0.08em rgb(255 255 255 / 50%), inset 0 -0.12em 0.2em color-mix(in srgb, var(--color-action-edge) 15%, transparent), 0 0.17em var(--color-action-edge), 0 0.32em 0.35em rgb(0 0 0 / 40%)
  dark:
    color-surface-page: "{primitives.neutral.831}"
    color-surface-raised: "{primitives.neutral.799}"
    color-surface-sidebar: "{primitives.neutral.845}"
    color-surface-hover: "{primitives.neutral.763}"
    color-surface-selected: "{primitives.neutral.752}"
    color-border: "{primitives.neutral.746}"
    color-border-strong: "{primitives.neutral.696}"
    color-content-primary: "{primitives.neutral.124}"
    color-content-secondary: "{primitives.neutral.252}"
    color-content-tertiary: "{primitives.neutral.356}"
    color-content-decorative: "{primitives.neutral.527}"
    color-accent: "{primitives.h200.375}"
    color-accent-secondary: "{primitives.h200.228}"
    color-accent-tint: "{primitives.h200.689}"
    color-accent-subtle: "{primitives.neutral.778}"
    color-accent-text: "{primitives.h200.228}"
    color-on-accent: "{primitives.neutral.831}"
    color-focus-ring: "{primitives.neutral.124}"
    grid-primary: rgba(74, 150, 150, 0.08)
    grid-faint: rgba(74, 150, 150, 0.03)
    shadow-card: 0 0 0 1px rgba(255, 255, 255, 0.07)
    shadow-lift: 0 0 0 1px rgba(255, 255, 255, 0.1)
    shadow-overlay: inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 16px 48px rgba(0, 0, 0, 0.6)
    shadow-inset: inset 0 2px 4px rgba(0, 0, 0, 0.45), inset 0 4px 12px rgba(0, 0, 0, 0.3), inset 0 -1px 1px rgba(255, 255, 255, 0.06), inset 0 -2px 4px rgba(255, 255, 255, 0.03)
    shadow-thumb: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 1px 2px rgba(0, 0, 0, 0.55)
    shadow-fab: inset 0 1px 0 rgba(255, 255, 255, 0.24), 0 8px 20px -6px rgba(0, 0, 0, 0.75), 0 2px 6px -2px rgba(0, 0, 0, 0.55)
    fab-fill: linear-gradient( to bottom, color-mix(in oklch, var(--color-accent) 89%, white), var(--color-accent) )
    panel-tray: oklch(from var(--color-surface-page) calc(l + 0.015) c h)
    panel-tray-edge: transparent
    panel-fill: linear-gradient( to bottom, oklch(from var(--color-surface-raised) calc(l + 0.028) c h), var(--color-surface-raised) )
    color-success: "{primitives.h160.317}"
    color-success-bg: "{primitives.neutral.779}"
    color-info: "{primitives.h250.286}"
    color-info-bg: "{primitives.h260.765}"
    color-warning: "{primitives.h80.163}"
    color-warning-bg: "{primitives.h90.764}"
    color-danger: "{primitives.h20.289}"
    color-danger-bg: "{primitives.h20.784}"
    color-success-text: "{primitives.h150.200}"
    color-warning-text: "{primitives.h80.163}"
    color-danger-text: "{primitives.h20.289}"
    code-bg: "{primitives.neutral.821}"
    code-text: "{primitives.neutral.129}"
    code-green: "{primitives.h140.95}"
    code-yellow: "{primitives.h90.79}"
    code-purple: "{primitives.h310.191}"
    code-red: "{primitives.h20.251}"
    code-blue: "{primitives.h230.140}"
    code-base: "{primitives.neutral.81}"
    code-teal: "{primitives.h180.171}"
    code-comment: "{primitives.h260.334}"
    image-outline: rgb(255 255 255 / 0.1)
    scroll-gutter: hsl(240deg 10% 9%)
    color-selection-bg: var(--color-accent)
    color-selection-text: var(--color-on-accent)
    career-amber: "{primitives.h80.163}"
    career-sky: "{primitives.h230.246}"
    career-green: "{primitives.h150.200}"
    career-blue: "{primitives.h250.286}"
    career-fuchsia: "{primitives.h320.252}"
    career-teal: "{primitives.h180.215}"
    career-slate: "{primitives.h260.289}"
    career-red: "{primitives.h20.289}"
    career-violet: "{primitives.h290.291}"
    color-action-edge: "color-mix(in srgb, var(--color-accent) 47%, #101013)"
    background-image-action-face: linear-gradient(175deg, color-mix(in srgb, white 34%, var(--color-accent)), var(--color-accent) 85%)
    background-image-dock-face: linear-gradient(var(--color-surface-hover), var(--color-surface-sidebar))
    background-image-cap-face: linear-gradient(160deg, color-mix(in srgb, var(--color-border-strong) 84%, white), var(--color-surface-hover))
    shadow-action: inset 0 0.08em 0.08em rgb(255 255 255 / 50%), inset 0 -0.12em 0.2em color-mix(in srgb, var(--color-action-edge) 15%, transparent), 0 0.17em var(--color-action-edge), 0 0.32em 0.35em rgb(0 0 0 / 40%)
pairings:
  source-sans:
    font-display: var(--font-fraunces)
    font-text: var(--font-source-sans)
    font-mono-face: var(--font-jetbrains-mono)
    type-body-lh: "1.62"
  inter-tight:
    font-display: var(--font-fraunces)
    font-text: var(--font-inter-tight)
    font-mono-face: var(--font-jetbrains-mono)
    type-body-lh: "1.65"
  public-sans:
    font-display: var(--font-fraunces)
    font-text: var(--font-public-sans)
    font-mono-face: var(--font-jetbrains-mono)
    type-body-lh: "1.65"
  plex-sans:
    font-display: var(--font-fraunces)
    font-text: var(--font-plex-sans)
    font-mono-face: var(--font-plex-mono)
    type-body-lh: "1.65"
  libre-franklin:
    font-display: var(--font-fraunces)
    font-text: var(--font-libre-franklin)
    font-mono-face: var(--font-jetbrains-mono)
    type-body-lh: "1.65"
  figtree:
    font-display: var(--font-bricolage)
    font-text: var(--font-figtree)
    font-mono-face: var(--font-jetbrains-mono)
    type-body-lh: "1.62"
deprecated:
  color-bg: color-surface-page
  color-bg-panel: color-surface-raised
  color-bg-sidebar: color-surface-sidebar
  color-bg-hover: color-surface-hover
  color-bg-active: color-surface-selected
  color-ink: color-content-primary
  color-ink-2: color-content-secondary
  color-ink-3: color-content-tertiary
  color-ink-4: color-content-decorative
  color-border-hi: color-border-strong
  color-accent-2: color-accent-secondary
  color-accent-l: color-accent-tint
  color-accent-xl: color-accent-subtle
  shadow-sm: shadow-card
  shadow-md: shadow-lift
  shadow-lg: shadow-overlay
  font-text-face: font-text
  font-display-face: font-display
  type-body-size: text-body
---
# Jacky Soft Controls

Use the editorial hierarchy for reading. Reserve physical depth for interactive parts. Match the saved examples in [.agents/skills/jacky-soft-controls](.agents/skills/jacky-soft-controls/SKILL.md).

Edit the front matter, then run `pnpm ds:theme`. Light uses colors plus modes.light. Primitives group neutrals and hues by rounded hue angle and inverse lightness. Dim and Dark override the same roles. The deprecated map keeps legacy CSS names available during migration. Tailwind uses its default spacing scale.

## Color

- **surface-page** — Reading canvas. Use behind pages and articles.
- **surface-raised** — Raised plane. Use for cards, menus and dialogs.
- **surface-sidebar** — Navigation backdrop. Use behind persistent navigation.
- **surface-hover** — Pointer feedback. Use behind hovered rows.
- **surface-selected** — Persistent selection. Use behind active navigation and options.
- **content-primary** — Strongest type. Use for headings and action labels.
- **content-secondary** — Reading ink. Use for paragraphs and descriptions.
- **content-tertiary** — Supporting ink. Use for timestamps, captions and section labels.
- **content-decorative** — Redundant marks. Use for separators and icons repeating adjacent text.
- **border** — Hairline. Use between sections.
- **border-strong** — Defined boundary. Use on controls and scrollbar thumbs.
- **focus-ring** — Keyboard indicator. Use around the stationary hit area.
- **accent** — Brand fill. Use for the primary action or active indicator.
- **accent-secondary** — Alternate emphasis. Use for a stronger accent state.
- **accent-text** — Readable teal. Use for links and meaningful colored icons.
- **accent-tint** — Medium tint. Use for highlighted chip edges.
- **accent-subtle** — Soft tint. Use behind chip labels.
- **on-accent** — Contrasting ink. Use on filled controls.
- **selection-bg** — Highlight and foreground. Use as a pair for selected text.
- **selection-text** — Highlight and foreground. Use as a pair for selected text.
- **success** — Status markers. Use for dots and bars.
- **info** — Status markers. Use for dots and bars.
- **warning** — Status markers. Use for dots and bars.
- **danger** — Status markers. Use for dots and bars.
- **success-bg** — Status surfaces. Use behind corresponding markers.
- **info-bg** — Status surfaces. Use behind corresponding markers.
- **warning-bg** — Status surfaces. Use behind corresponding markers.
- **danger-bg** — Status surfaces. Use behind corresponding markers.
- **success-text** — Legible status text. Use for grade badges.
- **warning-text** — Legible status text. Use for grade badges.
- **danger-text** — Legible status text. Use for grade badges.
- **code-bg** — Use for code block backgrounds.
- **code-text** — Use for default snippet text.
- **code-base** — Use for punctuation.
- **code-comment** — Use for code comments.
- **code-red** — Use for tags and booleans.
- **code-blue** — Use for functions and variables.
- **code-green** — Use for string literals.
- **code-purple** — Use for keywords and numbers.
- **code-yellow** — Use for operators and attributes.
- **code-teal** — Use for properties and methods.
- **grid-primary** — Use for major blueprint lines.
- **grid-faint** — Use for minor blueprint lines.
- **image-outline** — Use for the thin boundary around images.
- **scroll-gutter** — Use for the scrollbar track.
- **career colors** — Chart label ink. Use for organization labels tied to chart colors.
- Avoid content-decorative for readable labels. It reaches only 2.31–3.20 across supported surfaces. Use content-tertiary instead.
- Avoid white text on Dim and Dark teal. It reaches 3.45. Use on-accent instead.
- Avoid marker fills as small grade text. The light success marker measured 2.13 on its badge. Use the corresponding status text token instead.

## Type, geometry and placement

- **font-display** — Use Bricolage Grotesque 700 with Figtree for the default pairing. Use Fraunces for the other reading choices, including the original Source Sans 3 pairing. Keep navigation and action type fixed across pairings.
- **font-text** — Use for prose using the selected reading face.
- **font-mono** — Use for code using the selected mono face.
- **text-hero** — Use for the home title.
- **text-page** — Use for page titles.
- **text-body** — Use for prose. Preserve reader overrides.
- **text-label** — Use for uppercase section labels.
- **text-meta** — Use for post dates and supporting details.
- **text-caption** — Use for captions and compact navigation.
- **text-body-sm** — Use for small body text and regular interface copy.
- **font-action** — Use uppercase Source Sans 3 at 900 for short commands, sidebar destinations, mobile navigation and section tabs so the label stays consistent when selected. Keep font names, theme choices, and prose in their natural case.
- **font-key** — Use for key legends and compact control labels with font-weight-key and tracking-key.
- **text-action-compact** — Use for compact tactile actions.
- **text-action** — Use for standard tactile actions.
- **text-action-featured** — Use for featured tactile actions.
- **radius-nested** — Use for inner segments.
- **radius-surface** — Use for independent surfaces.
- **radius-track** — Use for recessed control wells.
- **radius-specimen** — Use for design specimen frames.
- **radius-action** — Use for raised command faces.
- **radius-capsule** — Use for fully rounded docks and switches.
- **spacing-action-x** — Use for horizontal face padding.
- **spacing-action-y** — Use for vertical face padding.
- **spacing-action-icon** — Use between a command glyph and its label.
- **spacing-control-gap** — Use for space between neighboring controls.
- **spacing-group-gap** — Use for space between separate control groups.
- **spacing-target** — Use for the minimum stationary interactive area.
- **Tailwind scale** — Keep existing layout and editorial sizes available. Continue using the page padding utilities for columns.

## Materials and motion

- **shadow-card** — Use for resting cards.
- **shadow-lift** — Use for hover elevation and toasts.
- **shadow-overlay** — Use for dialogs and popovers.
- **shadow-inset** — Use for a recessed track.
- **shadow-thumb** — Use for the selected segment inside a track.
- **shadow-fab** — Use for the floating mobile menu button.
- **fab-fill** — Use for the floating mobile menu disc.
- **panel-fill** — Use for the mobile drawer surface.
- **panel-tray** — Use for the strip below the drawer contents.
- **panel-tray-edge** — Use for the hairline above the strip.
- **action-face** — Use for a single primary command per group.
- **action-edge** — Use on the solid lower edge.
- **shadow-action** — Use for the raised face at rest.
- **shadow-action-pressed** — Use while held to show lost height.
- **dock-face** — Use for grouped playback or transport actions. Segmented choices and section navigation use surface-hover with shadow-inset so the track follows the page theme. Raise only the selected cap.
- **cap-face** — Use for the selected or leading item in a dock.
- **duration-feedback** — Use for segmented text color.
- **duration-button** — Use for button feedback and palette entrance.
- **duration-lift** — Use for card elevation.
- **duration-title** — Use for article title scale.
- **duration-segment** — Use for segment selection.
- **duration-preview** — Use for lab preview transitions.
- **duration-press** — Use for the immediate downstroke.
- **duration-slide** — Use for thumb travel.
- **duration-release** — Use for the return to resting height.
- **ease-release** — Use for returning the face vertically. Keep the target stationary.
- **Existing animation and stacking tokens** — Use for palette entrance, modal layers, chrome, popovers and sticky navigation.

## Components

- `src/components/common` contains the shared system. Each folder has a typed `*.meta.ts` contract with the public export name, usage, tokens and an example. See [/design](/design) for live specimens.

- [Text](src/components/common/Text/Text.meta.ts) — Use the variant to set reading size and the color prop for emphasis.
- [PageHeader](src/components/common/PageHeader/PageHeader.meta.ts) — Introduce a page with a title and optional eyebrow. Use level 2 on later sections of stacked pages.
- [SectionLabel](src/components/common/SectionLabel/SectionLabel.meta.ts) — Name a group of controls or a navigation section.
- [Heading](src/components/common/Heading/Heading.meta.ts) — Select visual hierarchy with level and document semantics with as.
- [Surface](src/components/common/Surface/Surface.meta.ts) — Provide elevation, corner shape and a boundary for composed contents.
- [SegmentedControl](src/components/common/SegmentedControl/SegmentedControl.meta.ts) — Choose a single value from a short list. Null leaves the track empty.
- [Chip](src/components/common/Chip/Chip.meta.ts) — Label a category or a short piece of metadata.
- [TextLink](src/components/common/TextLink/TextLink.meta.ts) — Link a phrase in prose or use standalone for an independent destination.
- [Button](src/components/common/Button/Button.meta.ts) — Trigger an action. Use as={Link} and href for navigation requiring button emphasis.
- [TypewriterText](src/components/common/TypewriterText/TypewriterText.meta.ts) — Reveal a short phrase one character at a time.
- [StatusDot](src/components/common/StatusDot/StatusDot.meta.ts) — Show a decorative activity marker beside a readable label.
- [Card](src/components/common/Card/Card.meta.ts) — Group content with a shared padding choice and optional hover elevation.
- [Panel](src/components/common/Panel/Panel.meta.ts) — Explain a status or display an advisory with a title.
- [MDXProvider](src/components/common/MDX/MDX.meta.ts) — Render serialized MDX through the site component registry.
- [highlight](src/components/common/CodeHighlight/CodeHighlight.meta.ts) — Tokenize a code string with the registered Prism language. This export is a function.
- [AnimatedNumber](src/components/common/AnimatedNumber/AnimatedNumber.meta.ts) — Animate a numeric reading or show the loading sequence for a missing value.
- [Table](src/components/common/Table/Table.meta.ts) — Render tabular data with the compound table elements.
- [HorizontalDivider](src/components/common/Divider/Divider.meta.ts) — Separate sections of long-form content.
- [Mark](src/components/common/Mark/Mark.meta.ts) — Emphasize an inline passage as it comes into view.
