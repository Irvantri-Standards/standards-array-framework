# 0006. Show the reply screen with every reply to the Owner

- **Status:** Accepted
- **Date:** 2026-12-24
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Amends:** [0004](0004-adopt-g01-v440-proactive-interactive-ui.md), which pairs interactive views only when helpful.
- **Decision:** When `standards-mcp` is connected, an agent calls `standards_agent_response` once for every reply to the Owner in chat, including short answers and confirmations. A short answer uses only the fields it needs. If the tool is unavailable or fails, the agent writes the complete text.
- **Rationale:** Owner instructions in the Claude (Code / Web) session, 2026-12-24: "And the MCP should be call every time." and "Standardised it".
- **Consequences:** The rule in `AGENTS.md` no longer exempts short answers. The complete plain text reply stays authoritative, and no screen or control grants Owner Authorization (`H02 §5.8`). The targeted `G01 v4.6.0` edition is unchanged; this rule departs from its `§5.5.10` recommendation to omit extra views on brief replies. To undo, supersede this record.
- **Tracking:** [SAF #58](https://github.com/Irvantri-Standards/standards-array-framework/issues/58). The matching upstream change, [Standards Design #363](https://github.com/Irvantri-Standards/standards-design/pull/363), was released in `G01 v7.0.0` on 2026-12-24.
