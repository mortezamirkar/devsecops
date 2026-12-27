# Zero Trust CI/CD Pipeline Architecture

Traditional continuous integration and delivery (CI/CD) environments are often built on an implicit trust model: build runners are granted broad network access, persistent execution environments accumulate state across builds, and static, high-privilege cloud credentials reside indefinitely inside repository secrets.

Applying the principles of **NIST SP 800-207 (Zero Trust Architecture)** to CI/CD transforms the pipeline from a high-value attacker target into an ephemeral, cryptographically verifiable, and least-privileged delivery engine. Under Zero Trust CI/CD, **every build step, runner identity, and network request must be explicitly authenticated, authorized, and verified**.

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        Zero Trust CI/CD Architecture Framework                         │
├───────────────────┬───────────────────┬──────────────────────┬─────────────────────────┤
│ 1. Zero Static    │ 2. Ephemeral      │ 3. Microsegmented    │ 4. Cryptographic        │
│    Credentials    │    Runners        │    Network Egress    │    Attestation          │
├───────────────────┼───────────────────┼──────────────────────┼─────────────────────────┤
│ - OIDC Workload   │ - Single-job pods │ - Block IMDS metadata│ - Sigstore Keyless      │
│   Identity        │ - Destroy on exit │   (169.254.169.254)  │ - In-toto Provenance    │
│ - Vault JWT Auth  │ - Firecracker VMs │ - Strict Domain Allow│ - Admission Controller  │
│ - No Long-lived K │ - Rootless daemon │ - Egress proxy logs  │   verification (Kyverno)│
└───────────────────┴───────────────────┴──────────────────────┴─────────────────────────┘
```

---

## 1. The Four Pillars of Zero Trust CI/CD

### Pillar 1: Workload Identity Federation (Eliminating Static Secrets)

Static cloud access keys (`AWS_ACCESS_KEY_ID`, `GCP_SA_KEY`, service principal secrets) stored in repository settings are among the most frequently exfiltrated secrets in supply chain attacks.

Zero Trust eliminates static secrets in favor of **OpenID Connect (OIDC) Workload Identity Federation**:
1. When a workflow executes, the CI provider (GitHub Actions, GitLab CI) generates a cryptographically signed, short-lived OIDC JSON Web Token (JWT).
2. The JWT contains claims identifying the repository, branch, actor, and commit SHA.
3. The build runner presents this JWT to the cloud provider (AWS STS, GCP STS, Azure AD, or HashiCorp Vault).
4. The cloud provider validates the signature against the CI provider’s public OIDC discovery endpoint and issues temporary, scoped cloud credentials valid for a limited window (e.g., 15–60 minutes).

#### AWS IAM OIDC Trust Policy Example

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:my-organization/my-secure-repo:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

*Notice how access is restricted strictly to the `main` branch of a single specific repository.*

---

### Pillar 2: Ephemeral & Isolated Compute Environments

Persistent build servers (e.g., standard Jenkins static agents or long-running VMs) suffer from critical vulnerabilities:
- **State Leakage**: Prior build artifacts, temporary credentials, or cached dependencies remain accessible to subsequent builds.
- **Cross-Job Tampering**: A compromised pull request build can plant backdoors, modify local build tools, or install persistent rootkits.

**Zero Trust Requirements**:
- **Single-Job Lifecycle**: Runners must be provisioned on-demand for exactly one job and destroyed immediately upon completion (e.g., using Kubernetes-based **Actions Runner Controller (ARC)** or AWS Fargate).
- **Rootless Containers & User Namespaces**: Build jobs should never run as root. Utilize rootless container tools like `kaniko`, `buildah`, or Podman.
- **MicroVM Isolation**: For untrusted pull requests, execute workloads inside hardware-isolated microVMs (such as AWS Firecracker or Kata Containers).

---

### Pillar 3: Microsegmented Network Egress & Metadata Protection

Malicious third-party dependencies (npm, PyPI, Go) often execute reverse shells during installation to steal environment variables and credentials.

**Zero Trust Network Controls**:
1. **Block Cloud Metadata Endpoints**:
   - Attackers on cloud runners query `http://169.254.169.254` (Instance Metadata Service) to extract host instance profile credentials.
   - Enforce **IMDSv2** with hop limit `1` (which prevents containerized processes from reaching the host metadata endpoint) or block `169.254.169.254/32` via firewall/NetworkPolicy.
2. **Strict Egress Filtering**:
   - By default, block all outbound runner network traffic except for an explicit allowlist of authorized domain names (e.g., GitHub, internal package proxy, internal artifact registry).

#### Kubernetes NetworkPolicy Hardening for Runner Pods

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: hardened-runner-egress
  namespace: ci-runners
spec:
  podSelector:
    matchLabels:
      app: ephemeral-runner
  policyTypes:
    - Egress
  egress:
    # 1. Allow internal DNS resolution
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
    # 2. Block cloud metadata service explicitly (169.254.169.254)
    # Egress rules implicitly deny all other IP ranges unless matched
    # 3. Allow outbound HTTPS only to authorized external proxies/gateways
    - to:
        - ipBlock:
            cidr: 0.0.0.0/0
            except:
              - 169.254.169.254/32
              - 10.0.0.0/8      # Prevent lateral movement to internal cluster services
              - 192.168.0.0/16
      ports:
        - protocol: TCP
          port: 443
```

---

### Pillar 4: Cryptographic Attestation and Continuous Verification

A Zero Trust delivery pipeline never assumes an artifact is clean simply because it originated from an internal repository.

- **Non-Falsifiable Provenance**: Generate SLSA L3 build provenance inside an isolated builder environment using Sigstore Fulcio and Rekor.
- **Continuous Policy Gate Evaluation**: Before deployment into production, Kubernetes Admission Controllers (Kyverno, OPA Gatekeeper, or Sigstore Policy Controller) cryptographically verify:
  1. The image signature matches trusted corporate identity keys.
  2. The build provenance confirms the image was built exclusively from the `main` branch of the approved source repository.
  3. The attached vulnerability scan attestation confirms zero unresolved Critical CVEs.

---

## 2. Hardened Zero Trust Workflow in GitHub Actions

```yaml
# .github/workflows/zero-trust-pipeline.yml
name: Zero Trust Build & Publish

on:
  push:
    branches: [main]

# Principle of Least Privilege: deny all permissions by default
permissions: {}

jobs:
  build:
    runs-on: arc-ephemeral-runner-set # Self-hosted ephemeral runner
    permissions:
      contents: read     # Read source code only
      id-token: write    # Generate OIDC token for AWS role assumption

    steps:
      - name: Checkout Source Code
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
        with:
          persist-credentials: false

      # Authenticate to AWS via OIDC without ANY static secrets
      - name: Configure AWS Credentials via OIDC
        uses: aws-actions/configure-aws-credentials@ececac1a45f3b08a01d2dd070d49d11512f0852e # v4.1.0
        with:
          role-to-assume: arn:aws:iam::123456789012:role/GitHubActionsDeployRole
          role-session-name: zero-trust-build-session
          aws-region: us-east-1

      - name: Verify Temporary Credential Expiration
        run: |
          aws sts get-caller-identity
          echo "Connected securely using ephemeral OIDC credentials."
```

---

## 3. Zero Trust CI/CD Verification Checklist

- [ ] **Static Secret Elimination**: Are cloud provider access keys removed from repository secrets in favor of OIDC Workload Identity?
- [ ] **Workflow Permissions**: Does every workflow explicitly declare `permissions: {}` or minimal scoped permissions?
- [ ] **Ephemeral Compute**: Are build runners ephemeral, single-job instances destroyed after execution?
- [ ] **IMDS Protection**: Is access to the cloud metadata service (`169.254.169.254`) blocked for all runner containers?
- [ ] **Egress Monitoring**: Are all outbound network connections from runners logged and restricted to authorized package mirrors?
- [ ] **Admission Verification**: Does the production cluster enforce cryptographic signature and provenance validation prior to running containers?

---

## 4. Related Topics

- [CICD Pipeline Security](2-3-6-Supply-Chain-Security/2-3-6-3-CICD-Pipeline-Security.md) - Pipeline hardening and threat modeling.
- [OWASP Top 10 CI/CD Security Risks](2-3-6-Supply-Chain-Security/2-3-6-4-OWASP-Top-10-CICD-Security-Risks.md) - Analysis of pipeline supply chain threats.
- [SLSA Framework](2-3-6-Supply-Chain-Security/2-3-6-5-SLSA-Framework.md) - Software Supply Chain Levels for Build Integrity.
- [CIS Software Supply Chain Security Benchmark](2-3-6-Supply-Chain-Security/2-3-6-7-CIS-Software-Supply-Chain-Security-Benchmark.md) - Industry security benchmark for build infrastructure.
