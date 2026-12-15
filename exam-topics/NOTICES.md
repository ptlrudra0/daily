# Third-party notices

This site is hand-built: plain HTML, one hand-written stylesheet per surface, vanilla JavaScript, no
framework, no icon pack, no jQuery and no build step beyond `node build.js`.

## Fonts

**Switzer** — Indian Type Foundry, via Fontshare (https://www.fontshare.com/fonts/switzer).
Licence: ITF Free Font Licence (https://www.fontshare.com/licenses/itf-ffl), which permits free use in
commercial and personal work and forbids modification, resale and redistribution of the font files
themselves. The four weights in `assets/fonts/` (`switzer-400/500/600/700.woff2`) are the unmodified
files served by Fontshare's CDN. No subsetting, no editing, no conversion.

Faces removed from this site, with their files deleted: Space Grotesk, Viaoda Libre, Fraunces and
Instrument Serif.

## The mark

The mark in the header, the favicon and the practice surfaces is this site's own: its silhouette was
traced from a supplied reference image and its eyes are drawn geometrically. It is not the studio's
logo file, and no studio artwork, photography or typeface is hosted here.

## Motion

**Motion One 10.18.0** (https://motion.dev, https://github.com/motiondivision/motionone), MIT.
Self-hosted as the single file `assets/motion.min.js` (24,607 bytes, UMD build, no build step), licence
text kept beside it in `assets/MOTION-LICENSE.md`. It owns the timing, easing and sequencing of the
practice page's card and panel transitions, which were previously hand-written CSS transitions and
`cubic-bezier` values in `practice.css`. It replaces nothing else: hover, focus, pressed and disabled
states stay CSS, because those are state styles rather than sequenced animation.

## Code reviewed but not adopted

- `github.com/ptlrudra0/website-craft` (MIT for original text and code). All 73 files reviewed. The
  repo holds the skill text, reference JSON, four editable SVG motifs and whole-page demo studies
  (Morrow, Relay, Interval, the farm and tech examples). Nothing in it is a drop-in component for a
  one-question-at-a-time practice flow, so nothing was copied. The skill's rules were applied
  directly, and are credited here as the source of the build standards.
- `github.com/nateherkai/scroll-craft` (MIT). Credited by the skill for scroll behaviour. Not used
  here: the practice page has no scroll-led story to serve.

## Design system tokens

**ios26-design-system** (https://github.com/seunghan91/ios26-design-system), MIT, Copyright (c) 2026
Dcode Labs (Seunghan Kim). `assets/ios26-tokens.css` is a hand-picked subset of
`packages/rails/tokens.css`: the type scale, spacing scale, corner radii, motion durations and
easings, the 44pt row height and the secondary-label opacities. The values are copied unchanged; no
file from the repo is bundled, no build step is used, and no colour tokens are taken because the
practice page's colour fields come from the reference palette. Apple's typeface SF Pro is not
shipped: the site keeps Switzer and Fraunces, which are already licensed here.

## Code reviewed but not adopted (continued)

- `ios26-design-system` ships Apple's own system colours, SF Pro font stacks and Liquid Glass
  materials. None of those are used on this site: the reference identity decides colour and type,
  the token layer above decides craft only.
