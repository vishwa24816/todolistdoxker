# Product Guidelines

## Prose Style
- **Concise & Action-Oriented:** All user-facing text must be brief and focus on clarity.
- **Active Verbs:** Use direct language for buttons and labels (e.g., "Add Task", "Archive", "Save Changes").
- **Clarity over Cleverness:** Avoid jargon or overly conversational filler text to minimize cognitive load.

## Visual Identity & Design System
- **Modern Neutral Base:** Use a clean foundation of whites, grays, and deep blacks to provide a professional aesthetic.
- **Vibrant Accents:** Employ high-visibility, saturated colors specifically for task priorities (e.g., Red for High, Amber for Medium) and status indicators.
- **Dark-First Support:** Design components with a dark mode preference, ensuring high-visibility highlights and neon-inspired accents for a modern look.
- **Material Design Principles:** Follow standard elevation, shadow, and spacing rules to create a sense of depth and hierarchy.

## Interaction Patterns
- **Optimistic UI:** Update the local state immediately upon user action. Do not wait for server confirmation to show "Success" states for common operations.
- **Real-Time Presence:** Implement live indicators to show active users and current focus on the board.
- **Ephemeral Feedback:** Use "Toast" notifications for background updates or confirmation of non-critical actions. These should be brief and non-intrusive.

## Error Handling & Resilience
- **Graceful Degradation:** Clearly indicate offline status and disable destructive actions (Create/Update/Delete) to prevent data loss.
- **Atomic Rollbacks:** In the event of an API failure, automatically revert the UI to the last known good state and notify the user of the error.
- **Manual Retry:** Provide clear "Retry" buttons for actions that failed due to transient network issues.

## Accessibility & Usability
- **Keyboard First:** All board interactions, including drag-and-drop simulations, must be accessible via Tab and Arrow keys.
- **Semantic HTML:** Use proper ARIA roles (e.g., `aria-live="polite"`) to ensure real-time updates are communicated to screen reader users.
- **High Contrast:** Ensure all color-coded priority indicators pass WCAG AA contrast standards for readability.
