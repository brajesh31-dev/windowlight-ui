# Install Windowlight

These packages are **not published on npm**. Use the local commands below now, and use the short registry forms only after publication.

| Component | Registry command (after publication) | Local |
|---|---|---|
| Quiet Hours | `npm i @brajesh31-dev/windowlight-quiet-hours` | `npm i ./quiet-hours` |
| Lantern Channels | `npm i @brajesh31-dev/windowlight-lantern-channel` | `npm i ./lantern-channel` |
| Door Note | `npm i @brajesh31-dev/windowlight-door-note` | `npm i ./door-note` |
| Hall Pass | `npm i @brajesh31-dev/windowlight-hall-pass` | `npm i ./hall-pass` |
| Letter Slot | `npm i @brajesh31-dev/windowlight-letter-slot` | `npm i ./letter-slot` |
| Streetlight Proof | `npm i @brajesh31-dev/windowlight-streetlight-proof` | `npm i ./streetlight-proof` |
| Full kit | `npm i @brajesh31-dev/windowlight-ui` | `npm i .` from a separate consumer using the repo directory |

Run the local path commands in a consumer project, replacing the path with the actual checkout path if needed. Serve or copy the package directory as a unit into your static assets: the demo references its own JS, CSS and WebP by relative URL. For the umbrella package open the root index, or choose one of the six component directories directly. These are self-contained HTML controls, not a React library. No external media fetch is required.
