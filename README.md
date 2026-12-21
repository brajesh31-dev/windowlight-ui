# Windowlight UI

A street after dark, built as independent web controls. Each component's images and motion explain the state instead of hiding it behind an effect.

| # | Demo | Purpose |
|---|---|---|
| 01 | [Quiet Hours](quiet-hours/) | Set the start of a quiet schedule. Twenty shutters close or reopen on the same path. |
| 02 | [Lantern Channels](lantern-channel/) | Choose notification channels independently. Switches are real checkboxes. |
| 03 | [Door Note](door-note/) | Open a door to reveal arrival details. Escape closes it and restores focus. |

[Gallery on GitHub Pages](https://brajesh31-dev.github.io/windowlight-ui/) · [Install guide](docs/install.md) · [Choreography](docs/choreography.md)

| 04 | [Hall Pass](hall-pass/) | Preview an exact guest invitation expiry with a reversible printed ticket. |
| 05 | [Letter Slot](letter-slot/) | Collect validated local attachments with reversible removal. |
| 06 | [Streetlight Proof](streetlight-proof/) | Preview legibility and test a solid sRGB color pair. |

The first six components begin a 24-component kit. The demos do not send notifications or change device settings.

## Run locally

Use `python3 -m http.server 8000` from the repository root and open `http://localhost:8000/`. For verification, install Playwright 1.56.0 in your test environment, install its Chromium browser, and run `node tools/verify.cjs`. Run `bash tools/verify-pack.sh` for the clean-install audit.

Code: MIT. See [NOTICE.md](NOTICE.md) for artwork and sound provenance.
