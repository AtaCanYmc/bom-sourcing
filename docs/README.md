[← Back to Root Repository](../README.md)

# Documentation

Start with [Getting Started](getting-started.md) if you want a BOM. Use the reference pages when you need exact rules. The [website](https://atacanymc.com.tr/bom-sourcing/) shows a worked example.

## Guides

| Document | Scope |
| :--- | :--- |
| [getting-started.md](getting-started.md) | Installation methods, first offline BOM, live sourcing setup, and troubleshooting. |

## Reference

| Document | Scope |
| :--- | :--- |
| [bom-contract.md](bom-contract.md) | BOM item fields, classification enums, evidence citation rules, test fixtures, and JSON output format. |
| [live-sourcing.md](live-sourcing.md) | Interface discovery, electrical compatibility checks, cart comparison rules, and privacy boundaries. |
| [interfaces.md](../bom-sourcing/references/interfaces.md) | CLI, Python SDK, MCP, and REST API reference that the skill loads during live sourcing. |
| [bom-output.schema.json](../schemas/bom-output.schema.json) | Draft 2020-12 JSON Schema enforced by `scripts/validate_bom.py`. |
| [SKILL.md](../bom-sourcing/SKILL.md) | The instructions the agent follows. This file is authoritative when documents disagree. |

## Diagrams

Workflow architecture: [English](diagrams/workflow-architecture.html), [Türkçe](diagrams/workflow-architecture.tr.html).
