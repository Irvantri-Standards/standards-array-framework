# 0007. Adopt G01 v8.0.0 §5.5.10: complete mobile-first Agent Responses

- **Status:** Accepted
- **Date:** 2026-12-24
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Supersedes:** [0006](0006-reply-screen-every-reply.md), and the interactive-view provisions of [0004](0004-adopt-g01-v440-proactive-interactive-ui.md), from the effective date. Both records keep their original text; the [index](README.md) carries the current status.
- **Upstream:** [`G01 v8.0.0 §5.5.10` and `G01-C5`](https://github.com/Irvantri-Standards/standards-design/blob/cfaaeb355b62a53e2ae762006ddbb046fc03ffcb/01_Standards/G_Processes-and-Delivery/G01_Change-Workflow-and-Roles.md), [`TPL-G01-08`](https://github.com/Irvantri-Standards/standards-design/blob/cfaaeb355b62a53e2ae762006ddbb046fc03ffcb/03_Templates/TPL-G01-08_Agent-Response.md), [decision `REC-A04-103`](https://github.com/Irvantri-Standards/standards-design/blob/cfaaeb355b62a53e2ae762006ddbb046fc03ffcb/05_Records/REC-A04-103_Mobile-First-Agent-Responses-Decision.md) and [gate `REC-A04-104`](https://github.com/Irvantri-Standards/standards-design/blob/cfaaeb355b62a53e2ae762006ddbb046fc03ffcb/05_Records/REC-A04-104_G01-v800-Mobile-Responses-Pre-Release-Gate.md), Standards Design `register-v2.8.10`, commit `cfaaeb355b62a53e2ae762006ddbb046fc03ffcb`.
- **Decision:** Adopt `G01 §5.5.10`, the response portion of `G01-C5` and `TPL-G01-08` from that release.
  1. Every Agent Response is complete in mobile-first Markdown, in self-contained GFM on GitHub, or in plain text in a terminal.
  2. The agent chooses, combines or creates the structure and any visual. A one-sentence answer is allowed. Explicit Owner presentation instructions win within their scope, the most specific first, then the most recent.
  3. Native views are optional. No tool call, screen exception or list of qualified hosts applies.
  4. Presentation never changes scope, removes required evidence or fields, or grants an Owner Authorization.
- **Unchanged:** The `G01 v4.6.0` target, the ledger pin `9ca52edee1147618830b5d310500cf6ac70ece4e`, platform restrictions and the controls of [0005](0005-adopt-g01-v460-h02-v300-owner-approval.md). This record claims no conformance with `G01 v8.0.0` as a whole and expands no assurance.
- **Rationale:** A host can omit a view or lose its controls, and a reply that depends on the view then loses its evidence.
- **Consequences:** Both response rows in `AGENTS.md` §2, its conformance row and `docs/standards-conformance.md` change. No specification, script, workflow or profile changes. The `standards-mcp` service stays available until the checks in Standards Design #370 finish. To undo, supersede this record.
- **Tracking:** [SAF #60](https://github.com/Irvantri-Standards/standards-array-framework/issues/60) and [Standards Design #370](https://github.com/Irvantri-Standards/standards-design/issues/370).
