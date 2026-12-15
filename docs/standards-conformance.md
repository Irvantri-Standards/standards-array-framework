# Standards Design adoption status

**Status:** Proposed adoption; not a conformance verification, approval or waiver.  
**Date:** 2026-12-15  
**Subject:** Irvantri-Standards/standards-array-framework, baseline commit `6fc01498451263817290d664ba2d22029a494148`.

## Authority and classification

SAF consumes applicable approved Standards Design standards; it is not a new entry in the Standards Design Library Index or a new Series A–H standard. See [A01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/A_Governance/A01_Document-Control.md) §2.2 and §5.1.4. SAF-CORE remains a project specification. Do not publish an external offering name or claim a brand tier without the registration and approval required by [A03](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/A_Governance/A03_Entity-and-Brand-Architecture.md) and [C02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/C_Information-and-Verbal/C02_Terminology-and-Vocabulary.md). Formal rendered documents must be checked against [E01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/E_Documents-and-Print/E01_Formal-Document-Layout.md) and [E02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/E_Documents-and-Print/E02_Versioning-and-Draft-Marking.md) and the related visual and document-body standards; Markdown alone does not establish page-layout conformance.

## Repository adoption

| Standard | Edition | Application | Evidence / remaining work |
| --- | --- | --- | --- |
| [G01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/G_Processes-and-Delivery/G01_Change-Workflow-and-Roles.md) | v4.1.0 | Core | Issue/PR templates, proposed project profile and ADR supplied for review. Confirm owner, platform registration, label set, checks and merge workflow. |
| [G02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/G_Processes-and-Delivery/G02_Release-Deploy-and-Rollback.md) | v2.0.0 | N/A | Documentation-only baseline has no production deploy; reassess if deployment is introduced. |
| [G03](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/G_Processes-and-Delivery/G03_Inspection-Audit-and-Review.md) | v1.1.0 | Applicable to quality assessment; inspection adoption planned | Proposed annual cadence; register central cadence and baseline, use required inspection method, and obtain evidence. |
| [H01](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/H_Quality-Security-and-Integrity/H01_Verification-Gates-and-CI.md) | v2.0.0 | Core | Proposed Verify Check, pinned checkout, dependency-update configuration, and documentation/static checks supplied. Check execution, main ruleset, and repository settings require verification. |
| [H02](https://github.com/Irvantri-Standards/standards-design/blob/main/01_Standards/H_Quality-Security-and-Integrity/H02_Agent-Access-and-Supply-Chain-Security.md) | v2.0.0 | Core | Accept identity and credentials ADR; verify secret scanning, push protection, platform scope and permission controls. |

Conformance dates: G01/H01/H02 — 2027-03-05; G03 — 2027-03-07. These are adoption targets, not evidence of present conformance. See [PUB05](https://github.com/Irvantri-Standards/standards-design/blob/main/04_Publications/PUB-05_AI-Assisted-Development-Adoption-Guide.md) for informative adoption guidance; the approved standards prevail.

## Preflight and blockers

- GitHub API readback: main at the baseline SHA above; root contains README.md, SAF-CORE.md and CHANGELOG.md; no existing project profile, ADRs or workflows at that baseline.
- Rulesets API: HTTP 403, stating an upgrade or public visibility is required. Owner proposes public visibility (2026-12-15) but explicitly did not authorize changing it. Keep private pending publication review and owner action. Verify secret-scanning availability separately. Merge and rebase are currently enabled alongside squash; H01 requires squash only.
- ChatGPT (Web) has an accepted assessment for Standards Design only. Its scope is not transferred to SAF; no formal assurance is claimed for this proposal.
- No full inspection or GitHub Actions execution verified for this proposal. The verification script is supplied for testing; see the exact-head PR evidence for results. Review is not approval. No waivers are identified or granted.

## Open work

1. Repository Owner: confirm sole write/reviewer access, code owner and credentials approach; accept or revise ADR 0001. The owner-proposed single identity, on-authorization merge, public visibility approach, and v0.4.0 draft are recorded. Public exposure is not authorized.
2. Verify or register platform eligibility in SAF; add the remaining risk label and confirm all three risk labels.
3. Test the proposed Verify Check and required doc checks. Before public exposure, review all history, branches, PRs, issues, secrets, confidential data, licensing and brand classification. Only the owner changes visibility/settings; enable and verify the H01/H02 controls, including squash-only merging, automatic branch deletion, read-only default token, secret scanning and push protection. Do not merge this proposal before review and applicable gates.
4. Register the inspection cadence and baseline in Standards Design and complete the applicable G03 inspection workflow.
5. Align SAF-CORE document control and editorial conventions in the separate tracked issue; do not change SAF semantics or infer formal version approval.
