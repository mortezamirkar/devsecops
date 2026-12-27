# OpenSSF Scorecard and Automated Validation Gates

Measuring security posture manually across dozens or hundreds of repositories is slow and error-prone. Without automated enforcement, repositories drift toward insecure states: developers disable branch protection during urgent releases, introduce mutable GitHub Action tags, or expand CI token permissions.

[OpenSSF Scorecard](https://github.com/ossf/scorecard) is an automated security evaluation engine maintained by the Open Source Security Foundation (OpenSSF). It evaluates code repositories against 18+ critical supply chain and pipeline security checks, generating a standardized score from **0.0 to 10.0** alongside actionable remediation advice.

```text
 ┌──────────────────────┐      ┌─────────────────────────┐      ┌────────────────────────┐
 │ Repository & CI/CD   │ ───► │ OpenSSF Scorecard Engine│ ───► │ Automated Quality Gate │
 │ (Code, Actions, IAM) │      │ (18+ Security Checks)   │      │ (Score >= 7.5 ? Pass)  │
 └──────────────────────┘      └─────────────────────────┘      └────────────────────────┘
```

---

## The Scorecard Checks

Scorecard evaluates repositories across key supply chain and CI/CD attack surfaces:

| Check | Focus Area | High-Risk Failure Condition | Weight |
|---|---|---|---|
| **Branch-Protection** | Flow Control | Direct pushes allowed to default branch; PR reviews not required | 10 / 10 |
| **Dangerous-Workflow** | CI/CD PPE | Untrusted PR trigger (`pull_request_target`) checking out untrusted code | 10 / 10 |
| **Token-Permissions** | Least Privilege | Default `GITHUB_TOKEN` runs with broad read/write permissions | 10 / 10 |
| **Pinned-Dependencies**| Supply Chain | Third-party GitHub Actions or container base images pinned to mutable tags | 8 / 10 |
| **Binary-Artifacts** | Integrity | Compiled executable binaries or archives committed into the Git tree | 8 / 10 |
| **SAST** | Code Security | Static application security testing tool not run on pull requests | 7 / 10 |
| **Vulnerabilities** | Known Flaws | Known unfixed CVEs present in declared dependencies (OSV integration) | 7 / 10 |
| **Security-Policy** | Governance | Missing `SECURITY.md` vulnerability disclosure contact | 4 / 10 |
| **Signed-Releases** | Provenance | Release artifacts not cryptographically signed with Sigstore or GPG | 5 / 10 |
| **Fuzzing** | Deep Testing | No automated continuous fuzzing enabled (e.g. OSS-Fuzz) | 5 / 10 |

---

## Running Scorecard in GitHub Actions

The Scorecard GitHub Action runs periodically and publishes results to GitHub's **Code Scanning (SARIF)** dashboard, providing developers with inline alerts in pull requests:

```yaml
name: Scorecard Supply Chain Analysis

on:
  branch_protection_rule:
  schedule:
    - cron: '30 4 * * 1' # Every Monday at 04:30 UTC
  push:
    branches: [ "main" ]

permissions: read-all

jobs:
  analysis:
    name: Scorecard security verification
    runs-on: ubuntu-latest
    permissions:
      security-events: write # Required to upload SARIF to GitHub code scanning
      id-token: write        # Required to publish to OpenSSF public ledger
      contents: read
      actions: read

    steps:
      - name: Checkout code
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          persist-credentials: false

      - name: Run Scorecard analysis
        uses: ossf/scorecard-action@62b2cac7ed8198b15735ed49ab1e5cf35480ba46 # v2.4.0
        with:
          results_file: results.sarif
          results_format: sarif
          # Publish results to OpenSSF REST API for public badge display
          publish_results: true

      - name: Upload SARIF results to GitHub Security tab
        uses: github/codeql-action/upload-sarif@b56ba49b26e50535fa1e7f7db0f4f7b4bf65d80d # v3.28.10
        with:
          sarif_file: results.sarif
```

---

## Building an Automated Quality Gate

While uploading SARIF alerts provides visibility, robust DevSecOps requires an **automated blocking gate**. If a pull request or repository modification drops the Scorecard score below your organization's required baseline (e.g., `< 7.5`), the CI pipeline must fail immediately.

### Scripted Scorecard Gate in CI (`scorecard-gate.sh`)

```bash
#!/usr/bin/env bash
set -euo pipefail

MIN_SCORE=7.5
REPO="${1:-}"

if [[ -z "$REPO" ]]; then
  echo "Usage: ./scorecard-gate.sh <owner/repo>"
  exit 1
fi

echo "==> Evaluating OpenSSF Scorecard for repository: $REPO"
scorecard --repo="github.com/$REPO" --format=json > scorecard-output.json

# Extract overall score using jq
SCORE=$(jq -r '.score' scorecard-output.json)

echo "==> Current OpenSSF Scorecard rating: $SCORE / 10.0 (Required minimum: $MIN_SCORE)"

# Identify critical failing checks (score < 5)
echo "==> Failing security checks:"
jq -r '.checks[] | select(.score < 5) | "[-] \(.name): \(.score)/10 - \(.reason)"' scorecard-output.json

# Check gate condition
if (( $(echo "$SCORE < $MIN_SCORE" | bc -l) )); then
  echo "❌ SECURITY GATE FAILED: Scorecard score $SCORE is below the minimum threshold ($MIN_SCORE)."
  exit 1
else
  echo "✅ SECURITY GATE PASSED: Scorecard score $SCORE satisfies organizational baseline."
fi
```

### GitHub Actions Workflow with Enforced Blocking Gate

```yaml
jobs:
  scorecard-gate:
    runs-on: ubuntu-latest
    steps:
      - name: Install Scorecard CLI
        run: |
          curl -sSL -o scorecard "https://github.com/ossf/scorecard/releases/download/v5.0.0/scorecard_5.0.0_linux_amd64"
          chmod +x scorecard
          sudo mv scorecard /usr/local/bin/

      - name: Enforce Security Baseline
        run: |
          scorecard --repo="github.com/${{ github.repository }}" --format=json > scorecard.json
          SCORE=$(jq -r '.score' scorecard.json)
          echo "Scorecard rating: $SCORE"
          if (( $(echo "$SCORE < 7.5" | bc -l) )); then
            echo "::error::OpenSSF Scorecard score ($SCORE) is below required baseline (7.5)!"
            exit 1
          fi
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

---

## OpenSSF Best Practices Badge Program

In addition to the automated Scorecard, the [OpenSSF Best Practices Badge Program](https://bestpractices.coreinfrastructure.org/) (formerly CII Badge) provides a formal, criteria-driven certification for projects across three tiers:

1. **Passing (Baseline)**: Public code repository, basic security reporting policy, automated build and test suite, clear open-source license.
2. **Silver (Intermediate)**: Enforced cryptographic signing of releases, 80%+ test coverage, dynamic analysis run on all PRs, documented architectural threat models.
3. **Gold (Advanced)**: Formal two-person code reviews, reproducible builds, hardened memory-safe libraries, proactive penetration testing.

Integrating the badge into your repository `README.md` provides verifiable evidence of security maturity to enterprise customers and auditors.

---

## Common Pitfalls

- **Evaluating only open-source repositories**: Scorecard can also audit private GitHub Enterprise repositories by supplying a scoped Personal Access Token (PAT) with repository read permissions.
- **Ignoring low-hanging fruit**: Often, simply adding a 5-line `SECURITY.md` and setting top-level `permissions: read-all` in CI workflows increases a repository score from 4.2 to 7.8 immediately.
- **Treating Scorecard as a one-time audit**: Teams frequently pass a Scorecard audit before a major launch, only to suffer configuration drift weeks later. Run Scorecard weekly on a cron schedule.

---

## Maturity Progression

| Level | Goal | Enforcement Model | Target Score |
|---|---|---|---|
| **Starter** | Visibility | Scorecard runs weekly; SARIF alerts uploaded to Security tab | >= 5.0 / 10 |
| **Intermediate** | Non-blocking Gating | Scorecard runs on every PR; comments posted with score changes | >= 7.0 / 10 |
| **Advanced** | Enforced Branch Gate | PRs blocked if score drops below baseline; Allstar policy enforcement active | >= 8.5 / 10 |

---

## Tools[^1]

### Open-source

- [Allstar](https://github.com/ossf/allstar) — Continuously enforces organization-level GitHub security rules (branch protection, outside collaborators).
- [OpenSSF Scorecard](https://github.com/ossf/scorecard) — Automated supply chain and CI/CD security evaluation engine.
- [Scorecard GitHub Action](https://github.com/ossf/scorecard-action) — Official GitHub Action for running Scorecard in CI and generating SARIF reports.

### Commercial

- [Cycode](https://cycode.com/) — Enterprise repository posture management aligned with OpenSSF criteria.
- [Legit Security](https://www.legitsecurity.com/) — Continuous monitoring of OpenSSF Scorecard benchmarks across multi-cloud Git providers.

---

### Links

[^1]: Listed in alphabetical order.
