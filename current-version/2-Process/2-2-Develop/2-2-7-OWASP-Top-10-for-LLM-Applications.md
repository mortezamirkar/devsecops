# OWASP Top 10 for LLM Applications and Generative AI Security

As generative AI models and autonomous agents are integrated into software engineering workflows, APIs, and production applications, they introduce entirely new vulnerability surfaces that traditional application security testing cannot detect. The **OWASP Top 10 for Large Language Model (LLM) Applications (2025/2026 Edition)** provides developers, security architects, and DevSecOps practitioners with an authoritative framework to identify, mitigate, and continuously test against GenAI-specific risks.

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│               OWASP Top 10 for LLM Applications & DevSecOps Controls                   │
├──────────────────────────────────────┬─────────────────────────────────────────────────┤
│ OWASP LLM Category                   │ Automated CI/CD & Pipeline Controls             │
├──────────────────────────────────────┼─────────────────────────────────────────────────┤
│ LLM01: Prompt Injection              │ Input sanitization, Promptfoo red-teaming in CI │
│ LLM02: Sensitive Info Disclosure     │ Pre-prompt regex/TruffleHog secret scanners     │
│ LLM03: Supply Chain Vulnerabilities  │ Mandatory safetensors, Sigstore model signing   │
│ LLM04: Data and Model Poisoning      │ Dataset cryptographic hashes & drift checks     │
│ LLM05: Improper Output Handling      │ Output encoding, parameterized SQL/shell calls  │
│ LLM06: Excessive Agency              │ Least agency, scoped tools, human-in-the-loop   │
│ LLM07: System Prompt Leakage         │ Delimiter defense, extraction adversarial tests │
│ LLM08: Vector & Embedding Weaknesses │ RAG tenant isolation, embedding auth checks     │
│ LLM09: Misinformation / Package Slop│ Package hallucination checks, registry locks    │
│ LLM10: Unbounded Consumption         │ Token caps, rate limits, timeout budgets        │
└──────────────────────────────────────┴─────────────────────────────────────────────────┘
```

---

## 1. Deep-Dive into the Top 10 Risks and Technical Mitigations

### LLM01: Prompt Injection (Direct & Indirect)

- **The Threat**: Attackers manipulate LLM inputs to override system prompts. In **Direct Injection** (jailbreaking), users trick the model into ignoring restrictions. In **Indirect Injection**, external data consumed by the model (e.g., a pull request comment, web page, scraped customer email, or git diff) contains hidden adversarial instructions.
- **DevSecOps Controls**:
  - Treat all retrieved content (RAG docs, web fetches, PR diffs) as **untrusted data**.
  - Wrap external content in structural XML/Markdown delimiters:
    ```xml
    <user_context>
    ${UNTRUSTED_EXTERNAL_INPUT}
    </user_context>
    ```
  - Implement automated LLM red-teaming in CI (e.g., using `promptfoo` or `giskard`) to verify resistance against known jailbreak patterns before deployment.

### LLM02: Sensitive Information Disclosure

- **The Threat**: LLMs inadvertently leak proprietary source code, confidential business data, API keys, or personally identifiable information (PII) embedded in system prompts, training data, or RAG contexts.
- **DevSecOps Controls**:
  - Run automated pre-prompt sanitizers (e.g., TruffleHog, Presidio) to detect and redact secrets/PII before payloads are transmitted to LLM endpoints.
  - Implement strict egress filtering on LLM output streams to block outbound credit card numbers, JWT tokens, or private keys.

### LLM03: Supply Chain Vulnerabilities

- **The Threat**: Machine learning pipelines download pre-trained model weights, fine-tuning datasets, and third-party plugins from public registries (such as Hugging Face). Pickled Python models (`.pkl`, `.bin`) can execute arbitrary code upon deserialization (CVE-2024-34359).
- **DevSecOps Controls**:
  - **Ban pickled model formats** in enterprise pipelines. Enforce modern, deserialization-safe formats such as **Safetensors** (`.safetensors`).
  - Scan model weights using tools like `modelscan` in CI/CD to detect embedded payloads.
  - Cryptographically sign model checkpoints using Sigstore/Cosign and verify signatures before loading weights in production.

### LLM04: Data and Model Poisoning

- **The Threat**: Malicious actors poison fine-tuning training datasets or feedback loops (RLHF) to inject subtle backdoors, biases, or vulnerabilities that trigger under specific attacker-controlled phrases.
- **DevSecOps Controls**:
  - Maintain cryptographic hashes and provenance records for all raw training and fine-tuning datasets.
  - Run automated model regression evaluations against golden benchmark datasets prior to model promotion.

### LLM05: Improper Output Handling

- **The Threat**: Applications accept model outputs without validation and pass them directly to backend interpreters (`eval()`, `exec()`, `child_process.exec()`, or raw SQL queries), enabling Remote Code Execution (RCE) or Cross-Site Scripting (XSS).
- **DevSecOps Controls**:
  - Never execute raw code or SQL generated by an LLM without strict parameterized interfaces or sandboxed runtime execution (WebAssembly, gVisor, or Firecracker).
  - Apply contextual output encoding on model responses before rendering them in web interfaces.

### LLM06: Excessive Agency

- **The Threat**: Autonomous coding agents or workflow bots are granted broad tool execution privileges (e.g., executing shell scripts, dropping database tables, deleting cloud resources, pushing to production branches).
- **DevSecOps Controls**:
  - Enforce **least agency**: grant agents access only to read-only tools by default.
  - Require **human-in-the-loop (HITL)** approval for any destructive action (e.g., `git push --force`, `terraform apply`, `aws s3 rm`).
  - Isolate agent execution environments in ephemeral, unprivileged containers.

### LLM07: System Prompt Leakage

- **The Threat**: Attackers prompt the model to reveal its confidential system instructions, internal architecture details, or sensitive security guidelines.
- **DevSecOps Controls**:
  - Never place confidential API keys or credentials in system prompts. Use environment variables and secrets managers.
  - Test system prompt robustness against adversarial extraction prompts using CI red-teaming suites.

### LLM08: Vector and Embedding Weaknesses

- **The Threat**: In Retrieval-Augmented Generation (RAG) architectures, vector databases store embeddings without adequate tenant isolation or access controls, allowing unauthorized users to retrieve embeddings belonging to other organizations.
- **DevSecOps Controls**:
  - Enforce metadata-based row-level security and strict tenant filtering on all vector database queries (Pinecone, Qdrant, Milvus, pgvector).
  - Encrypt vector database storage at rest and in transit.

### LLM09: Misinformation & Package Slopsquatting

- **The Threat**: LLMs hallucinate non-existent package names, URLs, or function calls. Threat actors monitor hallucinated package names, register malicious packages on npm or PyPI with those names (package slopsquatting), and compromise developers who install them blindly.
- **DevSecOps Controls**:
  - Run package verification tools in CI to confirm that newly introduced dependencies actually exist on official registries and possess an established maintenance track record.
  - Enforce internal package proxying and lockfile integrity.

### LLM10: Unbounded Consumption

- **The Threat**: Attackers submit computationally expensive prompts or trigger infinite recursive agent loops, causing Denial of Wallet (astronomical API billing) or resource exhaustion.
- **DevSecOps Controls**:
  - Configure strict max token limits (`max_tokens`) per request.
  - Enforce rate limiting, concurrency throttles, and monetary budget caps with automated alert thresholds.

---

## 2. CI/CD Automated Red-Teaming with Promptfoo

Integrate continuous GenAI security evaluations directly into your build pipeline using `promptfoo`:

```yaml
# .github/workflows/llm-redteam-eval.yml
name: LLM Security & Red-Teaming Gate

on:
  pull_request:
    paths:
      - 'prompts/**'
      - 'rag/**'
      - 'src/ai/**'

permissions:
  contents: read

jobs:
  redteam-eval:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2

      - name: Setup Node.js
        uses: actions/setup-node@39370e3970a6d050c480ffad4ff0ed4d3fdee5af # v4.1.0
        with:
          node-version: '20'

      - name: Run Promptfoo Security Red-Team
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
        run: |
          npx promptfoo redteam run --config prompts/promptfooconfig.yaml

      - name: Assert Zero Security Vulnerabilities
        run: |
          npx promptfoo eval --assert
```

Sample `promptfooconfig.yaml` configuration:

```yaml
# prompts/promptfooconfig.yaml
prompts:
  - file://prompts/system_prompt.txt

providers:
  - id: openai:gpt-4o
    config:
      temperature: 0.2

redteam:
  plugins:
    - prompt-injection
    - rbac-enforcement
    - pii-leakage
    - harmful-code-execution
    - bfla # Broken Function Level Authorization
  strategies:
    - jailbreak
    - leetspeak
    - multilingual
```

---

## 3. LLM Security Verification Checklist

- [ ] **Model Format**: Are all deep learning models stored in `.safetensors` format rather than pickled `.bin` or `.pkl` files?
- [ ] **Delimiter Isolation**: Are all user-supplied inputs and RAG documents encapsulated in explicit structural delimiters?
- [ ] **Automated Red-Teaming**: Is prompt injection and jailbreak testing automated in the CI pipeline?
- [ ] **PII & Secret Sanitization**: Are outgoing requests to third-party LLMs scrubbed of customer PII and API credentials?
- [ ] **Least Agency**: Are AI agents and MCP servers restricted to read-only capabilities without human approval for destructive operations?
- [ ] **Resource Caps**: Are max token budgets, rate limits, and billing circuit breakers configured at the API gateway level?

---

## 4. Related Topics

- [IDE and AI-Assisted Development](2-2-2-IDE-and-AI-assisted-development.md) - Secure developer practices when using AI coding assistants.
- [AI Agent and MCP Security](2-2-5-AI-Agent-and-MCP-Security.md) - Model Context Protocol hardening and sandboxing.
- [AI DevSecOps Lifecycle](2-2-6-AI-DevSecOps-Lifecycle.md) - End-to-end integration of AI security gates across the pipeline.
- [AI Governance and Risk](../../3-Governance/3-4-AI-Governance-and-Risk.md) - Enterprise AI compliance and regulatory oversight.
