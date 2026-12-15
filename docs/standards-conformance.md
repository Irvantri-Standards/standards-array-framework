# Standards Design adoption status

**Status:** Governance direction accepted; implementation and full conformance verification remain open. No waiver or release approval.  
**Date:** 2026-12-15  
**Subject:** Irvantri-Standards/standards-array-framework, baseline commit `6fc01498451263817290d664ba2d22029a494148`.

## Authority and classification

SAF consumes applicable approved Standards Design standards; it is not a new entry in the Standards Design Library Index or a new Series A–H standard. See [A01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/A_Governance/A01_Document-Control.md) §2.2 and §5.1.4. SAF-CORE remains a project specification. Do not publish an external offering name or claim a brand tier without the registration and approval required by [A03](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/A_Governance/A03_Entity-and-Brand-Architecture.md) and [C02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/C_Information-and-Verbal/C02_Terminology-and-Vocabulary.md). Formal rendered documents must be checked against [E01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/E_Documents-and-Print/E01_Formal-Document-Layout.md) and [E02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/E_Documents-and-Print/E02_Versioning-and-Draft-Marking.md) and the related visual and document-body standards; Markdown alone does not establish page-layout conformance.

## Repository adoption

| Standard | Edition | Application | Evidence / remaining work |
| --- | --- | --- | --- |
| [G01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/G_Processes-and-Delivery/G01_Change-Workflow-and-Roles.md) | v4.1.0 | Core | Issue/PR templates and project profile prepared; ADR 0001 accepted by owner direction. Four limited SAF-scoped conditional operations accepted by Owner; full Inspector qualification and remaining review open. |
| [G02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/G_Processes-and-Delivery/G02_Release-Deploy-and-Rollback.md) | v2.0.0 | N/A | Documentation-only baseline has no production deploy; reassess if deployment is introduced. |
| [G03](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/G_Processes-and-Delivery/G03_Inspection-Audit-and-Review.md) | v1.1.0 | Applicable to quality assessment; inspection adoption planned | Annual cadence adopted; central registration and qualifying baseline inspection pending. |
| [H01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/H_Quality-Security-and-Integrity/H01_Verification-Gates-and-CI.md) | v2.0.0 | Core | Initial Verify Check passed; active main ruleset and squash-only settings confirmed by API. Workflow default permissions confirmed by owner screenshots. Exact-head checks and full verification remain necessary. |
| [H02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/H_Quality-Security-and-Integrity/H02_Agent-Access-and-Supply-Chain-Security.md) | v2.0.0 | Core | Identity and credentials policy recorded in accepted ADR; secret scanning and push protection confirmed by owner screenshots. Actual sole-access/credential configuration remains independently unverified; accepted platform scope is limited to the four operations documented below. |

Conformance dates: G01/H01/H02 — 2027-03-05; G03 — 2027-03-07. These are adoption targets, not evidence of present conformance. See [PUB05](https://github.com/Irvantri-Standards/standards-design/blob/main/04_Publications/PUB-05_AI-Assisted-Development-Adoption-Guide.md) for informative adoption guidance; the approved standards prevail.

## Preflight and blockers

- GitHub API readback: main at the baseline SHA above; root contains README.md, SAF-CORE.md and CHANGELOG.md; no existing project profile, ADRs or workflows at that baseline.
- GitHub API: public visibility; squash only; automatic head branch deletion; [active Main Branch ruleset](https://github.com/Irvantri-Standards/standards-array-framework/rules/29554613), default branch, deletion and force-push restrictions, required PR, zero reviews, required `verify` with integration ID 15368 and strict up-to-date policy, no bypass actors.
- Owner screenshots: Secret Protection enabled, push protection On, read-only default workflow token, Actions creation/approval of PRs unchecked. These are screenshot-based observations, not API readback; see [verification evidence](https://github.com/Irvantri-Standards/standards-array-framework/issues/1#issuecomment-7725351772). Owner reported completing publication and access checklist; no independent audit of history, licensing, access or credentials is claimed.
- ChatGPT (Web): [SAF assessment PA-SAF-20261215-001](https://github.com/Irvantri-Standards/standards-array-framework/issues/6#issuecomment-7725651736), [corrected E-03](https://github.com/Irvantri-Standards/standards-array-framework/issues/6#issuecomment-7725684822), [independent review](https://github.com/Irvantri-Standards/standards-array-framework/issues/6#issuecomment-7725766569) and [Owner acceptance](https://github.com/Irvantri-Standards/standards-array-framework/issues/6#issuecomment-7725929143). Four conditional direct operations only: READ:repo (specified SAF ref), CI:github-actions:read (existing results/logs), EXEC:local (assessed synthetic command only), GH:issue (authorized comments/readback on Issue #6 only). SAF scope; no cross-repository transfer or full Inspector qualification. Review due 2027-03-15 or earlier on material changes; see project profile for restrictions. No automated assessment evaluator ran for SAF; independent scan limited to reviewed evidence snapshot.
- Initial GitHub Actions [run #1](https://github.com/Irvantri-Standards/standards-array-framework/actions/runs/49466520418) passed on prior governance head `8be7618762249ba157524cd1f9211915301e6134`; all 11 negative fixtures detected their intended defect. Recheck current PR head before merge. No full inspection accepted; limited operation assurance accepted separately above. No waivers identified or granted.

## Open work

1. Owner direction accepted; ADR 0001 records single identity, existing-sign-ins policy, on-authorization merging, public visibility and draft v0.4.0. Verify actual access and credentials configuration, and review the current PR diff.
2. Record accepted limited platform scope; establish role-appropriate Inspector qualification separately. Add the remaining risk label and confirm all three risk labels.
3. Verify each exact PR head, complete owner review and merge through the active main ruleset. A separate named authorization is needed for each agent merge; the owner may merge directly. Track unresolved publication, licensing and brand decisions separately if applicable. Do not merge this proposal before review and applicable gates.
4. Register the inspection cadence and baseline in Standards Design and complete the applicable G03 inspection workflow.
5. Align SAF-CORE document control and editorial conventions in the separate tracked issue; do not change SAF semantics or infer formal version approval.
