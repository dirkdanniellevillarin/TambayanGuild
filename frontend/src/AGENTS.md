# Design system

- Stack: React 18, TypeScript, Tailwind, Framer Motion
- Typeface: [display face] for headlines, [grotesk/text face] for body. Chosen for this project; see DESIGN_BRIEF.md.
- Type scale: 12/14/16/20/28/40px.
- Spacing on a 4px grid. Prefer 16/24/32 for section rhythm.
- Colors come from CSS variables in src/styles/tokens.css. Never hardcode hex.
- Max 2 accent colors. Neutral backgrounds, generous whitespace.
- Radius: [pick a system, e.g. 0 for layout blocks, 4px for inputs, 999px for pills only], defined in tokens.css.
- Shadows: none by default. Use hairlines for structure.

# Motion rules

- Use Framer Motion. Durations 150–300ms; easing easeOut for enters, easeIn for exits.
- Animate transform and opacity only. Never animate layout-heavy properties.
- Every interactive element needs a hover, focus-visible, and pressed state.
- Respect prefers-reduced-motion via useReducedMotion().
- Stagger lists by 40–60ms, max 8 items staggered.

# Anti-patterns (don't do these)

- No generic purple-gradient hero sections, no emoji icons, no bouncy springs on text.
- No animation longer than 500ms unless it's a deliberate hero moment.
- No layout shift on load.

# Before finishing

- Check mobile (375px) and desktop widths.
- Verify reduced-motion fallback exists.

# Anti-slop rules

- Don't default to Inter, system fonts, or Tailwind's default palette. Pick a specific typeface pairing per project and justify it.
- No purple/blue gradients, no gradient text, no glassmorphism unless the brief asks for it.
- No three-column feature grid with icon + title + paragraph.
- No centered hero with a pill badge above the headline.
- No emoji or generic stock icons. Use one icon set (e.g. Phosphor or Lucide) at one stroke weight.
- Avoid uniform border-radius everywhere. Pick a deliberate radius system and vary it with intent.
- Don't wrap everything in cards. Use typography, spacing, and rules (hairlines) to create structure.
- Every section needs a specific visual idea that relates to the product, not decoration.
- Real-looking content: no lorem ipsum, no "Lorem" headlines, no placeholder testimonials with stock names like "John Doe".
