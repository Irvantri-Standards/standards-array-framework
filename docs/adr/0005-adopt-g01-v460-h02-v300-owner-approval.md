# 0005. Adopt G01 v4.6.0 and H02 v3.0.0: Owner approval by Risk Class

- **Status:** Accepted, amended by [0008](0008-target-current-standards-editions.md) and [0013](0013-adopt-h02-v410.md)
- **Date:** 2026-12-22
- **Effective date:** When the PR introducing this record is squash-merged into `main` under the rules in force before it.
- **Amends:** [0004](0004-adopt-g01-v440-proactive-interactive-ui.md), targeted `G01` edition; [0001](0001-adopt-standards-design.md), targeted `G01` and `H02` editions
- **Decision:** Target `G01 v4.6.0` and `H02 v3.0.0` as released at Standards Design `register-v2.8.4`.
  1. **R2 confirmation (`H02 §5.4.5`, `§5.4.7`–`§5.4.8`):** The Repository Owner writes it. Asked to post it, an agent first warns that the work is `R2`, names the item, shows the change and the risk, and asks. It posts only on a further instruction in the same session chat, and quotes both.
  2. **R2 merge (`H02 §5.8.7`):** The same two steps apply, even where the first instruction names the PR.
  3. **R0 and R1 (`H02 §5.4.6`, `§5.8.6`):** An agent may post a delegated comment, labelled as relayed, and an authorization may name the issue.
  4. **Review (`G01 §5.3.6`):** A statement implying the R2 review is done records it; a merge instruction does so only after the agent showed the change.
  5. **Size cap (`G01 §5.8.1`, `§5.8.9`, from `v4.5.0`):** `AGENTS.md` stays within 150 lines and 24,000 characters, checked by `scripts/verify.mjs`.
  6. **Shims (`G01 §5.8.6`):** None is added. The repository has no platform-specific instruction file, and both registered platforms enter through `AGENTS.md`.
- **Rationale:** The Owner works from a phone and chose to let an agent act on `R2` work after a warning and a second instruction.
- **Consequences:** Under the single-identity model only the agent's record shows that the warning and second instruction happened. `H01` and `G03` targets, the consolidated-ledger pin, platform restrictions and unverified conformance are unchanged. To undo, supersede this record.
