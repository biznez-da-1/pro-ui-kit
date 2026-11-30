# Accessibility Guidelines

These are project guidelines for new work and improvements. They are not a claim that every existing component has already been audited or conforms.

## Semantic structure

- Prefer native HTML elements that match the intended behavior.
- Use headings in a logical order and avoid using a heading solely for visual styling.
- Use real `button` elements for actions and links for navigation.
- Associate form fields with visible labels; do not rely only on placeholder text.

## Keyboard and focus

- Interactive components must be usable with keyboard alone.
- Keep focus visible; do not remove outlines without a visible replacement.
- Modal dialogs and popovers should manage focus appropriately, allow expected keyboard dismissal, and return focus when closed.
- Ensure menus, tabs, and selection widgets have predictable keyboard behavior.

## Names and states

- Provide accessible names for icon-only buttons and controls.
- Use appropriate labels for required, invalid, disabled, and loading states.
- Do not communicate status or errors through color alone.
- Ensure notification messages can be perceived by assistive technologies.

## Contrast and layout

- Check text and interactive-boundary contrast in both dark and light contexts where supported.
- Avoid clipping zoomed text; check responsive layouts and content at increased text sizes.
- Avoid unnecessary motion and respect reduced-motion preferences when animations are added.

## Testing checklist

For changes to interactive components, check:

- [ ] Keyboard-only interaction and visible focus.
- [ ] Screen reader labels and announced state.
- [ ] Required/invalid/disabled states.
- [ ] Responsive layout and zoom.
- [ ] Reduced-motion behavior when relevant.
- [ ] No console errors or obvious regressions.

## Automated baseline

The production homepage axe workflow currently reports **0 violations across 45 passing rules**. The Playwright regression workflow also exercises selected keyboard, overlay, form-control, file-upload, and responsive-navigation states. These checks are a useful baseline, not a certification of every component, screen-reader combination, or possible component state.

Use this guide as a baseline. Accessibility needs should be tested in the actual component and app context.
