[← Back to Documentation](README.md)

# Getting Started

Install the skill, extract an offline BOM, then decide whether live prices are worth a network call.

- [Install](#install)
- [Extract your first BOM](#extract-your-first-bom)
- [Read the result](#read-the-result)
- [Add live sourcing](#add-live-sourcing)
- [Troubleshooting](#troubleshooting)

## Install

Choose one method. Installing the same skill twice can give an agent two copies to pick from.

### Skills CLI

Requires Node.js. Works with the coding agents supported by [skills](https://skills.sh).

```bash
# Current workspace
npx skills add AtaCanYmc/bom-sourcing

# All projects for the current user
npx skills add AtaCanYmc/bom-sourcing -g
```

### Claude Code Plugin

Run these inside a Claude Code session:

```text
/plugin marketplace add AtaCanYmc/bom-sourcing
/plugin install bom-sourcing@bom-sourcing
```

### Symlink

Use this when you want to edit the skill or track `main` with `git pull`.

```bash
git clone https://github.com/AtaCanYmc/bom-sourcing.git
cd bom-sourcing
mkdir -p ~/.agents/skills
ln -s "$(pwd)/bom-sourcing" ~/.agents/skills/bom-sourcing
```

### Other Plugin Manifests

| Platform | Manifest |
| :--- | :--- |
| Claude Code | [.claude-plugin/plugin.json](../.claude-plugin/plugin.json), [.claude-plugin/marketplace.json](../.claude-plugin/marketplace.json) |
| Cursor | [.cursor-plugin/plugin.json](../.cursor-plugin/plugin.json) |
| Antigravity | [plugin.json](../plugin.json) |
| Gemini CLI | [gemini-extension.json](../gemini-extension.json) |

## Extract Your First BOM

Open your agent in a hardware project and state the mode. Offline mode makes no network calls.

```text
Extract an offline BOM from this project. Include JSON.
```

If you do not say whether you want live prices, the skill instructs the agent to ask before it uses the network.

## Read the Result

The answer arrives in your language, in this order:

1. **Summary**: confirmed and inferred items, plus the main unknowns.
2. **Sourcing and cart comparison**: offline output states that live comparison was not requested.
3. **BOM table**: all ten contract fields for each component.
4. **JSON**: only when you ask for it.

Review these values first:

| Value | What to do |
| :--- | :--- |
| `quantity: null` | The count is unknown or your files disagree. Read `notes`, then fix the project or tell the agent the count. |
| `status: inferred_required` | The project does not name the part, but the evidence shows it is needed. Confirm the rating before buying. |
| `status: optional_or_assumed` | A conditional accessory. Drop it if you do not need it. |

If you saved the JSON, validate it from a clone of this repository:

```bash
python3 scripts/validate_bom.py path/to/bom.json
```

## Add Live Sourcing

Live mode needs [robo-market-search](https://github.com/AtaCanYmc/robo-market-search). Follow its installation instructions, then confirm that the CLI responds:

```bash
robo-search --help
```

Give the agent the destination, currency, and build quantity:

```text
Source this BOM live. Deliver to Ankara, prices in TRY, enough for 2 units.
Compare one store against a split order, including shipping.
```

The skill compares carts. It does not place orders. Check price and stock again on the store page before you buy. See [live-sourcing.md](live-sourcing.md) for the full protocol.

## Troubleshooting

| Symptom | Cause and fix |
| :--- | :--- |
| The agent does not use the skill | Start a new session after installing, then name the skill: `Use bom-sourcing to extract an offline BOM`. |
| `robo-search: command not found` | `robo-market-search` is not installed or not on `PATH`. The skill still returns the offline BOM. |
| Every match is `unmatched` and every stock value is `unknown` | Expected in offline mode. Ask for live sourcing to fill them. |
| A listed part is not real hardware for this build | It may come from an example, a test, or an alternative design. Check its `source_files` entry and tell the agent to exclude that path. |
| The validator reports missing or unexpected keys | The JSON does not follow the contract. Give the agent the error and ask it to correct the output against [bom-contract.md](bom-contract.md). |
