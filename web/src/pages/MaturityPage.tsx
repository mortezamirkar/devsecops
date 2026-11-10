import { useMemo, useState, useEffect } from "react";
import { Link } from "react-router-dom";

export interface MaturityPractice {
  id: string;
  title: string;
  desc: string;
  level: number;
}

export interface MaturityDimension {
  id: string;
  name: string;
  shortName: string;
  description: string;
  practices: MaturityPractice[];
}

const DIMENSIONS: MaturityDimension[] = [
  {
    id: "static",
    name: "Static & Code Hygiene (DSOMM Static Depth)",
    shortName: "Static Depth",
    description: "Inspection of source code, secret detection, and dependency hygiene before execution.",
    practices: [
      { id: "st1", title: "Basic Code Linting & Secrets Detection", desc: "Automated linting and scheduled secrets scanning across primary code repositories.", level: 1 },
      { id: "st2", title: "Automated SAST & SCA in CI Pipeline", desc: "Static analysis and dependency checking running on pull requests, blocking builds on Critical CVEs.", level: 2 },
      { id: "st3", title: "Pre-commit Hooks & Fast Semantic Diff Scans", desc: "Secrets blocked before commit via gitleaks; incremental PR scans return results in < 3 minutes.", level: 3 },
      { id: "st4", title: "Reachability Analysis & Mandatory CODEOWNERS", desc: "SCA prioritizes reachable functions; security-critical paths require designated AppSec review.", level: 4 },
      { id: "st5", title: "Automated Semantic Remediation & Self-Healing", desc: "Automated vulnerability remediation PRs verified against regression test suites.", level: 5 },
    ],
  },
  {
    id: "dynamic",
    name: "Dynamic & Runtime Testing (DSOMM Dynamic Depth)",
    shortName: "Dynamic Depth",
    description: "Testing running applications, APIs, and runtime components for exploitable flaws.",
    practices: [
      { id: "dy1", title: "Ad-hoc Scans & Annual Penetration Tests", desc: "Manual vulnerability scanning or annual third-party pen tests before major releases.", level: 1 },
      { id: "dy2", title: "Automated Baseline DAST in Staging", desc: "Unauthenticated web crawler scanning staging environments during nightly CI/CD jobs.", level: 2 },
      { id: "dy3", title: "Authenticated API DAST & Fuzz Testing", desc: "Automated testing against OpenAPI/Swagger specs; IAST bytecode instrumentation in QA.", level: 3 },
      { id: "dy4", title: "Continuous Threat Exposure Management (CTEM)", desc: "Continuous external attack surface discovery combined with WAAP and in-app RASP protection.", level: 4 },
      { id: "dy5", title: "Automated Breach & Attack Simulation (BAS)", desc: "Continuous automated adversary emulation testing detection engineering and SIEM alert fidelity.", level: 5 },
    ],
  },
  {
    id: "supply_chain",
    name: "Software Supply Chain & Artifact Integrity",
    shortName: "Supply Chain",
    description: "Verifiable artifact provenance, cryptographic signing, and supply chain levels (SLSA).",
    practices: [
      { id: "sc1", title: "Cryptographic Lockfiles Committed", desc: "Package manager lockfiles committed with verified hashes (package-lock.json, go.sum).", level: 1 },
      { id: "sc2", title: "Signed CycloneDX/SPDX SBOM per Build", desc: "Machine-readable SBOM generated and signed with Cosign attached to release images.", level: 2 },
      { id: "sc3", title: "SLSA Build L2 & OpenSSF Scorecard >= 7.5 Gate", desc: "Hosted CI signed provenance; automated CI gate failing builds on low repository security score.", level: 3 },
      { id: "sc4", title: "SLSA Build L3 & Dependency Cooldown Policies", desc: "Hermetic, isolated builders; 7-day quarantine for newly published open-source dependencies.", level: 4 },
      { id: "sc5", title: "Enforced Admission Controller Verification", desc: "Kubernetes admission controllers (Kyverno) rejecting any image lacking verified SLSA provenance.", level: 5 },
    ],
  },
  {
    id: "infrastructure",
    name: "Infrastructure & CI/CD Pipeline Hardening",
    shortName: "Infrastructure",
    description: "Hardening build orchestrators, runners, container images, and cloud configurations.",
    practices: [
      { id: "in1", title: "Basic Cloud Hosting & Multi-stage Containers", desc: "Dockerfiles utilize multi-stage builds and avoid running default root users where possible.", level: 1 },
      { id: "in2", title: "IaC Misconfiguration Scanning in CI", desc: "Terraform, OpenTofu, and Helm charts automatically scanned by Checkov or Trivy before apply.", level: 2 },
      { id: "in3", title: "Ephemeral OIDC Workload Identity & SHA Pinning", desc: "Eliminated long-lived cloud keys in favor of OIDC; 100% of third-party CI actions pinned to commit SHA.", level: 3 },
      { id: "in4", title: "Ephemeral Runners & Egress Network Filtering", desc: "Single-use disposable CI runners with StepSecurity Harden-Runner blocking unauthorized outbound egress.", level: 4 },
      { id: "in5", title: "Zero-Trust Kubernetes Runtime Policies", desc: "Runtime policy enforcement with Cilium/Kyverno; automated configuration drift remediation.", level: 5 },
    ],
  },
  {
    id: "governance",
    name: "Governance, NIST SSDF & Security Culture",
    shortName: "Culture & Governance",
    description: "Organizational alignment, Security Champions, remediation SLAs, and compliance frameworks.",
    practices: [
      { id: "gv1", title: "Public Security Policy & Ad-hoc Training", desc: "A public SECURITY.md file outlines vulnerability disclosure; basic developer awareness sessions.", level: 1 },
      { id: "gv2", title: "Security Champions Network Established", desc: "Embedded engineers across feature squads dedicate 10% of their time to security reviews.", level: 2 },
      { id: "gv3", title: "Enforced Vulnerability SLAs & MTTR Tracking", desc: "Explicit remediation timeframes (Critical < 48h, High < 14d) tracked in centralized dashboards.", level: 3 },
      { id: "gv4", title: "NIST SSDF (SP 800-218) Automated Evidence Bundles", desc: "Pipeline automatically generates signed audit evidence bundles mapped to SSDF practice tasks.", level: 4 },
      { id: "gv5", title: "Continuous Executive Reporting & Blameless Feedback", desc: "Maturity metrics feed board OKRs; blameless post-mortems drive automated preventative controls.", level: 5 },
    ],
  },
];

const STORAGE_KEY = "devsecops_maturity_assessment_v1";

export function MaturityPage() {
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    // Default baseline: level 1 practices active
    return { st1: true, dy1: true, sc1: true, in1: true, gv1: true };
  });

  const [activeHoverAxis, setActiveHoverAxis] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {
      // Ignore
    }
  }, [checkedIds]);

  const togglePractice = (id: string) => {
    setCheckedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const setPreset = (targetLevel: number) => {
    const updated: Record<string, boolean> = {};
    for (const dim of DIMENSIONS) {
      for (const p of dim.practices) {
        if (p.level <= targetLevel) {
          updated[p.id] = true;
        }
      }
    }
    setCheckedIds(updated);
    showToast(`Preset Level ${targetLevel} applied`);
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((cur) => (cur === msg ? null : cur));
    }, 2800);
  };

  const scores = useMemo(() => {
    const dimScores: Record<string, number> = {};
    for (const dim of DIMENSIONS) {
      const activeCount = dim.practices.filter((p) => checkedIds[p.id]).length;
      dimScores[dim.id] = activeCount; // 0 to 5
    }
    const values = Object.values(dimScores);
    const overall = values.reduce((a, b) => a + b, 0) / values.length;
    return { dimScores, overall };
  }, [checkedIds]);

  // Radar geometry
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.36;
  const totalAxes = DIMENSIONS.length;

  const getCoordinates = (axisIndex: number, value: number, maxVal = 5) => {
    const angle = (Math.PI * 2 * axisIndex) / totalAxes - Math.PI / 2;
    const r = (value / maxVal) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const rings = [1, 2, 3, 4, 5];
  const ringPolygons = rings.map((ringLevel) => {
    const points = DIMENSIONS.map((_, i) => {
      const { x, y } = getCoordinates(i, ringLevel);
      return `${x},${y}`;
    }).join(" ");
    return { level: ringLevel, points };
  });

  const userPolygonPoints = DIMENSIONS.map((dim, i) => {
    const val = scores.dimScores[dim.id] || 0;
    const { x, y } = getCoordinates(i, Math.max(0.2, val));
    return `${x},${y}`;
  }).join(" ");

  const getMaturityTier = (val: number) => {
    if (val >= 4.5) return { label: "Level 5: Resilient", desc: "Adaptive, self-healing automated security controls.", color: "#0f766e" };
    if (val >= 3.5) return { label: "Level 4: Advanced", desc: "SLSA L3 provenance, policy as code, and continuous audit trails.", color: "#0d9488" };
    if (val >= 2.5) return { label: "Level 3: High", desc: "Shift-left PR blocking gates, OIDC federation, and pre-commit defense.", color: "#14b8a6" };
    if (val >= 1.5) return { label: "Level 2: Adoption", desc: "Consistent CI automated scanning and established remediation SLAs.", color: "#d97706" };
    return { label: "Level 1: Basic", desc: "Ad-hoc, reactive security testing; baseline adoption required.", color: "#dc2626" };
  };

  const currentTier = getMaturityTier(scores.overall);

  const exportMarkdown = () => {
    let md = `# DevSecOps Maturity Assessment Report\n\n`;
    md += `**Date:** ${new Date().toISOString().split("T")[0]}\n`;
    md += `**Overall Maturity Score:** ${scores.overall.toFixed(1)} / 5.0 (${currentTier.label})\n`;
    md += `*${currentTier.desc}*\n\n`;
    md += `## Dimension Breakdown\n\n`;
    md += `| Dimension | Score / 5.0 | Implemented Practices |\n`;
    md += `|---|---|---|\n`;

    for (const dim of DIMENSIONS) {
      const score = scores.dimScores[dim.id] || 0;
      const active = dim.practices.filter((p) => checkedIds[p.id]).map((p) => p.title).join(", ") || "None";
      md += `| **${dim.shortName}** | ${score.toFixed(1)} / 5.0 | ${active} |\n`;
    }

    md += `\n## Recommended Next Milestones\n\n`;
    for (const dim of DIMENSIONS) {
      const nextPractice = dim.practices.find((p) => !checkedIds[p.id]);
      if (nextPractice) {
        md += `- **${dim.shortName} (Target Level ${nextPractice.level}):** Implement *${nextPractice.title}* — ${nextPractice.desc}\n`;
      }
    }

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `devsecops-maturity-assessment-${new Date().toISOString().split("T")[0]}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Report exported as Markdown (.md)");
  };

  return (
    <div className="maturity-container">
      {toastMsg && (
        <aside className="toast" role="status" aria-live="polite">
          {toastMsg}
        </aside>
      )}

      <header className="maturity-header">
        <h1 className="section-title">DevSecOps Maturity Radar & Assessment</h1>
        <p className="muted">
          Benchmark your organization’s pipeline and governance against <strong>OWASP DSOMM</strong> and <strong>NIST SSDF (SP 800-218)</strong>.
          Check off the practices your engineering teams actively enforce in code and CI/CD.
        </p>
      </header>

      <section className="maturity-overview-card" aria-label="Maturity Summary">
        <div className="maturity-radar-col">
          <div className="radar-wrapper" role="region" aria-label="DevSecOps Maturity Spider Chart">
            <svg viewBox={`0 0 ${size} ${size}`} className="radar-svg" role="img" aria-label="Maturity Radar Chart">
              {/* Background Web Rings */}
              {ringPolygons.map((ring) => (
                <polygon
                  key={ring.level}
                  points={ring.points}
                  className="radar-ring"
                  fill="none"
                  strokeWidth="1"
                  strokeDasharray={ring.level === 5 ? "none" : "2,3"}
                />
              ))}

              {/* Spoke Lines */}
              {DIMENSIONS.map((_, i) => {
                const { x, y } = getCoordinates(i, 5);
                return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--line)" strokeWidth="1" />;
              })}

              {/* User Score Filled Polygon */}
              <polygon points={userPolygonPoints} className="radar-polygon" />

              {/* User Score Vertices with focus and hover interaction */}
              {DIMENSIONS.map((dim, i) => {
                const val = scores.dimScores[dim.id] || 0;
                const { x, y } = getCoordinates(i, Math.max(0.2, val));
                const isHovered = activeHoverAxis === i;
                return (
                  <g key={dim.id}>
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? "7" : "5"}
                      className={`radar-dot ${isHovered ? "highlight" : ""}`}
                      tabIndex={0}
                      role="graphics-symbol"
                      aria-label={`${dim.shortName}: ${val} out of 5`}
                      onMouseEnter={() => setActiveHoverAxis(i)}
                      onMouseLeave={() => setActiveHoverAxis(null)}
                      onFocus={() => setActiveHoverAxis(i)}
                      onBlur={() => setActiveHoverAxis(null)}
                    />
                  </g>
                );
              })}

              {/* Dimension Labels */}
              {DIMENSIONS.map((dim, i) => {
                const { x, y } = getCoordinates(i, 5.75);
                const score = scores.dimScores[dim.id] || 0;
                const isHovered = activeHoverAxis === i;
                return (
                  <text
                    key={dim.id}
                    x={x}
                    y={y}
                    className={`radar-label ${isHovered ? "highlight" : ""}`}
                    textAnchor="middle"
                    dominantBaseline="central"
                  >
                    {dim.shortName} ({score}/5)
                  </text>
                );
              })}
            </svg>
          </div>

          <div className="radar-a11y-toggle">
            <button
              type="button"
              className="btn btn-ghost a11y-btn"
              onClick={() => setShowTable((prev) => !prev)}
              aria-expanded={showTable}
            >
              {showTable ? "Hide Data Table" : "Show Accessible Data Table"}
            </button>
          </div>
        </div>

        <div className="maturity-score-col">
          <div className="score-badge">
            <span className="score-num">{scores.overall.toFixed(1)}</span>
            <span className="score-max">/ 5.0</span>
          </div>
          <h2 className="score-tier-title">{currentTier.label}</h2>
          <p className="score-tier-desc">{currentTier.desc}</p>

          <div className="preset-bar" role="group" aria-label="Maturity Presets">
            <span className="preset-label">Presets:</span>
            <button type="button" className="preset-btn" onClick={() => setPreset(1)}>Level 1</button>
            <button type="button" className="preset-btn" onClick={() => setPreset(2)}>Level 2</button>
            <button type="button" className="preset-btn" onClick={() => setPreset(3)}>Level 3</button>
            <button type="button" className="preset-btn" onClick={() => setPreset(4)}>Level 4</button>
            <button type="button" className="preset-btn" onClick={() => setPreset(5)}>Level 5</button>
          </div>

          <div className="action-row">
            <button type="button" className="btn btn-primary" onClick={exportMarkdown}>
              Export Report (.md)
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setCheckedIds({});
                showToast("Assessment reset");
              }}
            >
              Reset
            </button>
          </div>

          <nav className="governance-crosslink" aria-label="Reference Frameworks">
            <span>Frameworks:</span>
            <Link to="/article/3-3-5-OWASP-DSOMM" className="text-link">OWASP DSOMM</Link>
            <span>&middot;</span>
            <Link to="/article/3-1-4-NIST-SSDF-Alignment" className="text-link">NIST SSDF Matrix</Link>
            <span>&middot;</span>
            <Link to="/article/2-3-6-5-SLSA-Framework" className="text-link">SLSA v1.0</Link>
          </nav>
        </div>
      </section>

      {/* Accessible Data Table for Screen Readers & Comparison */}
      {showTable && (
        <section className="a11y-table-card flash" aria-label="Tabular Maturity Breakdown">
          <h2 className="sub-title" style={{ fontSize: "1.2rem", marginTop: 0 }}>Maturity Breakdown Table</h2>
          <table className="sr-table">
            <thead>
              <tr>
                <th scope="col">Dimension</th>
                <th scope="col">Score</th>
                <th scope="col">Target Level</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {DIMENSIONS.map((dim) => {
                const val = scores.dimScores[dim.id] || 0;
                return (
                  <tr key={dim.id}>
                    <th scope="row">{dim.name}</th>
                    <td>{val} / 5</td>
                    <td>Level {Math.min(5, val + 1)}</td>
                    <td>{val >= 3 ? "Compliant" : "Needs Adoption"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      <section className="maturity-checklist-section" aria-label="Checklist Evaluation">
        <h2 className="sub-title">Detailed Dimension Evaluation</h2>
        <div className="dimension-grid">
          {DIMENSIONS.map((dim) => {
            const dimScore = scores.dimScores[dim.id] || 0;
            return (
              <div key={dim.id} className="dimension-card">
                <header className="dimension-header">
                  <div>
                    <h3 className="dim-title">{dim.name}</h3>
                    <p className="dim-desc">{dim.description}</p>
                  </div>
                  <div className="dim-score-pill">
                    Score: <strong>{dimScore}</strong> / 5
                  </div>
                </header>

                <div className="practice-list" role="group" aria-label={`${dim.shortName} practices`}>
                  {dim.practices.map((practice) => {
                    const isChecked = !!checkedIds[practice.id];
                    return (
                      <label key={practice.id} className={`practice-item ${isChecked ? "active" : ""}`}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => togglePractice(practice.id)}
                          className="practice-checkbox"
                        />
                        <div className="practice-content">
                          <div className="practice-title-row">
                            <span className="practice-level-badge">L{practice.level}</span>
                            <span className="practice-title">{practice.title}</span>
                          </div>
                          <span className="practice-desc">{practice.desc}</span>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
