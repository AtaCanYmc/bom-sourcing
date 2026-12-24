# Contributing to bom-sourcing

Contributions that improve BOM extraction precision, schema clarity, electrical constraint checks, or `robo-market-search` interface alignment are welcome.

## Workflow

1. Fork the repository and create a branch from `main`.
2. Use descriptive branch names prefixed by change type: `feat/`, `fix/`, `docs/`, or `chore/`.
3. Keep pull requests focused on a single behavioral or documentation change.
4. Run the local verification checks before opening a pull request.

## Commit Convention

All commits must follow [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Usage |
| :--- | :--- |
| `feat:` | New skill capability, contract field, or sourcing rule |
| `fix:` | Correction to schema semantics, evidence rules, or broken references |
| `docs:` | Updates to `README.md`, `ROADMAP.md`, or supporting documentation |
| `chore:` | CI workflows, templates, linters, or repository maintenance |

Example:

```text
fix(skill): clarify quantity handling for repeated cart queries
```

## Skill Editing Rules

When editing [bom-sourcing/SKILL.md](bom-sourcing/SKILL.md):

- Preserve the offline privacy guarantee: no network access when offline mode is requested, and no project files or secrets sent to catalog services.
- Keep all BOM contract field names and enum values backward compatible unless proposing a versioned breaking change.
- Update [schemas/bom-output.schema.json](schemas/bom-output.schema.json), `tests/fixtures/`, [README.md](README.md), [README.tr.md](README.tr.md), and [bom-sourcing/README.md](bom-sourcing/README.md) whenever contract fields, enums, or supported interfaces change.
- Avoid marketing adjectives, em-dashes, and unverified claims in documentation.

## Local Verification

Run both checks from the repository root. They need Python 3.8 or later and no packages. CI runs the same commands.

```bash
python3 scripts/validate_bom.py tests/fixtures/*.json
python3 scripts/check_docs.py
```

`check_docs.py` verifies required files, `SKILL.md` frontmatter, writing rules, and every internal link and anchor in Markdown and HTML files.

## Editing the Website

The site is static HTML in `docs/`, with no build step. English lives in [docs/index.html](docs/index.html) and Turkish in [docs/tr/index.html](docs/tr/index.html). Both share `docs/assets/site.css` and `docs/assets/site.js`. Change both languages in the same pull request, then preview locally:

```bash
python3 -m http.server 8000 --directory docs
```

The BOM rows in the site example come from [tests/fixtures/offline-hardware.json](tests/fixtures/offline-hardware.json). Update the page when that fixture changes.

## Pull Request Checklist

- Commits adhere to Conventional Commits.
- `scripts/validate_bom.py` and `scripts/check_docs.py` pass.
- No secrets, local environment files, or IDE metadata are committed.
- Documentation stays aligned with [bom-sourcing/SKILL.md](bom-sourcing/SKILL.md).
