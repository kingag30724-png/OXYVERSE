# Release & Versioning Guide (`SemVer`)

OXYVERSE follows **Semantic Versioning** (`vMAJOR.MINOR.PATCH`):

| Update type | Example | When to use |
| --- | --- | --- |
| **Patch** | `v1.0.0` → `v1.0.1` | Bug fixes, typo fixes, small UI tweaks |
| **Minor** | `v1.0.0` → `v1.1.0` | New features, new mock tests, new chapters (backwards-compatible) |
| **Major** | `v1.0.0` → `v2.0.0` | Breaking data-model changes or complete redesign |

## Conventional Commit Naming

Use clear commit prefixes so history stays clean:

- `feat:` — new feature (e.g. `feat: add Trigonometry mock test #02`)
- `fix:` — bug fix (e.g. `fix: correct mobile header overlap on small screens`)
- `style:` — UI/theme/CSS polish
- `docs:` — README, changelog, or study docs
- `chore:` — dependency or CI/build updates

## How to Ship an Update (Example: `v1.0.1`)

1. Make your changes and test locally:
   ```bash
   pnpm typecheck && pnpm build
   ```
2. Bump `"version"` in `package.json` to `"1.0.1"` and move notes under `## [1.0.1] - YYYY-MM-DD` in `CHANGELOG.md`.
3. Commit, tag, and push:
   ```bash
   git add -A
   git commit -m "chore(release): v1.0.1"
   git tag -a v1.0.1 -m "OXYVERSE v1.0.1 — <short summary>"
   git push origin main --follow-tags
   ```
4. Publish a GitHub Release with `gh`:
   ```bash
   gh release create v1.0.1 --title "OXYVERSE v1.0.1" --notes "Bug fixes and improvements."
   ```
5. To make future deploys live on **GitHub Pages**, switch the repository visibility to Public (or use GitHub Pro) and set **Settings → Pages → Source: GitHub Actions**. Pushing to `main` or a `v*` tag deploys automatically.
