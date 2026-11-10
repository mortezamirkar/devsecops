# CIS Software Supply Chain Security Benchmark

The Center for Internet Security (CIS) Software Supply Chain Security Benchmark provides prescriptive, consensus-based security configuration baselines designed to harden the entire modern software delivery lifecycle. While frameworks like [SLSA](2-3-6-5-SLSA-Framework.md) focus on build integrity and artifact provenance, and [OpenSSF Scorecard](2-3-6-6-OpenSSF-Scorecard-and-Automated-Gates.md) automates repository heuristics, the CIS Benchmark provides an authoritative, auditable control framework across the four critical vectors of the software supply chain: **Source Code**, **Build Pipelines**, **Dependencies**, and **Artifacts & Delivery**.

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                      CIS Software Supply Chain Benchmark Matrix                          │
├───────────────────┬───────────────────┬──────────────────────┬──────────────────────────┤
│ 1. Source Code    │ 2. Build Pipeline │ 3. Dependencies      │ 4. Artifacts & Delivery  │
├───────────────────┼───────────────────┼──────────────────────┼──────────────────────────┤
│ - Branch Protect  │ - Ephemeral Nodes │ - Exact Pinning      │ - Cryptographic Signatures│
│ - Mandatory Review│ - Least Privilege │ - Lockfile Integrity │ - SLSA L3 Provenance     │
│ - Commit Signing  │ - OIDC Workload Id│ - Private Registry   │ - Immutable OCI Registries│
│ - Admin MFA & RBAC│ - Build Isolation │ - Cooldown Policies  │ - Admission Gate Verif.  │
└───────────────────┴───────────────────┴──────────────────────┴──────────────────────────┘
```

---

## 1. Domain Breakdown and Core Recommendations

### Domain 1: Source Code Management (SCM)

The source code repository is the root of trust for software development. Unauthorized modifications at this stage propagate directly to production.

- **1.1 Enforce Branch Protection Rules on Default Branches**:
  - Prevent direct pushes to `main`/`master` without exception.
  - Require pull request reviews before merging (minimum of 2 independent approvers for production-grade repositories).
  - Require review dismissal on new commits to avoid approving unreviewed delta changes.
  - Restrict who can push or merge to specific designated teams or release managers.
- **1.2 Enforce Cryptographic Commit Signing**:
  - Require GPG, SSH, or Sigstore commit signing on all merged commits.
  - Enable "Vigilant Mode" or strict signature verification in GitHub/GitLab to highlight unverified commits.
- **1.3 Require Passing Status Checks Before Merging**:
  - Ensure all automated security scans (SAST, SCA, Secret Scanning, Unit Tests) must pass before pull requests can be merged.
  - Require branches to be up-to-date with the base branch prior to merging (strict branch status checks).
- **1.4 Access Control and Organization Governance**:
  - Enforce mandatory Multi-Factor Authentication (MFA) across all repository members.
  - Deprecate personal access tokens (PATs) in favor of scoped, time-bound GitHub Apps or fine-grained personal access tokens with minimal scopes.
  - Continuously audit and automatically archive stale branches and inactive repositories.

---

### Domain 2: Build Pipeline Security

Build pipelines process untrusted inputs (pull requests, third-party code) and produce sensitive artifacts. Compromising the build pipeline bypasses source code controls entirely.

- **2.1 Build Isolation and Ephemeral Execution**:
  - Run all CI jobs in clean, isolated, single-use ephemeral runner instances (e.g., Kubernetes pods via Actions Runner Controller or AWS Fargate).
  - Destroy the entire execution environment immediately upon job completion to prevent cross-job contamination.
- **2.2 Least Privilege Build Credentials and OIDC**:
  - Forbid long-lived cloud credentials (such as static AWS IAM access keys or GCP service account keys) stored in repository secrets.
  - Mandate OpenID Connect (OIDC) Workload Identity Federation: the runner exchanges a short-lived cryptographically signed JWT token for temporary cloud access.
  - In GitHub Actions, configure `permissions: read-all` at the top level of every workflow and grant write access only to the specific capability needed (e.g., `id-token: write` for OIDC, `contents: read`).
- **2.3 Prevent Untrusted Code Execution on Privileged Runners**:
  - Never trigger workflows on `pull_request_target` with automatic checkout of untrusted pull request code.
  - Require manual approval for first-time or external contributors before executing automated workflows.
- **2.4 Build Log Protection and Auditability**:
  - Mask all secrets, tokens, and authorization headers from standard output and build logs.
  - Forward audit logs (runner creation, secret access, workflow runs) to centralized SIEM/WORM storage.

---

### Domain 3: Dependency Security

Modern applications consist of 80–90% third-party and open-source code. Attackers frequently exploit typosquatting, dependency confusion, and compromised maintainer accounts.

- **3.1 Exact Dependency Pinning and Lockfile Integrity**:
  - Pin all direct dependencies to immutable versions or cryptographic digests.
  - Commit lockfiles (`package-lock.json`, `pnpm-lock.yaml`, `Cargo.lock`, `go.sum`) to the repository and enforce strict immutable installs (`npm ci --ignore-scripts` or `pnpm install --frozen-lockfile`).
  - Disable automated pre-install and post-install lifecycle scripts (`--ignore-scripts`) unless explicitly vetted.
- **3.2 Private Package Registry and Mirroring**:
  - Route external package fetches through an internal caching proxy or enterprise repository manager (Nexus, Artifactory, Liara NPM Mirror).
  - Configure scoped packages (`@company/*`) to resolve exclusively to private feeds to neutralize dependency confusion attacks.
- **3.3 Minimum Package Maturity and Cooldown Period**:
  - Block automated adoption of packages released less than 72 hours ago (package cooldown) to allow open-source security communities to detect malicious zero-day updates.
- **3.4 Automated Dependency Vulnerability Scanning**:
  - Execute automated SCA tools (Trivy, Snyk, Dependabot) in every CI run and block pull requests containing known Critical or High CVEs with available patches.

---

### Domain 4: Artifact Integrity and Delivery

The compiled binaries, container images, and deployment packages must be verifiably linked to the exact source code commit and build process.

- **4.1 Cryptographic Artifact Signing**:
  - Sign all container images, Helm charts, and binary packages immediately upon creation using Sigstore/Cosign.
  - Attach the cryptographic signature to the OCI registry alongside the image digest.
- **4.2 SLSA Build Level 3 Provenance**:
  - Automatically generate non-falsifiable in-toto build provenance attestations using a trusted isolated builder (`slsa-github-generator` or Tekton Chains).
  - Document the build invocation parameters, build repository URL, commit hash, and input dependencies.
- **4.3 Software Bill of Materials (SBOM)**:
  - Generate a standardized machine-readable SBOM (CycloneDX or SPDX format) at build time using tools like Syft or Trivy.
  - Cryptographically sign and attach the SBOM to the artifact in the registry.
- **4.4 Admission Gate Enforcement in Production**:
  - Deploy Kubernetes admission controllers (Kyverno, OPA Gatekeeper, or Sigstore Policy Controller) that strictly reject unsigned images or artifacts lacking valid provenance.

---

## 2. Hardening Example: CIS Benchmark GitHub Actions Implementation

The following example demonstrates an enterprise workflow hardened according to CIS Benchmark requirements:

```yaml
# .github/workflows/cis-hardened-build.yml
name: CIS Hardened Supply Chain Build

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

# Domain 2.2: Least privilege permissions
permissions:
  contents: read

jobs:
  build-and-verify:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
      id-token: write # Required for keyless OIDC signing

    steps:
      # Step 1: Checkout code with pinned SHA (Domain 1.3)
      - name: Checkout Source Code
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          persist-credentials: false

      # Step 2: Setup Node with package mirror and frozen lockfile (Domain 3.1 & 3.2)
      - name: Setup Node.js
        uses: actions/setup-node@39370e3970a6d050c480ffad4ff0ed4d3fdee5af # v4.1.0
        with:
          node-version: "20"
          cache: "npm"

      - name: Install Dependencies Securely
        run: |
          npm config set registry https://package-mirror.liara.ir/repository/npm/ --global
          npm ci --ignore-scripts

      # Step 3: Run Secret Scanning & SAST Status Checks (Domain 1.3)
      - name: Gitleaks Secret Detection
        uses: gitleaks/gitleaks-action@e811c7fa15610ec87c1cb3ad10037a1a0dfc83b8 # v2.3.4
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}

      # Step 4: Vulnerability & Dependency Scan (Domain 3.4)
      - name: Trivy Dependency & Config Scan
        uses: aquasecurity/trivy-action@18f2510ee396bbf400402947b394f2dd8c87dbb0 # v0.29.0
        with:
          scan-type: "fs"
          ignore-unfixed: true
          severity: "CRITICAL,HIGH"
          exit-code: "1"

      # Step 5: Install Cosign for Keyless Cryptographic Signing (Domain 4.1)
      - name: Install Cosign
        if: github.event_name != 'pull_request'
        uses: sigstore/cosign-installer@dc013ee765ffb0f5f82591f4c69f15b68612da5a # v3.8.0

      - name: Build Application
        run: npm run build
```

---

## 3. CIS Supply Chain Audit & Verification Commands

Verify compliance across your repository using these automated checks:

```bash
# 1. Audit repository branch protection rules via GitHub CLI
gh api repos/:owner/:repo/branches/main/protection \
  --jq '{
    required_status_checks: .required_status_checks.strict,
    required_approvals: .required_pull_request_reviews.required_approving_review_count,
    enforce_admins: .enforce_admins.enabled
  }'

# 2. Run OpenSSF Scorecard to evaluate CIS repository heuristics
docker run -e GITHUB_AUTH_TOKEN="$GITHUB_TOKEN" \
  gcr.io/openssf/scorecard:v5.0.0 \
  --repo=github.com/OWASP/DevSecOpsGuideline \
  --format=json | jq '.checks[] | {name: .name, score: .score}'

# 3. Cryptographically verify an artifact before deployment
cosign verify \
  --certificate-identity-regexp="https://github.com/my-org/my-repo/.*" \
  --certificate-oidc-issuer="https://token.actions.githubusercontent.com" \
  my-registry.io/app:v1.0.0
```

---

## 4. Summary & Related Frameworks

The CIS Software Supply Chain Security Benchmark bridges organizational policy and concrete technical implementation. For complete lifecycle assurance, pair this benchmark with:
- [SLSA Framework](2-3-6-5-SLSA-Framework.md) for non-falsifiable provenance and build levels.
- [OpenSSF Scorecard](2-3-6-6-OpenSSF-Scorecard-and-Automated-Gates.md) for automated continuous compliance scoring.
- [OWASP Top 10 CI/CD Security Risks](2-3-6-4-OWASP-Top-10-CICD-Security-Risks.md) for threat modeling build pipelines.
- [NIST SSDF Alignment](../../3-Governance/3-1-Compliance-Auditing/3-1-4-NIST-SSDF-Alignment.md) for regulatory and executive auditing.
