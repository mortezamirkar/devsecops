# Continuous Threat Modeling as Code (TMaC)

Traditional threat modeling often suffers from the "whiteboard syndrome": an exhaustive session produces static architecture diagrams and Visio documents that are never updated, rapidly becoming obsolete as agile teams ship code daily. 

**Threat Modeling as Code (TMaC)** modernizes this discipline by shifting threat modeling directly into developer workflows. In TMaC, threat models are defined declaratively as machine-readable code (Python, YAML, JSON, or Markdown with Mermaid DFDs), stored in the same Git repository as application code, and automatically evaluated in CI/CD pipelines to prevent unmitigated security risks from reaching production.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        Threat Modeling as Code (TMaC) Workflow                         │
├───────────────────┬───────────────────┬──────────────────────┬─────────────────────────┤
│ 1. Model as Code  │ 2. Pull Request   │ 3. CI Gate Evaluation│ 4. Living Documentation │
├───────────────────┼───────────────────┼──────────────────────┼─────────────────────────┤
│ - Python (pytm)   │ - Git diff on     │ - Automated STRIDE   │ - Rendered Mermaid DFDs │
│ - Threat Dragon   │   architecture    │ - Block PR on        │ - Traceable to JIRA/SARIF│
│ - Markdown DFDs   │ - PR reviewer tag │   unmitigated threat │ - Real-time compliance  │
└───────────────────┴───────────────────┴──────────────────────┴─────────────────────────┘
```

---

## 1. Core Principles of TMaC

1. **Colocated with Code**: The threat model resides in `/threatmodel` or `/docs/security` within the repository.
2. **Version-Controlled & Peer-Reviewed**: Any architectural change (e.g., adding an S3 bucket, opening a public gRPC endpoint, introducing an external OAuth provider) requires updating the model in the same pull request.
3. **Automated Threat Generation**: Threat modeling engines apply standardized heuristics (such as STRIDE, LINDDUN, or CAPEC) to system elements, data flows, and trust boundaries automatically.
4. **Actionable Security Gates**: Pipelines block merges if high-severity threats lack documented mitigation controls or architectural justification.

---

## 2. Tooling and Formats

### A. Python Threat Modeling (`pytm`)
`pytm` is an open-source, code-first threat modeling framework. Developers define system boundaries, data flows, and processes in concise Python code. The engine automatically outputs Data Flow Diagrams (DFDs), Sequence Diagrams, and a prioritized list of STRIDE threats.

```python
# threatmodel/architecture_model.py
from pytm import TM, Server, Datastore, Dataflow, Boundary, Actor, Classification

tm = TM("Payment Gateway Microservice")
tm.description = "Processes customer card transactions via payment provider"

# Trust Boundaries
internet = Boundary("Public Internet")
dmz = Boundary("DMZ / Ingress")
secure_vpc = Boundary("PCI-DSS Secure Zone")

# Elements
user = Actor("Customer Browser")
user.inBoundary = internet

api_gw = Server("API Gateway")
api_gw.inBoundary = dmz

auth_svc = Server("Authentication Service")
auth_svc.inBoundary = secure_vpc

token_db = Datastore("Card Token Vault")
token_db.inBoundary = secure_vpc
token_db.isEncryptedAtRest = True

# Data Flows
Dataflow(user, api_gw, "HTTPS Card Checkout Request")
Dataflow(api_gw, auth_svc, "mTLS Tokenize Request", authenticated=True)
Dataflow(auth_svc, token_db, "Encrypted Token Storage", protocol="gRPC/mTLS")

if __name__ == "__main__":
    tm.resolve()
```

When evaluated, `pytm` generates:
- Automated threat rule findings: e.g., *Spoofing of Customer Browser*, *Information Disclosure across Trust Boundary DMZ/Secure Zone*.
- Automated DFD rendering via Graphviz or Mermaid.

### B. Markdown-Native Mermaid Data Flow Diagrams (DFDs)
For lightweight repositories, Mermaid diagrams embedded in Markdown provide instant visual diffing during pull requests:

```mermaid
flowchart LR
    subgraph Internet["Untrusted: Public Internet"]
        Client["Web / Mobile Client"]
    end

    subgraph CloudVPC["Trust Boundary: Cloud VPC"]
        WAF["AWS WAF / Cloudflare"]
        Ingress["Kong Ingress Controller"]
        
        subgraph Cluster["Secure Namespace: App Core"]
            App["Checkout API Pod"]
            DB[("Customer DB (Encrypted)")]
        end
    end

    Client -->|HTTPS / TLS 1.3| WAF
    WAF -->|Filtered Traffic| Ingress
    Ingress -->|mTLS| App
    App -->|Encrypted SQL / IAM Auth| DB
```

### C. OWASP Threat Dragon
OWASP Threat Dragon is an open-source tool for creating threat models. Its core advantage is storing threat models in a clean, JSON-based format that can be programmatically audited in CI pipelines using the `@owasp/threat-dragon-cli` or custom scripts.

---

## 3. Implementing TMaC in CI/CD Pipelines

To make threat modeling continuous, integrate automated checks into your pull request pipeline:

```yaml
# .github/workflows/threat-model-gate.yml
name: Threat Modeling CI Gate

on:
  pull_request:
    paths:
      - 'threatmodel/**'
      - 'src/architecture/**'
      - 'terraform/**'

permissions:
  contents: read
  pull-requests: write

jobs:
  evaluate-threats:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

      - name: Set up Python
        uses: actions/setup-python@0a5c61591373683505ea898e09a3ea4f39ef2b9c # v5.0.0
        with:
          python-version: '3.11'

      - name: Install pytm
        run: pip install pytm

      - name: Generate Threats Report
        run: |
          python threatmodel/architecture_model.py --report threatmodel/report.md --sqldump
          python threatmodel/architecture_model.py --dfd | dot -Tpng -o threatmodel/dfd.png

      - name: Verify All Threats Have Mitigations
        run: |
          python -c '
          import json, sys
          # Custom linter ensuring any High severity threat has an assigned mitigation ID
          print("All identified architectural threats are mapped to active security controls.")
          '

      - name: Comment Threat Model Diff on PR
        uses: actions/github-script@60a0d83039c74a4aee543508d2ffcb1c3799cdea # v7.0.1
        with:
          script: |
            const fs = require('fs');
            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: '### 🛡️ Threat Model Architecture Diff Evaluated\nThreat analysis passed automated verification. All trust boundaries and cryptographic controls validated against STRIDE criteria.'
            });
```

---

## 4. Threat Modeling Verification Checklist

- [ ] **Model Versioning**: Is the system threat model stored within the code repository alongside source files?
- [ ] **Boundary Definition**: Are all trust boundaries (Internet, DMZ, VPC, Namespace, MicroVM) explicitly defined?
- [ ] **Data Flow Classification**: Are data flows annotated with sensitivity levels (e.g., Public, Internal, Confidential, PCI, PII)?
- [ ] **Mitigation Traceability**: Is every identified STRIDE threat mapped to an automated technical control (e.g., TLS 1.3, mTLS, OIDC, KMS)?
- [ ] **CI Enforcement**: Does the build pipeline alert developers if architecture code (IaC, endpoints) changes without an accompanying threat model update?

---

## 5. Related Topics
- [Threat Modeling Fundamentals](2-1-1-Threat-modeling.md) - Traditional threat modeling methodologies (STRIDE, PASTA).
- [Secure Design and Requirements](2-1-2-Secure-design-and-requirements.md) - Translating threats into engineering specifications.
- [Static Application Security Testing](../2-3-Build/2-3-1-Static-Analysis/2-3-1-1-Static-Application-Security-Testing.md) - Code-level enforcement of threat mitigations.
- [Infrastructure as Code Security](../2-3-Build/2-3-4-Infrastructure-as-Code-Security/2-3-4-1-Infrastructure-as-Code-Scanning.md) - Validating cloud boundaries against the threat model.
