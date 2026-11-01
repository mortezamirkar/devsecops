# Design System Master File

> Curated from **ui-ux-pro-max** search output for DevSecOps Lab.
> Auto-generated indigo/kids-font suggestions were rejected (anti-patterns for a technical learning product and project brand rules).

**Project:** DevSecOps Lab  
**Source skill:** nextlevelbuilder/ui-ux-pro-max-skill  
**Style:** Minimalism & Swiss Style (documentation / professional tools)  
**Dials:** Variance 3 · Motion 3 · Density 5  

---

## Global Rules

### Color Palette (Trust Teal + Paper)

| Role | Light | Dark | Token |
|------|-------|------|-------|
| Primary / CTA | `#0F766E` | `#3DBA94` | `--accent` |
| On Primary | `#F7FBFA` | `#06110D` | `--btn-fg` |
| Background | `#F3F0E8` | `#0E1512` | `--paper` |
| Surface | `#FFFFFF` / `#E7E2D6` | `#17201C` | `--paper-deep` / `--panel-bg` |
| Foreground | `#1A2421` | `#E6EFE9` | `--ink` |
| Muted text | `#4A5752` | `#93A59B` | `--ink-muted` |
| Border | `#CFC7B6` | `#2A3932` | `--line` |
| Destructive | `#9B2C2C` | `#F08080` | `--danger` |
| Focus ring | `#0F766E` | `#3DBA94` | `--accent` |

### Typography

- **Display / article body:** Source Serif 4 (editorial reading)
- **UI / headings in chrome:** IBM Plex Sans
- **Do not use:** Baloo 2, Comic Neue, or playful kids pairings for this product

### Spacing

| Token | Value |
|-------|-------|
| `--space-xs` | `0.25rem` |
| `--space-sm` | `0.5rem` |
| `--space-md` | `1rem` |
| `--space-lg` | `1.5rem` |
| `--space-xl` | `2rem` |
| `--space-2xl` | `3rem` |
| `--space-3xl` | `4rem` |

### Motion

- Subtle only: 150–250ms transitions; scroll/page reveal ≤400ms, y-offset ≤12px
- Respect `prefers-reduced-motion`
- No neon glow, glitch, or scanline effects

### UX checklist (from skill)

- [ ] SVG icons only (no emoji-as-icon)
- [ ] `cursor: pointer` on all clickables
- [ ] Focus ring ≥2px, offset 2px, 3:1 contrast
- [ ] Touch targets ≥44×44px where practical
- [ ] Sticky header does not obscure focus (`scroll-padding-top`)
- [ ] Contrast ≥4.5:1 for body text
- [ ] Responsive: 375 / 768 / 1024 / 1440

### Anti-patterns to avoid

- AI purple / indigo-on-lavender palettes
- Kids/playful display fonts
- Neon cyberpunk glow (unless explicitly requested)
- Mixing heavy card shadows with Swiss minimal chrome
