<p align="center">
  <a href="https://atacanymc.com.tr/bom-sourcing/"><img src="docs/assets/social-preview.png" alt="bom-sourcing: every part on the list points back to a line in your project" width="880" /></a>
</p>

# bom-sourcing

[![CI](https://github.com/AtaCanYmc/bom-sourcing/actions/workflows/ci.yml/badge.svg)](https://github.com/AtaCanYmc/bom-sourcing/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/AtaCanYmc/bom-sourcing?include_prereleases&label=release)](https://github.com/AtaCanYmc/bom-sourcing/releases)
[![License: MIT](https://img.shields.io/github/license/AtaCanYmc/bom-sourcing)](LICENSE)

English | [Türkçe](README.tr.md) | [Website](https://atacanymc.com.tr/bom-sourcing/) | [Documentation](docs/README.md)

An agent skill that reads a hardware, IoT, or maker project and writes its Bill of Materials. Each part cites the file and line that calls for it. When you ask, the skill also compares live store prices, stock, and shipping through [robo-market-search](https://github.com/AtaCanYmc/robo-market-search).

- **Traceable**: every item carries `path:line` evidence, or a sheet and component reference for binary schematics.
- **Honest about unknowns**: conflicting counts become `null` with an explanation. Missing ratings are marked for verification.
- **Electrically strict**: an SPI-only display is not offered as a cheaper substitute for an I2C one.
- **Offline first**: BOM extraction uses no network. Live mode sends component search terms only.

## Table of Contents

- [Quick Start](#quick-start)
- [Example Output](#example-output)
- [How It Works](#how-it-works)
- [BOM Item Contract](#bom-item-contract)
- [Live Sourcing](#live-sourcing)
- [Repository Layout](#repository-layout)
- [Verification](#verification)
- [Frequently Asked Questions](#frequently-asked-questions)
- [Project](#project)

## Quick Start

Install with the [Skills CLI](https://skills.sh). Add `-g` to install for all projects.

```bash
npx skills add AtaCanYmc/bom-sourcing
```

Or install it as a Claude Code plugin from inside a session:

```text
/plugin marketplace add AtaCanYmc/bom-sourcing
/plugin install bom-sourcing@bom-sourcing
```

Then open your agent in a hardware project and ask:

```text
Extract an offline BOM from this project. Include JSON.
```

[Getting Started](docs/getting-started.md) covers symlink installation, Cursor, Antigravity, and Gemini CLI manifests, live sourcing setup, and troubleshooting.

## Example Output

A shortened view of [tests/fixtures/offline-hardware.json](tests/fixtures/offline-hardware.json), an ESP32 weather node:

| Part | Quantity | Status | Evidence | Note |
| :--- | :---: | :--- | :--- | :--- |
| ESP32-WROOM-32 Development Board | 1 | `confirmed` | `README.md:12`, `platformio.ini:4` | Verify pin count and USB port type. |
| BME280 I2C 3.3V Sensor Module | 1 | `confirmed` | `src/main.cpp:18-24` | Do not substitute BMP280. It has no humidity sensor. |
| 5V USB Cable and Jumper Wires | `null` | `inferred_required` | `README.md:12`, `src/main.cpp:18` | Inferred from wiring. Verify connector and length. |

## How It Works

Extraction and live catalog queries are separate stages. The second stage runs only when you request it.

![BOM Sourcing Workflow Architecture](assets/workflow-architecture.svg)

## BOM Item Contract

Every item has the same ten fields in offline and live output. [docs/bom-contract.md](docs/bom-contract.md) defines each enum value, and [schemas/bom-output.schema.json](schemas/bom-output.schema.json) is the machine-readable version.

| Field | Type | Contract |
| :--- | :--- | :--- |
| `raw_name` | String | Exact wording from the project, or a labeled description for inferred items. |
| `canonical_name` | String | Searchable standard component name that preserves hard constraints. |
| `quantity` | Integer or `null` | Positive integer or `null` when unknown. Estimates must be explained in `notes`. |
| `status` | Enum | One of `confirmed`, `inferred_required`, or `optional_or_assumed`. |
| `source_files` | Array of Strings | Project-relative `path:line` ranges, or sheet and feature identifiers for binaries. |
| `constraints` | Object | Electrical, protocol, power, dimensional, connector, and form-factor requirements. |
| `search_queries` | Array of Strings | Alternate catalog terms including part codes, module variants, and Turkish or English names. |
| `match_confidence` | Enum | One of `exact`, `partial`, `ambiguous`, or `unmatched`. |
| `stock_status` | Enum | One of `in_stock`, `low_stock`, `out_of_stock`, or `unknown`. |
| `notes` | String | Assumptions, conflicts, verification needs, compatibility warnings, and stock warnings. |

## Live Sourcing

Install [robo-market-search](https://github.com/AtaCanYmc/robo-market-search), then give your agent a destination, currency, and quantity:

```text
Source this BOM live. Deliver to Ankara, prices in TRY, enough for 2 units.
Compare one store against a split order, including shipping.
```

The skill inspects the installed version before calling any interface:

| Interface | Discovery | Primary Operations |
| :--- | :--- | :--- |
| CLI (`robo-search`) | `robo-search --help` | `robo-search search "<query>"`, `robo-search cart "<item1>" "<item2>"` |
| Python SDK (`robo_market_search`) | `from robo_market_search import Client` | `Client().search(query, limit_per_store=5)`, `Client().cart_search(queries=queries, limit_per_store=5)` |
| MCP Server (`robo-mcp`) | Inspect registered tool schemas | Search and cart tools exposed by the active server build |
| REST API | Inspect running server `/docs` or OpenAPI schema | `GET /api/v1/search?q=...`, `POST /api/v1/cart/optimize` |

The result is a comparison, not an order. See [docs/live-sourcing.md](docs/live-sourcing.md) for candidate checks and cart rules.

## Repository Layout

| Path | Contents |
| :--- | :--- |
| [bom-sourcing/](bom-sourcing/README.md) | The installable skill: `SKILL.md` and its interface reference. |
| [docs/](docs/README.md) | Guides, reference pages, and the static website. |
| [schemas/](schemas/bom-output.schema.json) | JSON Schema for BOM output. |
| [scripts/](scripts/) | Zero-dependency BOM and documentation validators. |
| [tests/fixtures/](tests/fixtures/) | Offline, conflicting-count, and incompatible-variant examples. |
| [assets/](assets/) | Logo and workflow diagrams. |

Plugin manifests for Claude Code, Cursor, Antigravity, and Gemini CLI sit at the repository root and in `.claude-plugin/` and `.cursor-plugin/`.

## Verification

Both commands use the Python standard library and run in CI:

```bash
python3 scripts/validate_bom.py tests/fixtures/*.json
python3 scripts/check_docs.py
```

Pass your own file to `validate_bom.py` to check JSON that an agent produced.

## Frequently Asked Questions

#### Does live sourcing upload project source files or credentials?

The skill instructs the agent to submit component search terms only. Project files, secrets, credentials, and unrelated code must stay local. Offline mode calls no catalog tools at all.

#### Why does the skill verify catalog optimizer results?

An optimizer can select an electrically incompatible variant, use stale shipping defaults, or mishandle repeated quantities. The skill treats its output as evidence to check against the project's constraints before recommending a plan.

#### Can I use the skill in private or commercial repositories?

Yes. The MIT License permits private, internal, and commercial use with attribution.

## Project

- [Contributing](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Roadmap](ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [MIT License](LICENSE)
