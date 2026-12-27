# OWASP DSOMM: DevSecOps Maturity Model

A successful DevSecOps initiative is not a binary state — an organization does not simply "have" or "not have" DevSecOps. Rather, security controls evolve across a spectrum of operational maturity, automation, and organizational adoption.

While [OWASP SAMM](https://owaspsamm.org/) provides executive-level governance across five broad business functions, the [OWASP DevSecOps Maturity Model (DSOMM)](https://dsomm.owasp.org/) zooms directly into the technical pipeline. DSOMM answers the day-to-day engineering question: **"What specific technical security control should our platform and application security teams implement next in the CI/CD pipeline?"**

```text
 ┌─────────────────────────────────────────────────────────────┐
 │                  OWASP DSOMM Core Dimensions                │
 └──────────────────────────────┬──────────────────────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
  Static Depth            Dynamic Depth           Infrastructure
  ├── Secrets Scan        ├── DAST Scans          ├── Container Hardening
  ├── SAST Analysis       ├── IAST Agents         ├── IaC Misconfig (Terraform)
  ├── SCA Dependencies    ├── API Fuzzing         └── Cloud Posture / Admission
  └── Code Review Gates   └── Misconfig Checks
                                │
                                ▼
                      Culture & Organization
                      ├── Security Champions
                      ├── Developer Training
                      └── Vulnerability SLAs
```

---

## The Four Matrix Dimensions

DSOMM organizes all technical DevSecOps activities across four primary dimensions:

### 1. Static Depth

Measures the depth and rigour of code inspection performed before code is compiled or deployed:
- **Secrets Scanning**: From post-commit detection to pre-commit blocking and real-time token revocation.
- **Static Application Security Testing (SAST)**: From daily scans with broad rulesets to custom semantic rules, incremental pull request scans, and low false-positive blocking gates.
- **Software Composition Analysis (SCA)**: From basic dependency vulnerability audits (`npm audit`) to license compliance, transitive dependency graphing, and reachability analysis.
- **Code Review**: From voluntary peer reviews to automated CODEOWNERS enforcement for security-critical paths.

### 2. Dynamic Depth

Measures testing of running applications and endpoints:
- **Dynamic Application Security Testing (DAST)**: From periodic baseline crawler scans of staging environments to authenticated, API-driven regression scans integrated directly into release pipelines.
- **Interactive Application Security Testing (IAST)**: Bytecode instrumentation monitoring runtime data flows during automated QA test suites.
- **API Fuzzing**: Grammar-based and mutation-based fuzzing testing unexpected inputs against OpenAPI/Swagger endpoints.

### 3. Infrastructure

Measures the security posture of the execution platform, build infrastructure, and hosting environments:
- **Infrastructure as Code (IaC) Scanning**: Scanning Terraform, OpenTofu, Helm charts, and CloudFormation for misconfigurations prior to provisioning.
- **Container Security**: Base image minimalization (distroless), vulnerability scanning, rootless execution, and multi-stage build optimization.
- **Policy Enforcement & Cloud Posture**: Kubernetes admission controllers (Kyverno, OPA Gatekeeper) enforcing runtime boundaries.

### 4. Culture and Organization

Measures how deeply security is embedded into human workflows, training, and governance:
- **Security Champions**: Scaling AppSec through embedded developers across feature teams.
- **Training & Gamification**: Hands-on secure coding challenges (OWASP Juice Shop), interactive labs, and role-based training.
- **SLAs and Technical Debt Governance**: Enforcing Mean Time to Remediate (MTTR) thresholds tied directly to executive scorecards.

---

## The Five DSOMM Maturity Levels

| Level | Name | Description | Operational Reality |
|---|---|---|---|
| **Level 1** | **Basic** | Ad-hoc, exploratory testing. Tools are run manually or intermittently with high noise and uncalibrated rulesets. | Developers view security tools as blockers; high false-positive rate; findings languish in spreadsheets. |
| **Level 2** | **Adoption** | Systematic scanning integrated into CI pipelines. Baselines are established; critical issues block releases. | Scans run automatically on default branches; basic dependency and secrets scanning active; triage SLAs defined. |
| **Level 3** | **High** | Shift-left enforcement. Fast security feedback occurs in the IDE and on pull requests before merge. | Incremental PR scans run in < 3 minutes; pre-commit hooks catch secrets; Security Champions review design changes. |
| **Level 4** | **Advanced** | Policy as Code and end-to-end telemetry. Pipeline security is hardened, signed, and continuously audited. | Zero-trust CI/CD; SLSA L3 provenance generated; admission controllers enforce policies; automated reachability analysis filters vulnerabilities. |
| **Level 5** | **Resilient** | Adaptive, self-healing security. Continuous validation, automated remediation, and automated threat response. | Automated vulnerability fix PRs merged with high test confidence; chaos security drills run continuously; automated rollback on runtime anomalies. |

---

## Detailed DSOMM Assessment Matrix

Use this matrix to benchmark your team's current implementation and define quarter-over-quarter milestones:

```text
┌────────────────────┬─────────────────────┬─────────────────────┬─────────────────────┐
│ Practice Area      │ Level 1 (Basic)     │ Level 2 (Adoption)  │ Level 3 (High)      │
├────────────────────┼─────────────────────┼─────────────────────┼─────────────────────┤
│ Secrets Scanning   │ Scans run weekly or │ Scans run in CI on  │ Pre-commit hooks    │
│                    │ post-commit         │ push; alerts notify │ block secrets; auto-│
│                    │                     │ security team       │ revocation enabled  │
├────────────────────┼─────────────────────┼─────────────────────┼─────────────────────┤
│ SAST Analysis      │ Nightly / manual    │ Pull request scans  │ Custom rules; PR    │
│                    │ full codebase scans │ block on Criticals  │ diff scans < 3 mins │
├────────────────────┼─────────────────────┼─────────────────────┼─────────────────────┤
│ SCA Dependencies   │ Alerts on known     │ CI gate blocks on   │ Reachability check; │
│                    │ vulnerabilities     │ Critical CVEs       │ private repo mirror │
├────────────────────┼─────────────────────┼─────────────────────┼─────────────────────┤
│ Container Security │ Base image scan on  │ Multi-stage builds; │ Distroless images;  │
│                    │ Dockerfile commit   │ non-root user       │ signed Cosign image │
├────────────────────┼─────────────────────┼─────────────────────┼─────────────────────┤
│ IaC Security       │ Manual review of    │ Terraform linters in│ Policy as code gate │
│                    │ cloud console       │ CI (Trivy, Checkov) │ (OPA / Conftest)    │
├────────────────────┼─────────────────────┼─────────────────────┼─────────────────────┤
│ Supply Chain       │ Raw build output    │ Signed binaries;    │ SLSA L3 provenance; │
│                    │ pushed to registry  │ SBOM generated      │ Admission gate      │
└────────────────────┴─────────────────────┴─────────────────────┴─────────────────────┘
```

---

## Conducting a DSOMM Maturity Assessment

A practical guide for AppSec leads and Platform Engineers conducting an assessment across product teams:

### Step 1: Pre-Assessment Preparation

- Select the assessment scope: a single critical microservice or an entire engineering division.
- Gather concrete evidence: inspect `.github/workflows/`, examine sample pull requests, review Dockerfiles, and query vulnerability dashboards. **Never accept verbal claims without verifying artifacts.**

### Step 2: Scoring the Matrix

- Evaluate each practice against the DSOMM criteria.
- **Rule of strict evidence**: If a team performs automated SAST on PRs (Level 2) but lacks custom rules or fast diff scans, score the practice at 2.0. If partial evidence exists for Level 3, score it at 2.5. Do not round up.

### Step 3: Visualizing the Maturity Profile

Plot results across a Radar (Spider) chart to highlight imbalances. A common anti-pattern is an organization scoring **Level 4 in Static SAST** while remaining at **Level 1 in CI/CD Pipeline Security and Secrets Management**.

### Step 4: Generating the Target Roadmap

Translate gaps into Jira/Linear epics for the upcoming engineering quarter:
- *Q1 Objective*: Elevate Secrets Management from Level 1 to Level 3 by deploying `gitleaks` pre-commit hooks and GitHub secret scanning across all 50 repositories.
- *Q2 Objective*: Elevate Container Security from Level 2 to Level 3 by migrating all core services to distroless images and signing images with Cosign.

---

## Common Pitfalls

- **Chasing Level 5 prematurely**: Attempting to implement automated vulnerability auto-remediation before your test suite has high code coverage leads to broken production builds and developer backlash.
- **Evaluating tools rather than outcomes**: Having a commercial SAST tool license installed does not make you Level 2 if developers ignore findings or bypass CI gates with admin privileges.
- **Treating the assessment as a punitive audit**: Scoring teams publicly creates incentives to suppress scanner findings or tweak severity thresholds. Focus the assessment on engineering support and risk reduction.

---

## Metrics and KPIs

| Metric | Target | Frequency |
|---|---|---|
| Average DSOMM maturity score across squads | >= 3.0 | Semi-annually |
| Dimension maturity variance across teams | < 0.8 points | Quarterly |
| % of critical findings addressed within SLA | 95%+ | Monthly |
| Mean Time to Remediate (MTTR) Critical vulnerabilities | < 24 hours | Continuous |

---

## Tools[^1]

### Open-source

- [DefectDojo](https://github.com/DefectDojo/django-DefectDojo) — Leading open-source vulnerability management and DevSecOps tracking dashboard; maps findings to maturity models.
- [OWASP DSOMM Metric Tool](https://github.com/wurstbrot/DevSecOps-MaturityModel) — Official questionnaire and radar visualization tool for OWASP DSOMM assessments.

### Commercial

- [Cycode](https://cycode.com/) — Continuous maturity tracking across code, pipeline, and infrastructure security dimensions.
- [Dazz](https://www.dazz.io/) — Automated remediation pipeline mapping vulnerabilities to root cause and code owners.

---

### Links

[^1]: Listed in alphabetical order.
