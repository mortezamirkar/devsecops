# NIST SSDF Alignment: The Master Secure Software Development Mapping

In an era of increasing regulatory oversight, organizations cannot treat software security as an informal promise. The **NIST Secure Software Development Framework (SSDF)**, documented in [NIST Special Publication 800-218](https://csrc.nist.gov/Projects/ssdf), has become the de facto international benchmark for secure software creation.

Driven by United States Executive Order 14028 and OMB Memoranda M-22-18 and M-23-16, any organization supplying software or digital services to federal agencies (and increasingly to enterprise buyers) must formally attest that their software development lifecycle adheres to NIST SSDF practices.

This document provides a comprehensive mapping between every NIST SSDF practice task, the corresponding technical chapters in this OWASP DevSecOps Guideline, and the exact cryptographic or digital evidence your pipeline must generate to prove compliance.

```text
 ┌─────────────────────────────────────────────────────────────┐
 │                NIST SP 800-218 Practice Groups              │
 └──────────────────────────────┬──────────────────────────────┘
                                │
        ┌───────────────────────┼───────────────────────┐
        ▼                       ▼                       ▼
  PO: Prepare Org.        PS: Protect Software    PW: Produce Secure
  ├── Security Criteria   ├── Branch Protections  ├── Threat Modeling
  ├── Secure Toolchains   ├── Signed Releases     ├── SAST, SCA, DAST
  └── Hardened Envs       └── SBOM Provenance     └── Secure Defaults
                                │
                                ▼
                       RV: Respond to Vulns
                       ├── Vulnerability Intake
                       ├── Remediation SLAs
                       └── Root Cause Analysis
```

---

## The Four Practice Groups Explained

NIST SSDF is organized into four core practice groups:

### 1. Prepare the Organization (PO)

Ensures people, processes, and technology are in place at the organizational level *before* software development begins.
- **PO.1**: Define security requirements for software development.
- **PO.2**: Implement roles and responsibilities (e.g. [Security Champions](../../1-People/1-1-Shape-the-team/1-1-1-Security-champions.md)).
- **PO.3**: Implement supporting toolchains (automated scanners, linters, and CI runners).
- **PO.4**: Define and use criteria for software security checks (e.g. [Security Gates](../../2-Process/2-3-Build/2-3-5-Security-Gates.md)).
- **PO.5**: Implement and maintain secure environments for software development.

### 2. Protect the Software (PS)

Guards software components, source code, build scripts, and packaged artifacts from tampering and unauthorized modification.
- **PS.1**: Protect all forms of code from unauthorized access and tampering (e.g. [Repository Hardening](../../2-Process/2-2-Develop/2-2-1-Pre-commit/2-2-1-4-Repository-Hardening.md)).
- **PS.2**: Provide a mechanism for verifying software release integrity (e.g. [Artifact Signing and Provenance](../../2-Process/2-3-Build/2-3-6-Supply-Chain-Security/2-3-6-2-Artifact-Signing-and-Provenance.md)).
- **PS.3**: Archive and protect each software release (including [SBOMs](../../2-Process/2-3-Build/2-3-6-Supply-Chain-Security/2-3-6-1-SBOM.md) and immutable audit records).

### 3. Produce Well-Secured Software (PW)

Executes security controls throughout software design, implementation, compilation, and testing.
- **PW.1 & PW.2**: Design software securely and perform [Threat Modeling](../../2-Process/2-1-Design/2-1-1-Threat-modeling.md).
- **PW.4**: Reuse existing, well-secured software (third-party dependency vetting via [SCA](../../2-Process/2-3-Build/2-3-2-Software-Composition-Analysis/2-3-2-1-Software-Composition-Analysis.md)).
- **PW.5**: Create source code adhering to secure coding standards.
- **PW.6**: Configure compiler, build, and interpreter security flags.
- **PW.7**: Review human-readable code (peer review and [SAST](../../2-Process/2-3-Build/2-3-1-Static-Analysis/2-3-1-1-Static-Application-Security-Testing.md)).
- **PW.8**: Test executable code for vulnerabilities ([DAST](../../2-Process/2-4-Test/2-4-2-Dynamic-Application-Security-Testing.md), [IAST](../../2-Process/2-4-Test/2-4-1-Interactive-Application-Security-Testing.md), and [API Security](../../2-Process/2-4-Test/2-4-4-API-Security.md)).
- **PW.9**: Configure software to have secure defaults.

### 4. Respond to Vulnerabilities (RV)

Identifies vulnerabilities in deployed software and executes prompt, root-cause remediation.
- **RV.1**: Identify and confirm vulnerabilities on an ongoing basis ([VDP](../../2-Process/2-7-Operate/2-7-5-VDP-and-Bug-bounty.md) and [Vulnerability Management](../../2-Process/2-7-Operate/2-7-4-Vulnerability-Management.md)).
- **RV.2**: Assess, prioritize, and remediate vulnerabilities within defined SLAs.
- **RV.3**: Analyze vulnerabilities to identify their root causes and improve upstream practices.

---

## The Master DevSecOps Mapping Matrix

This matrix connects the NIST SSDF 1.1 practices directly to pipeline implementations and audit evidence:

| SSDF Task | Practice Description | DevSecOps Guideline Chapter | Pipeline Control & Tool | Verifiable Audit Evidence |
|---|---|---|---|---|
| **PO.1.1** | Identify security requirements | [Secure Design](../../2-Process/2-1-Design/2-1-2-Secure-design-and-requirements.md) | Jira security ticket template | Architectural requirements spec |
| **PO.2.1** | Establish developer roles & training | [Security Champions](../../1-People/1-1-Shape-the-team/1-1-1-Security-champions.md) | Champion training track | Champion roster & meeting logs |
| **PO.3.1** | Automated toolchains | [Security Gates](../../2-Process/2-3-Build/2-3-5-Security-Gates.md) | GitHub Actions / GitLab CI | CI pipeline definitions (`.ya?ml`) |
| **PO.4.1** | Define security gate criteria | [Security Gates](../../2-Process/2-3-Build/2-3-5-Security-Gates.md) | SARIF gate thresholds | Policy file & gate exit code logs |
| **PO.5.1** | Secure build environments | [Workstation & Dev Security](../../2-Process/2-2-Develop/2-2-4-Developer-Workstation-and-Dev-Container-Security.md) | Dev Containers, ephemeral VMs | Runner configuration logs |
| **PS.1.1** | Protect code from tampering | [Repository Hardening](../../2-Process/2-2-Develop/2-2-1-Pre-commit/2-2-1-4-Repository-Hardening.md) | GitHub Branch Rulesets | Branch protection export |
| **PS.2.1** | Verify artifact integrity | [Artifact Signing & Provenance](../../2-Process/2-3-Build/2-3-6-Supply-Chain-Security/2-3-6-2-Artifact-Signing-and-Provenance.md) | Sigstore Cosign | Signed certificate in Rekor log |
| **PS.3.2** | Collect and retain SBOM | [SBOM](../../2-Process/2-3-Build/2-3-6-Supply-Chain-Security/2-3-6-1-SBOM.md) | Syft, CycloneDX CLI | Signed CycloneDX JSON in registry |
| **PW.1.1** | Threat modeling | [Threat Modeling](../../2-Process/2-1-Design/2-1-1-Threat-modeling.md) | OWASP Threat Dragon, PyTM | Signed threat model document |
| **PW.4.4** | Vet third-party dependencies | [SCA](../../2-Process/2-3-Build/2-3-2-Software-Composition-Analysis/2-3-2-1-Software-Composition-Analysis.md) | Dependency-Track, Trivy | SCA scan report per release |
| **PW.5.1** | Enforce secure coding | [Pre-commit & Linting](../../2-Process/2-2-Develop/2-2-1-Pre-commit/2-2-1-1-Pre-commit.md) | pre-commit, Semgrep | Passing pre-commit hook logs |
| **PW.7.1** | Static analysis & code review | [SAST](../../2-Process/2-3-Build/2-3-1-Static-Analysis/2-3-1-1-Static-Application-Security-Testing.md) | CodeQL, SonarQube, Semgrep | PR status check reports |
| **PW.8.1** | Dynamic & runtime testing | [DAST](../../2-Process/2-4-Test/2-4-2-Dynamic-Application-Security-Testing.md) & [API Security](../../2-Process/2-4-Test/2-4-4-API-Security.md) | OWASP ZAP, Dastardly | DAST execution scan artifacts |
| **RV.1.1** | Vulnerability intake & VDP | [VDP and Bug Bounty](../../2-Process/2-7-Operate/2-7-5-VDP-and-Bug-bounty.md) | `SECURITY.md`, HackerOne | Public vulnerability disclosure policy |
| **RV.2.1** | Remediate within SLAs | [Vulnerability Management](../../2-Process/2-7-Operate/2-7-4-Vulnerability-Management.md) | DefectDojo, Jira SLA rules | MTTR reports by severity |
| **RV.3.1** | Root-cause analysis | [Incident Response](../../2-Process/2-7-Operate/2-7-10-Incident-Response-and-Detection-Engineering.md) | Blameless post-mortem docs | Post-mortem archive & action tickets |

---

## Automated Evidence Generation in the Pipeline

Rather than assembling compliance evidence manually through screenshots before an audit, configure the pipeline to output an **immutable compliance bundle** for each release:

```yaml
# GitHub Actions release step producing SSDF-compliant attestation package
- name: Package SSDF Compliance Evidence
  run: |
    mkdir -p ./compliance-bundle
    cp ./reports/sast-results.sarif ./compliance-bundle/
    cp ./reports/sca-results.cdx.json ./compliance-bundle/
    cp ./reports/dast-results.json ./compliance-bundle/
    cp ./provenance.intoto.jsonl ./compliance-bundle/
    tar -czf release-compliance-${{ github.ref_name }}.tar.gz ./compliance-bundle/
    cosign sign-blob --yes ./release-compliance-${{ github.ref_name }}.tar.gz \
      --bundle ./release-compliance.bundle
```

Store this bundle in an immutable, access-controlled bucket tied to the release tag. When an auditor or customer requests proof of compliance with NIST SP 800-218 or the CISA Common Form, the entire cryptographic bundle is immediately verifiable.

---

## Maturity Progression

| Level | Characteristics | Audit Readiness |
|---|---|---|
| **Starter** | Security tools run ad-hoc; no formal mapping to SSDF; manual spreadsheets for audits | High audit stress; significant manual effort |
| **Intermediate** | Scanners run automatically in CI; policy defines passing gates; basic SBOM produced per release | Semi-automated compliance; evidence gathered per major release |
| **Advanced** | Pipeline natively generates signed evidence bundles; 100% of tasks mapped to SSDF practices; continuous audit readiness | One-click audit reporting; CISA attestation fully supported |

---

## Metrics and KPIs

| Metric | Target | Frequency |
|---|---|---|
| % of SSDF tasks covered by automated pipeline controls | >= 90% | Quarterly |
| % of releases with verifiable cryptographic evidence bundles | 100% | Continuous |
| Number of open audit findings related to SDLC practices | 0 | Annual audit |
| MTTR on identified SSDF practice gaps | < 30 days | Quarterly review |

---

## Tools[^1]

### Open-source

- [CISA Secure Software Development Attestation Form](https://www.cisa.gov/secure-software-development-attestation-form) — Official standard attestation form for US federal software vendors.
- [CycloneDX](https://cyclonedx.org/) — Flagship OWASP software package specification standard supporting SBOM, SaaSBOM, and VEX.
- [Sigstore Cosign](https://github.com/sigstore/cosign) — Signs release artifacts and compliance evidence bundles.

### Commercial

- [Anchore Enterprise](https://anchore.com/) — Continuous software supply chain management and automated NIST SSDF compliance reporting.
- [Legit Security](https://www.legitsecurity.com/) — Automated compliance mapping for NIST SSDF, CRA, and SLSA across enterprise pipelines.

---

### Links

[^1]: Listed in alphabetical order.
