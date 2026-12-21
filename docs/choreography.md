# Choreography and design

Windowlight uses warm lamplight, indigo shadows, and quiet metal or wood accents. Each control gets its own related job and its own scene composition.

- **Quiet Hours:** The brass thumb changes the native range. Twenty clip paths register blinds against the source artwork; the time sets each blind's position. Reverse the thumb and the same blinds retrace the motion. A canceled pointer action restores the last committed value. The cue is opt-in and plays only on commit or undo.
- **Lantern Channels:** A native checkbox sets each lantern independently. The light is the state indicator, but the checked value and live summary carry the same meaning without color. The lamp swings briefly on a direct change; reset returns the starting channels without playing cues.
- **Door Note:** A separate door leaf pivots over the doorway plate. The underlying disclosure sets aria-expanded, exposes the note, and transfers focus. Escape or Close restores focus to the door. No interaction waits for animation to finish.

- **Hall Pass:** A native radio group selects a draft expiry using fixed sample issue time in UTC. The same ticket feeds out when duration increases and retracts when it decreases. Undo restores the exact value; reset restores 24 hours. No links or invitations are sent.

- **Letter Slot:** The slot lifts on a file drag. It draws an envelope through the opening only on a valid selection; a blocked file shakes the brass mount and shows the reason. Remove and Undo update the actual local queue. The animation never claims an upload took place.

- **Streetlight Proof:** A sign displays the actual opaque color pair. The beam brightens around it at the normal-text threshold without changing colors inside the sign. The calculation checks the unrounded ratio against 4.5:1 and 3:1, from [WCAG 2.2 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). Swap preserves the ratio, Undo restores the prior pair, and invalid input preserves the last valid sign.

Test at 320 and 390 pixels, desktop, keyboard, reversed actions, and reduced motion. Capture from the browser before calling anything live.
