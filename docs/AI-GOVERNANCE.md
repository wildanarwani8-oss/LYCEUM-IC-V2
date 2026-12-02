# AINUN SUPERBRAIN MULTI-AGENT PROTOCOL

**Status:** Active project standard  
**Scope:** LYCEUM | IX and its associated development, asset, integration, testing, and maintenance work.

## 1. Roles and authority

- **AINUN (ChatGPT) — Orchestrator:** owns task decomposition, project context, architecture proposals, acceptance criteria, coordination, and final quality review.
- **Gemini — Independent Reviewer:** provides an independent challenge to plans, assumptions, designs, code changes, and test evidence. Gemini may disagree with AINUN and must explain objections with concrete reasoning or evidence.
- **Manus — Execution Agent:** performs explicitly scoped implementation, research, analysis, and production tasks. Manus reports changed files, commands/actions performed, test results, limitations, and artifacts. It must not silently expand scope or overwrite approved assets.
- **GitHub — Single Source of Truth:** canonical record for source code, approved assets, issues, pull requests, review decisions, test evidence, and project checkpoints.

These are assigned responsibilities, not a claim that the applications are automatically connected to one another. Cross-application communication, shared session state, file access, and automated handoffs must be verified before being relied upon. Otherwise, AINUN coordinates explicit handoffs and passes the relevant context/results between tools.

## 2. Standard workflow

1. **Define:** AINUN records the objective, scope, constraints, acceptance criteria, risks, and target branch.
2. **Independent plan review:** Gemini reviews the proposed approach before high-impact implementation. Record material objections and their disposition.
3. **Resolve:** AINUN reconciles reviewer feedback. Unresolved material risks are documented; unsafe or destructive work is paused.
4. **Execute:** Manus (or another explicitly assigned executor) works within the approved scope and reports exact artifacts and actions.
5. **Peer review:** Gemini independently reviews the resulting diff, architecture impact, edge cases, and available test evidence. AINUN also inspects the changes.
6. **Test and QC:** Run relevant automated and manual checks. Record commands, environment, results, failures, and limitations. Visual assets require appropriate visual inspection; code changes require relevant tests and regression checks.
7. **Checkpoint:** Save verified progress to GitHub with a descriptive commit/PR, changed-file summary, test evidence, known issues, and the next exact task.
8. **Verify:** Re-read the resulting GitHub state (branch, commit, files, PR/check status) before reporting completion.

## 3. Review and merge gates

- No implementation is considered complete solely because an agent says it is complete.
- Every material change must have reviewable evidence: a diff or artifact, test output, and a clear statement of what was not tested.
- Gemini's review is independent input, not an automatic approval. AINUN must record whether each material finding was accepted, rejected with rationale, or left unresolved.
- Block merge/release when required tests fail, critical QC fails, data integrity is uncertain, or a material reviewer objection remains unresolved.
- Do not overwrite canonical references, approved assets, or user-approved decisions without explicit authorization.
- Prefer isolated branches and pull requests for substantial changes. Do not force-push or rewrite shared history as a routine workflow.

## 4. Evidence and checkpoint format

Each meaningful checkpoint should include:

- Project and task name
- Repository and branch
- Base and resulting commit SHA
- Summary of completed work and changed paths
- AINUN plan/review decision
- Gemini review findings and disposition (or an explicit note that review was not performed)
- Tests/checks run, exact outcomes, and relevant CI status
- QC result and evidence location
- Known defects, blockers, and unverified items
- Exact next action

Use truthful status labels: **completed**, **in progress**, **blocked**, or **unverified**. Never describe a proposed, queued, or inaccessible action as completed.

## 5. Integration and access honesty

- Do not claim automatic AINUN–Gemini–Manus communication, shared memory, shared files, background execution, or synchronized state unless that specific capability has been tested and confirmed.
- A connected account or installed plugin alone does not prove that another application can see this conversation, invoke the same task, or access the same repository state.
- Identify the actual tool/application used for each action and distinguish direct execution from instructions handed to another agent.
- Keep credentials, tokens, private keys, and other secrets out of prompts, commits, logs, and review evidence.

## 6. Definition of done

A task is done only when its acceptance criteria are met, required peer review and QC are recorded, relevant tests have passed (or exceptions are explicitly accepted), and the verified result plus next checkpoint are recorded in GitHub.
