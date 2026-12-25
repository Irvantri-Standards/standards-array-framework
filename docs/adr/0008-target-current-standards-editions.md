# 0008. Target G01 v8.0.0, G03 v1.3.0, H01 v3.0.0 and H02 v3.1.0

- **Status:** Accepted, amended by [0013](0013-adopt-h02-v410.md) and [0014](0014-target-g01-v810.md)
- **Date:** 2026-12-24
- **Effective date:** When the PR introducing this record is squash-merged into `main`.
- **Amends:** the target editions in [0003](0003-adopt-g03-v120-platform-neutral-execution.md), [0005](0005-adopt-g01-v460-h02-v300-owner-approval.md) and [0007](0007-adopt-g01-v800-mobile-first-responses.md), from the effective date. Their other provisions stand and their text is unchanged; the [index](README.md) carries the current status.
- **Upstream:** [`G01 v8.0.0`](https://github.com/Irvantri-Standards/standards-design/blob/3b139602bc7803a298740833e1b254ba05e54a0f/01_Standards/G_Processes-and-Delivery/G01_Change-Workflow-and-Roles.md), [`G03 v1.3.0`](https://github.com/Irvantri-Standards/standards-design/blob/3b139602bc7803a298740833e1b254ba05e54a0f/01_Standards/G_Processes-and-Delivery/G03_Inspection-Audit-and-Review.md), [`H01 v3.0.0`](https://github.com/Irvantri-Standards/standards-design/blob/3b139602bc7803a298740833e1b254ba05e54a0f/01_Standards/H_Quality-Security-and-Integrity/H01_Verification-Gates-and-CI.md) and [`H02 v3.1.0`](https://github.com/Irvantri-Standards/standards-design/blob/3b139602bc7803a298740833e1b254ba05e54a0f/01_Standards/H_Quality-Security-and-Integrity/H02_Agent-Access-and-Supply-Chain-Security.md), Standards Design commit `3b139602bc7803a298740833e1b254ba05e54a0f`.
- **Decision:** Target these editions in full. This is a target, not a claim of conformance.
  1. **`G01 v8.0.0`:** adds the platform-neutral implementation rules (`§5.12`, `G01-C14` to `G01-C17`). The response rules (`§5.5.10`) already apply under 0007.
  2. **`H01 v3.0.0`:** adds the neutrality check (`§5.10`, `H01-C11` to `H01-C13`). The advisory file-size checks (`§5.9`, from v2.1.0) already run.
  3. **`H02 v3.1.0`:** clarifies the wording of `H02-C1`. The controls of 0005 do not change.
  4. **`G03 v1.3.0`:** the planning and coverage method (`§5.12`) is optional. SAF does not elect it, so `G03-C14` does not apply.
- **Open gaps:**
  1. The neutrality check runs report-only, in a job outside `verify`. Such a result is not a conformance pass (`H01 §5.10.2`).
  2. `H01 §5.10.2` requires enforcing mode from 2027-03-05 unless an `A04 §5.4` waiver applies. It needs a trust source that a change under test cannot edit. The [upstream design](https://github.com/Irvantri-Standards/standards-design/blob/3b139602bc7803a298740833e1b254ba05e54a0f/08_Tools/platform-neutrality/tier-a2-invocation-verifier.md) says it is not deployed and enforcing mode is not enabled.
  3. The evidence for `G01 §5.12` is incomplete. [SAF #65](https://github.com/Irvantri-Standards/standards-array-framework/issues/65) tracks the repository's part.
  4. The gaps already listed in [adoption status](../standards-conformance.md) stay open.
- **Unchanged:** The ledger pin `9ca52edee1147618830b5d310500cf6ac70ece4e`, platform registrations and restrictions, review dates, `SAF-CORE.md`, workflows, scripts and the neutrality profile and pins. `G02` stays not applicable. This record grants no waiver, permission or assurance.
- **Rationale:** One set of current targets replaces a base edition with parts adopted ahead, and shows what remains before the conformance dates.
- **Consequences:** The project profile and conformance row in `AGENTS.md`, and `docs/standards-conformance.md`, change. To undo, supersede this record.
- **Tracking:** [SAF #64](https://github.com/Irvantri-Standards/standards-array-framework/issues/64)
