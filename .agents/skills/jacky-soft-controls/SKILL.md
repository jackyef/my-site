---
name: jacky-soft-controls
description: Design, implement, or review Jacky’s soft tactile UI for web or native projects. Use for the Jacky soft-controls style, theme-aware raised buttons, compact docks, recessed switches, and keycaps from the bundled studies. Apply when this visual direction is requested, not to every rounded interface.
---

# Jacky’s soft controls

A control should tell you **where your finger goes and how the part moves**. A raised face travels down, a thumb slides inside a well, and a selected item sits on its own cap. Give surrounding text and layout a flat surface so the controls carry that signal.

Start with [Ready up](references/21.png), [Pocket player](references/22.png) and [Daylight](references/23.png). Inspect the closest matching image below before drawing. Each image is a real saved design rendered at 676 CSS px wide. The backdrop and oversized scale are for inspection. In a product, place the control directly on the existing surface so its shadow has one clear landing plane.

## Site typography and navigation

- Pair Bricolage Grotesque 700 headings with Figtree 400 body text at 1.62 line height. The broad headings echo the controls while the lighter body keeps long articles readable. Preserve reader-selected pairings.
- Use uppercase Source Sans 3 at 900 for short navigation labels so they retain their weight when selected. Keep theme names and reading preferences in natural case to distinguish choices from commands.
- Recess segmented tracks in the theme’s hover neutral and raise only the selected cap so the current choice is clear in all themes. Reserve charcoal docks for grouped transport actions.
- In this project check the live examples at `/design`. Use `DESIGN.md` and `src/components/common` for tokens and primitives. The bundled starter is for projects without those primitives.

## Construction

| Decision | Recipe | Why |
|---|---|---|
| Hierarchy | Give one action per group the full accent face. Use a neutral face with one accent glyph for secondary actions. Keep body copy and dividers flat. Raise only the current destination in a navigation group. | A colored face is the loudest signal. Repeating it on every surface hides the next action. |
| Geometry | Build from a stationary hit area, soft contact shadow, short solid lower edge, face, then centered glyph and label. For a switch, replace the raised edge with an inset track and raise only the thumb. | The layer order distinguishes push from slide even in a still image. |
| Unit | Let u equal the face font size. Use 20px for a normal action, 18px compact, 22–24px featured. For an isolated specimen only, use a 1.45:1 stage and u near 8% of its width. | Relative measurements keep the rim, radius and type in proportion. A thumbnail's scale would make a production control too small. |
| Spacing | Center content on the face excluding the lower edge. Use 0.42u between glyph and text, 0.69u vertical and 1u horizontal padding, 0.86u corner radius. Leave 0.6u between independent controls and 1.2u between groups. | Compact interiors make one object. Extra space outside keeps the shadows from joining. |
| Pose | Keep groups level. A standalone action may tilt −2° or +2°, with −3° the outer limit. Keep the hit area level. | A slight lean gives a single action character without making rows wobble or changing hit testing. |
| Light | Put the light above and slightly left. Use a top inset glint at y 0.08u, blur 0.08u, white 73%, a lower inset at −0.12u, blur 0.2u, shade 15%, a solid edge down 0.17u and a contact shadow down 0.32u, blur 0.35u, shade 28%. Keep horizontal offsets zero. | The edge indicates travel. The wider shadow anchors the object. A mirrored outer highlight would make it look embossed into the page. |

## Type and line work

- For a short command, use Source Sans 3 at its heaviest available weight (900, the specimens request 1000), line height 1, tracking −0.018em, uppercase, and a same-color 0.035em text stroke. Use one or two words. This thickens the stems to match the rounded glyphs. Drop the stroke first if counters close at small sizes.
- For key legends and secondary labels, use Inter Tight 800, tracking −0.025em, line height 1. The compact OPEN label uses 900 and −0.045em. Use sentence case for longer labels and the host's regular text face for prose. This preserves hierarchy without making the whole screen shout.
- Draw icons on a 24×24 grid with round joins and caps, sized 1.12u square. Use stroke 3 for a command, 2.6 for a switch and 2–2.2 in a dock. Fill simple play and skip triangles. Use one recognizable shape per action so its silhouette survives at 20px.
- Outline only the glyph. Separate a split action with a 0.055u dark seam at 33% and an adjacent white highlight at 27%. The seam explains two targets sharing one molded face. Thick perimeter outlines flatten the bevel.

## Color and themes

Choose one chromatic accent per screen. Use the host's brand color when available. These defaults reproduce Jacky's site. Supporting colors are neutral, so the same accent can mark a face, an icon or an active thumb without competing signals.

| Mode | Page / raised panel | Main ink | Accent |
|---|---|---|---|
| Light | oklch(96.7% .007 88.643) / white | oklch(26.3% .011 285.61) | #2C6464 |
| Dim | oklch(24% .01 276.674) / oklch(27.1% .013 279.056) | oklch(87.6% .008 91.492) | #4A9696 |
| Dark | oklch(16.9% .004 285.951) / oklch(20.1% .004 286.04) | same as Dim | #4A9696 |

- In sRGB, mix the accent with 14% white for a dark accent or 34% white for a light one. Fade from that rim to the accent by 85% at 175°. Mix 65% accent with 35% #181615 for the lower edge. Tint the shadow from this edge so a palette change never leaves orange or brown under teal.
- Light neutral faces run from #FFFEF9 to #F4EDE2. Charcoal docks run from #373430 to #211F1D. In Dim and Dark use the host's raised and hover neutrals, a 47% accent / 53% #101013 edge, a 50% white glint and a 40% black shadow. This keeps the depth legible when the page itself absorbs most of the shadow.
- Use near-white on deep teal and near-black on lighter teal. Check the **actual gradient behind the label** for 4.5:1 text contrast and 3:1 essential icon contrast. Adjust the local rim or ink if needed because a midpoint luminance heuristic can miss the brightest part. Keep the active cap or thumb position visible without color.
- Read the host theme and update the face, well, rim, shadow and ink together. Preserve an explicit accent override while adapting neutrals. The orange #FF722E in the early references is an alternative palette, never a second accent beside teal.

## Match the saved pieces

The original saves contain color and geometry. The Light and Dark renderings below are reference viewing conditions. The seven teal picks carry the most recent direction.

| Reference | What to reproduce and why |
|---|---|
| [21 Ready up · Dark](references/21.png) and [01 Marshmallow · Light](references/01.png) | Use the raised command recipe above. A −2° lean, short wordmark and left icon give it momentum. The earlier −3° version shows how the same outline works in orange. |
| [29 Quick shot · Light](references/29.png) and [32 Shuffle deck · Dark](references/32.png) | Put color only on the camera or shuffle glyph. Use a 3u pill radius and +2° for the cream version, 0.86u and level for charcoal. This reduces emphasis while keeping the action recognizable. |
| [37 Split decision · Dark](references/37.png) | Use 1.05u leading padding, 0.95u before the seam and a chevron area padded 0.76u vertically and 0.62u across. Give each half its own button and focus ring so opening options never triggers the main command. |
| [22 Pocket player · Dark](references/22.png) and [06 Soft dock · Light](references/06.png) | One charcoal capsule, radius 4u, padding 0.36u × 0.96u, gap 0.86u. Raise a single 2.25u round play cap or a wider selected home pill. Leave siblings bare to show which action leads. |
| [23 Daylight · Dark](references/23.png) and [10 Toggle planet · Light](references/10.png) | Sink the track with an inset shadow at y 0.13u, blur 0.28u. Inset the 2.5u thumb by 0.23u. Put sun on the thumb and moon in the remaining well. The earlier version has a 5.5u × 2.85u track and 2.4u ivory ball. Position communicates state. |
| [33 Room key · Light](references/33.png) | Nest a 2.5u accent disk inside a cream pill, gap 0.65u, trailing inset 0.9u. The lock belongs to the label, so keep a single hit target and avoid a switch animation. |
| [11 Key club · Light](references/11.png) | Pair two nearly level square caps, side 2.14 times the legend size, radius 0.34 times it, gap 0.32u. The saved variation resolves to −1.96° at 90.67% scale. Give only the final key the accent so the shortcut reads in order. |

## Motion and product use

- On hover-capable pointers, lift the face 0.1u and scale to 1.045. On press move down 0.15u, scale to 0.97, darken to 93%, and reduce the solid edge to 0.04u in 65ms. A short downstroke and collapsing edge make the press feel immediate.
- Release with a 250ms translate using cubic-bezier(.2,1.8,.4,1), 220ms scale and 200ms brightness. Limit the overshoot to translation so text stays stable. A switch moves its thumb over 240ms ease to the opposite inset and stays there until state changes. A dock compresses just the active cap to 85% for 180ms so siblings stay put.
- For production, keep a stationary target of at least 44×44px, a 2px focus outline offset 3px, native button semantics and a checked state for switches. Keep the pressed shadow and remove travel, tilt animation and scaling under reduced motion. These adaptations retain feedback for keyboard, touch and motion-sensitive users.
- Use [the CSS starter](assets/soft-controls.css) for the raised action, dock and switch or translate its measurements into the target framework. It expects the host to provide fonts and actual state changes. Keep these values in shared tokens so a theme change reaches every instance.

## Boundaries from the unselected studies

Treat these as exclusions for this direction. They describe the selection history, not universal dislikes.

- Skip wave fields, frosted panes, neon halos, equalizers and orbital lines (02, 13, 16). They put the visual emphasis behind or around the control instead of on its moving part.
- Skip stitched edges, perforations, airmail stripes, folded paper and record illustrations (04, 07, 09, 14, 19). These introduce unrelated materials and break the shared molded surface.
- Skip floating stars, reaction badges, decorative sparks, stamps and standalone sculptural power buttons (03, 12, 15, 20). The chosen circles all have a job inside a larger control.
- Skip italic serif display type, skewed speed lettering, hard offset outlines and underlined link treatments (05, 08, 17, 18). Their graphic direction competes with the consistent top light and short vertical press.
- Keep second-round inventions such as multi-key wordplay, an oversize floating plus or a smiley thumb out of the default kit (27, 38, 36). They require extra interpretation. Add a new variant only when its action explains its shape.

Before handing off, inspect a normal-size row in all supported themes, hold a pointer down and tab through it. If adjacent elements move, text disappears into a highlight, or the primary action needs its backdrop to be legible, fix the control before adding decoration.
