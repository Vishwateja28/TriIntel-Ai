import { useState, useEffect } from "react";
import {
  Brain,
  Rocket,
  Search,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  XCircle,
  BookOpen,
  BarChart3,
  Zap,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

export default function App() {
  const [activeTab, setActiveTab] = useState("Home");
  const [dashboard, setDashboard] = useState(null);
  const [roles, setRoles] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [selectedRoleModal, setSelectedRoleModal] = useState(null);

  // Explore filters
  const [searchQuery, setSearchQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState("All Domains");
  const [riskFilter, setRiskFilter] = useState("All AI Risk");
  const [trendFilter, setTrendFilter] = useState("All Trends");

  // Get Roadmap state
  const [yoe, setYoe] = useState(0);
  const [edu, setEdu] = useState("Bachelor's");
  const [interestDomain, setInterestDomain] = useState("AI & ML");
  const [targetRole, setTargetRole] = useState("AI Engineer");
  const [skillInput, setSkillInput] = useState("");
  const [skillLevel, setSkillLevel] = useState("Beginner");
  const [userSkills, setUserSkills] = useState([
    { skill: "Python", level: "Intermediate" },
    { skill: "Data Modeling", level: "Beginner" },
  ]);
  const [recResult, setRecResult] = useState(null);
  const [loadingRec, setLoadingRec] = useState(false);

  // Role Fit Analyser state
  const [fitRole, setFitRole] = useState("Data Analyst");
  const [fitYoe, setFitYoe] = useState(0);
  const [fitEdu, setFitEdu] = useState("Bachelor's");
  const [fitSkillInput, setFitSkillInput] = useState("");
  const [fitSkillLevel, setFitSkillLevel] = useState("Beginner");
  const [fitSkills, setFitSkills] = useState([
    { skill: "Tableau", level: "Beginner" },
  ]);
  const [fitResult, setFitResult] = useState(null);
  const [loadingFit, setLoadingFit] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/dashboard`)
      .then((r) => r.json())
      .then(setDashboard)
      .catch(console.error);

    fetch(`${API_BASE}/roles`)
      .then((r) => r.json())
      .then((d) => setRoles(d.roles || []))
      .catch(console.error);

    fetch(`${API_BASE}/skills`)
      .then((r) => r.json())
      .then((d) => setAllSkills(d.skills || []))
      .catch(console.error);
  }, []);

  const addSkill = (list, setList, skillName, level, clearInput) => {
    const trimmed = skillName.trim();
    if (!trimmed) return;
    const matched =
      allSkills.find((s) => s.toLowerCase() === trimmed.toLowerCase()) ||
      trimmed;
    if (!list.some((item) => item.skill.toLowerCase() === matched.toLowerCase())) {
      setList([...list, { skill: matched, level }]);
    }
    clearInput("");
  };

  const handleGenerateRoadmap = async () => {
    setLoadingRec(true);
    try {
      const res = await fetch(`${API_BASE}/recommend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          years_of_experience: Number(yoe),
          education_level: edu,
          interest_domain: interestDomain,
          target_role: targetRole,
          user_skills: userSkills,
        }),
      });
      const data = await res.json();
      setRecResult(data);
    } catch (err) {
      console.error(err);
    }
    setLoadingRec(false);
  };

  const handleAnalyzeFit = async () => {
    setLoadingFit(true);
    try {
      const res = await fetch(`${API_BASE}/analyze-role`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          years_of_experience: Number(fitYoe),
          education_level: fitEdu,
          target_role: fitRole,
          user_skills: fitSkills,
        }),
      });
      const data = await res.json();
      setFitResult(data);
    } catch (err) {
      console.error(err);
    }
    setLoadingFit(false);
  };

  const openRoleDetail = async (roleName) => {
    try {
      const res = await fetch(`${API_BASE}/roles/${encodeURIComponent(roleName)}`);
      const data = await res.json();
      setSelectedRoleModal(data);
    } catch (err) {
      console.error(err);
    }
  };

  const riskBadgeClass = (risk) => {
    if (risk === "Very Low" || risk === "Low") return "tag tag-green";
    if (risk === "Moderate") return "tag tag-amber";
    return "tag tag-red";
  };

  const domains = ["All Domains", ...new Set(roles.map((r) => r.domain))];
  const filteredRoles = roles.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchDomain = domainFilter === "All Domains" || r.domain === domainFilter;
    const matchRisk = riskFilter === "All AI Risk" || r.ai_replacement_risk === riskFilter;
    const matchTrend = trendFilter === "All Trends" || r.market_trend === trendFilter;
    return matchSearch && matchDomain && matchRisk && matchTrend;
  });

  const maxSkillCount = dashboard?.top_skills?.[0]?.count || 25000;

  return (
    <div>
      {/* Top Navbar */}
      <nav className="navbar">
        <div className="brand" onClick={() => setActiveTab("Home")}>
          <div className="brand-icon">
            <Brain size={18} />
          </div>
          <span>TriIntel</span>
        </div>

        <div className="nav-links">
          {["Home", "Explore", "Get Roadmap", "Role Fit", "Market"].map((tab) => (
            <button
              key={tab}
              className={`nav-btn ${activeTab === tab ? "active" : ""}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>
      </nav>

      <main className="container">
        {/* TAB 1: HOME */}
        {activeTab === "Home" && (
          <>
            <section className="hero-card">
              <div className="badge-pill">
                <Zap size={14} /> POWERED BY 3 ML MODELS · 50K RECORDS
              </div>
              <h1 className="hero-title">
                Navigate Your Career
                <br />
                with <span className="gradient-text">AI Intelligence</span>
              </h1>
              <p className="hero-subtitle">
                Discover in-demand roles, identify your skill gaps, and get a
                step-by-step learning roadmap — driven by real 2025–2026 job market data.
              </p>
              <div className="hero-actions">
                <button
                  className="btn btn-blue"
                  onClick={() => setActiveTab("Get Roadmap")}
                >
                  <Rocket size={16} /> Get My Roadmap
                </button>
                <button
                  className="btn btn-dark"
                  onClick={() => setActiveTab("Explore")}
                >
                  <Search size={16} /> Explore Roles
                </button>
                <button
                  className="btn btn-purple"
                  onClick={() => setActiveTab("Market")}
                >
                  <TrendingUp size={16} /> Market Trends
                </button>
              </div>
            </section>

            <div className="grid-2">
              {/* Top Roles by Demand */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">🔥 Top Roles by Demand</div>
                  <span className="live-pill">Live</span>
                </div>
                {(dashboard?.trending_roles || []).map((item) => (
                  <div
                    className="role-row"
                    key={item.role}
                    style={{ cursor: "pointer" }}
                    onClick={() => openRoleDetail(item.role)}
                  >
                    <div>
                      <div className="role-name">{item.role}</div>
                      <div className="role-domain">{item.domain}</div>
                    </div>
                    <div>
                      <div className="demand-num">{item.demand_score}</div>
                      <div className="growth-tag">↑ {item.growth_pct}%</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Most In-Demand Skills */}
              <div className="card">
                <div className="card-header">
                  <div className="card-title">📊 Most In-Demand Skills</div>
                </div>
                {(dashboard?.top_skills || []).slice(0, 11).map((sk) => (
                  <div className="skill-bar-row" key={sk.skill}>
                    <div className="skill-bar-top">
                      <span style={{ fontWeight: 600 }}>{sk.skill}</span>
                      <span style={{ color: "var(--text-secondary)" }}>
                        {sk.count.toLocaleString()}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(100, (sk.count / maxSkillCount) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* TAB 2: EXPLORE */}
        {activeTab === "Explore" && (
          <>
            <div className="page-header">
              <h1>
                <Search size={24} color="#60a5fa" /> Explore All Roles
              </h1>
              <p>Click any card to see full details, required skills, salary & roadmap</p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1fr 1fr",
                gap: "0.75rem",
                marginBottom: "1.5rem",
              }}
            >
              <input
                className="input"
                placeholder="Search roles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                className="select"
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
              >
                {domains.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
              <select
                className="select"
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
              >
                <option>All AI Risk</option>
                <option>Very Low</option>
                <option>Low</option>
                <option>Moderate</option>
                <option>High</option>
                <option>Very High</option>
              </select>
              <select
                className="select"
                value={trendFilter}
                onChange={(e) => setTrendFilter(e.target.value)}
              >
                <option>All Trends</option>
                <option>Surging</option>
                <option>Growing</option>
                <option>Stable</option>
                <option>Declining</option>
              </select>
            </div>

            <div className="grid-3">
              {filteredRoles.map((r) => (
                <div
                  key={r.name}
                  className="card"
                  style={{ cursor: "pointer" }}
                  onClick={() => openRoleDetail(r.name)}
                >
                  <div style={{ display: "flex", gap: "0.4rem", marginBottom: "0.75rem" }}>
                    {r.is_emerging && (
                      <span className="tag tag-emerging">🚀 Emerging</span>
                    )}
                    <span className="tag tag-domain">{r.domain}</span>
                  </div>
                  <h3 style={{ fontSize: "1.1rem", marginBottom: "0.75rem" }}>
                    {r.name}
                  </h3>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.78rem",
                      color: "var(--text-secondary)",
                      marginBottom: "0.3rem",
                    }}
                  >
                    <span>Demand</span>
                    <span>{r.demand_score}/100</span>
                  </div>
                  <div className="progress-track" style={{ marginBottom: "0.85rem" }}>
                    <div
                      className="progress-fill"
                      style={{
                        width: `${r.demand_score}%`,
                        background: r.demand_score >= 85 ? "#10b981" : "#3b82f6",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.85rem",
                      fontWeight: 600,
                    }}
                  >
                    <span style={{ color: r.growth_pct >= 0 ? "#34d399" : "#f87171" }}>
                      {r.growth_pct >= 0 ? `↑ ${r.growth_pct}%` : `↓ ${r.growth_pct}%`}
                    </span>
                    <span style={{ color: "var(--text-secondary)" }}>
                      ${Math.round(r.avg_salary_usd / 1000)}K
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* TAB 3: GET ROADMAP */}
        {activeTab === "Get Roadmap" && (
          <>
            <div className="page-header">
              <h1>🤖 Get Your Personalised Roadmap</h1>
              <p>Our ML model analyses your profile and recommends the best roles + a learning plan</p>
            </div>

            <div className="grid-2" style={{ alignItems: "start" }}>
              {/* Left Form */}
              <div className="card">
                <h3 style={{ marginBottom: "1.25rem" }}>Your Profile</h3>
                <div className="grid-2" style={{ gap: "0.85rem" }}>
                  <div className="form-group">
                    <label className="form-label">Years of Experience</label>
                    <input
                      type="number"
                      min="0"
                      max="40"
                      className="input"
                      value={yoe}
                      onChange={(e) => setYoe(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Education Level</label>
                    <select
                      className="select"
                      value={edu}
                      onChange={(e) => setEdu(e.target.value)}
                    >
                      <option>High School</option>
                      <option>Associate's</option>
                      <option>Bachelor's</option>
                      <option>Master's</option>
                      <option>PhD</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Interest Domain</label>
                  <select
                    className="select"
                    value={interestDomain}
                    onChange={(e) => setInterestDomain(e.target.value)}
                  >
                    {domains
                      .filter((d) => d !== "All Domains")
                      .map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Target Role (Optional)</label>
                  <select
                    className="select"
                    value={targetRole}
                    onChange={(e) => setTargetRole(e.target.value)}
                  >
                    <option value="">Not sure — Recommend for me</option>
                    {roles.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Your Skills</label>
                  <div className="skill-adder">
                    <input
                      className="input"
                      list="skills-datalist"
                      placeholder="Search skill..."
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        addSkill(userSkills, setUserSkills, skillInput, skillLevel, setSkillInput)
                      }
                    />
                    <datalist id="skills-datalist">
                      {allSkills.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                    <select
                      className="select"
                      style={{ width: "145px" }}
                      value={skillLevel}
                      onChange={(e) => setSkillLevel(e.target.value)}
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                    <button
                      type="button"
                      className="btn btn-dark"
                      onClick={() =>
                        addSkill(userSkills, setUserSkills, skillInput, skillLevel, setSkillInput)
                      }
                    >
                      Add
                    </button>
                  </div>

                  <div className="chip-list">
                    {userSkills.map((s) => (
                      <span key={s.skill} className="skill-chip">
                        {s.skill}
                        <span className="chip-badge">{s.level[0]}</span>
                        <button
                          className="chip-remove"
                          onClick={() =>
                            setUserSkills(userSkills.filter((item) => item.skill !== s.skill))
                          }
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  className="btn btn-blue btn-full"
                  onClick={handleGenerateRoadmap}
                  disabled={loadingRec}
                >
                  <Sparkles size={16} />
                  {loadingRec ? "Running ML Models..." : "Generate My Roadmap"}
                </button>
              </div>

              {/* Right Results */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {!recResult ? (
                  <div className="card" style={{ textAlign: "center", padding: "3.5rem 1.5rem" }}>
                    <p style={{ color: "var(--text-secondary)" }}>
                      Fill in your profile and click <strong>Generate My Roadmap</strong> to see your ML-powered readiness score, top role matches, and learning plan.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Readiness Gauge */}
                    <div className="card gauge-box">
                      <div
                        className="gauge-ring"
                        style={{
                          background: `conic-gradient(#ef4444 ${recResult.readiness_score * 3.6}deg, #1e293b 0deg)`,
                        }}
                      >
                        <div className="gauge-inner">
                          <span className="gauge-score">{recResult.readiness_score}</span>
                          <span className="gauge-sub">/ 100</span>
                        </div>
                      </div>
                      <div style={{ fontWeight: 700, marginBottom: "0.4rem" }}>
                        Market Readiness
                      </div>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <span className="tag tag-blue">{recResult.user_skill_count} skills</span>
                        <span className="tag tag-domain">{recResult.years_of_experience} yrs exp</span>
                      </div>
                    </div>

                    {/* Recommended Roles */}
                    <div className="card">
                      <div className="card-title" style={{ marginBottom: "1rem" }}>
                        🎯 Recommended Roles
                      </div>
                      {recResult.recommended_roles.map((r) => (
                        <div className="role-row" key={r.role}>
                          <div>
                            <div className="role-name">{r.role}</div>
                            <div className="role-domain">
                              {r.domain} · ${Math.round(r.avg_salary_usd / 1000)}K · {r.ai_replacement_risk} AI risk
                            </div>
                          </div>
                          <div>
                            <div className="demand-num">{r.match_pct}%</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textAlign: "right" }}>
                              match
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Skills to Learn */}
                    <div className="card">
                      <div className="card-title" style={{ marginBottom: "0.85rem" }}>
                        ⚡ Skills to Learn{" "}
                        <span className="tag tag-amber">{recResult.skill_gap_count} gaps</span>
                      </div>
                      <div className="chip-list">
                        {recResult.missing_skills.map((m) => (
                          <span key={m.skill} className="tag tag-amber">
                            📚 {m.skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Learning Roadmap */}
                    <div className="card">
                      <div className="card-title" style={{ marginBottom: "0.85rem" }}>
                        <BookOpen size={18} color="#60a5fa" /> Learning Roadmap
                      </div>
                      {recResult.learning_roadmap.map((step) => (
                        <div className="roadmap-item" key={step.step}>
                          <div className="step-circle">{step.step}</div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                              {step.skill}{" "}
                              <span className="tag tag-domain" style={{ marginLeft: "0.4rem" }}>
                                {step.level_to_reach}
                              </span>
                            </div>
                            <a
                              className="resource-link"
                              href={step.resource}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {step.resource}
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {/* TAB 4: ROLE FIT */}
        {activeTab === "Role Fit" && (
          <>
            <div className="page-header">
              <h1>
                <BarChart3 size={24} color="#a78bfa" /> Role Fit Analyser
              </h1>
              <p>Pick a target role, add your skills, and see your exact readiness score</p>
            </div>

            <div className="grid-2" style={{ alignItems: "start" }}>
              {/* Left Form */}
              <div className="card">
                <h3 style={{ marginBottom: "1.25rem" }}>Analyse My Fit</h3>
                <div className="form-group">
                  <label className="form-label">Target Role</label>
                  <select
                    className="select"
                    value={fitRole}
                    onChange={(e) => setFitRole(e.target.value)}
                  >
                    {roles.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid-2" style={{ gap: "0.85rem" }}>
                  <div className="form-group">
                    <label className="form-label">Experience (Years)</label>
                    <input
                      type="number"
                      min="0"
                      className="input"
                      value={fitYoe}
                      onChange={(e) => setFitYoe(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Education</label>
                    <select
                      className="select"
                      value={fitEdu}
                      onChange={(e) => setFitEdu(e.target.value)}
                    >
                      <option>High School</option>
                      <option>Associate's</option>
                      <option>Bachelor's</option>
                      <option>Master's</option>
                      <option>PhD</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Your Skills</label>
                  <div className="skill-adder">
                    <input
                      className="input"
                      list="skills-datalist-2"
                      placeholder="Search skill..."
                      value={fitSkillInput}
                      onChange={(e) => setFitSkillInput(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" &&
                        addSkill(fitSkills, setFitSkills, fitSkillInput, fitSkillLevel, setFitSkillInput)
                      }
                    />
                    <datalist id="skills-datalist-2">
                      {allSkills.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                    <select
                      className="select"
                      style={{ width: "145px" }}
                      value={fitSkillLevel}
                      onChange={(e) => setFitSkillLevel(e.target.value)}
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                    <button
                      type="button"
                      className="btn btn-dark"
                      onClick={() =>
                        addSkill(fitSkills, setFitSkills, fitSkillInput, fitSkillLevel, setFitSkillInput)
                      }
                    >
                      Add
                    </button>
                  </div>

                  <div className="chip-list">
                    {fitSkills.map((s) => (
                      <span key={s.skill} className="skill-chip">
                        {s.skill}
                        <span className="chip-badge">{s.level[0]}</span>
                        <button
                          className="chip-remove"
                          onClick={() =>
                            setFitSkills(fitSkills.filter((item) => item.skill !== s.skill))
                          }
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  className="btn btn-purple btn-full"
                  onClick={handleAnalyzeFit}
                  disabled={loadingFit}
                >
                  <BarChart3 size={16} />
                  {loadingFit ? "Analysing..." : "Analyse My Fit"}
                </button>
              </div>

              {/* Right Results */}
              <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                {!fitResult ? (
                  <div className="card" style={{ textAlign: "center", padding: "3.5rem 1.5rem" }}>
                    <p style={{ color: "var(--text-secondary)" }}>
                      Select a target role and click <strong>Analyse My Fit</strong> to inspect your core vs. missing skills.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="card gauge-box">
                      <div
                        className="gauge-ring"
                        style={{
                          background: `conic-gradient(#10b981 ${fitResult.readiness_score * 3.6}deg, #1e293b 0deg)`,
                        }}
                      >
                        <div className="gauge-inner">
                          <span className="gauge-score">{fitResult.readiness_score}</span>
                          <span className="gauge-sub">/ 100</span>
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: "1.1rem" }}>
                        {fitResult.target_role}
                      </div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.82rem", marginBottom: "0.5rem" }}>
                        Readiness Score
                      </div>
                      <span className="tag tag-blue">
                        {fitResult.have_core_skills.length}/
                        {fitResult.have_core_skills.length + fitResult.miss_core_skills.length} core skills
                      </span>
                    </div>

                    <div className="card">
                      <div className="card-title" style={{ marginBottom: "0.75rem" }}>
                        <CheckCircle2 size={18} color="#10b981" /> Skills You Have
                      </div>
                      <div className="chip-list">
                        {fitResult.have_core_skills.length === 0 &&
                        fitResult.have_secondary.length === 0 ? (
                          <span style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                            None matched yet
                          </span>
                        ) : (
                          [...fitResult.have_core_skills, ...fitResult.have_secondary].map((s) => (
                            <span key={s} className="tag tag-green">
                              ✓ {s}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="card">
                      <div className="card-title" style={{ marginBottom: "0.75rem" }}>
                        <XCircle size={18} color="#ef4444" /> Core Skills Missing{" "}
                        <span className="tag tag-red">{fitResult.miss_core_skills.length}</span>
                      </div>
                      <div className="chip-list">
                        {fitResult.miss_core_skills.map((s) => (
                          <span key={s} className="tag tag-red">
                            ✕ {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="card">
                      <div className="card-title" style={{ marginBottom: "0.85rem" }}>
                        <BookOpen size={18} color="#60a5fa" /> Your Personalised Roadmap
                      </div>
                      {fitResult.roadmap.map((step) => (
                        <div className="roadmap-item" key={step.step}>
                          <div
                            className={`step-circle ${
                              step.priority === "High" ? "high" : "medium"
                            }`}
                          >
                            {step.step}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                              {step.skill}{" "}
                              <span
                                className={`tag ${
                                  step.priority === "High" ? "tag-red" : "tag-amber"
                                }`}
                                style={{ marginLeft: "0.4rem" }}
                              >
                                {step.priority} priority
                              </span>
                            </div>
                            <a
                              className="resource-link"
                              href={step.resource}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {step.resource}
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </>
        )}

        {/* TAB 5: MARKET */}
        {activeTab === "Market" && (
          <div className="card">
            <div className="card-header">
              <div className="card-title">📊 All Roles — Full Market Table</div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Domain</th>
                    <th>Demand</th>
                    <th>Growth</th>
                    <th>AI Risk</th>
                    <th>Trend</th>
                    <th>Avg Salary</th>
                  </tr>
                </thead>
                <tbody>
                  {[...roles]
                    .sort((a, b) => b.demand_score - a.demand_score)
                    .map((r) => (
                      <tr
                        key={r.name}
                        style={{ cursor: "pointer" }}
                        onClick={() => openRoleDetail(r.name)}
                      >
                        <td style={{ fontWeight: 700 }}>
                          {r.is_emerging && (
                            <span
                              className="tag tag-blue"
                              style={{ marginRight: "0.5rem", fontSize: "0.68rem" }}
                            >
                              NEW
                            </span>
                          )}
                          {r.name}
                        </td>
                        <td style={{ color: "var(--text-secondary)" }}>{r.domain}</td>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                            <div
                              className="progress-track"
                              style={{ width: "60px", display: "inline-block" }}
                            >
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${r.demand_score}%`,
                                  background: "#10b981",
                                }}
                              />
                            </div>
                            <strong>{r.demand_score}</strong>
                          </div>
                        </td>
                        <td
                          style={{
                            color: r.growth_pct >= 0 ? "#34d399" : "#f87171",
                            fontWeight: 600,
                          }}
                        >
                          {r.growth_pct >= 0 ? `↑ ${r.growth_pct}%` : `↓ ${r.growth_pct}%`}
                        </td>
                        <td>
                          <span className={riskBadgeClass(r.ai_replacement_risk)}>
                            {r.ai_replacement_risk}
                          </span>
                        </td>
                        <td>
                          <span
                            className={`tag ${
                              r.market_trend === "Surging" || r.market_trend === "Growing"
                                ? "tag-green"
                                : "tag-amber"
                            }`}
                          >
                            {r.market_trend}
                          </span>
                        </td>
                        <td style={{ color: "#38bdf8", fontWeight: 700 }}>
                          ${Math.round(r.avg_salary_usd / 1000)}K
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Role Details Modal */}
      {selectedRoleModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            zIndex: 100,
          }}
          onClick={() => setSelectedRoleModal(null)}
        >
          <div
            className="card"
            style={{ maxWidth: "560px", width: "100%", maxHeight: "85vh", overflowY: "auto" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-header">
              <h2>{selectedRoleModal.role}</h2>
              <button className="btn btn-dark" onClick={() => setSelectedRoleModal(null)}>
                ✕
              </button>
            </div>
            <p style={{ color: "var(--text-secondary)", marginBottom: "1rem" }}>
              Domain: <strong>{selectedRoleModal.info.domain}</strong> · Predicted Demand:{" "}
              <strong style={{ color: "#38bdf8" }}>{selectedRoleModal.predicted_demand}/100</strong> ·
              Avg Salary: <strong>${selectedRoleModal.info.avg_salary_usd.toLocaleString()}</strong>
            </p>
            <h4 style={{ marginBottom: "0.5rem" }}>Core Skills</h4>
            <div className="chip-list" style={{ marginBottom: "1rem" }}>
              {selectedRoleModal.skills.core.map((s) => (
                <span key={s} className="tag tag-blue">
                  {s}
                </span>
              ))}
            </div>
            <h4 style={{ marginBottom: "0.5rem" }}>Recommended Learning Path</h4>
            {selectedRoleModal.roadmap.map((step) => (
              <div className="roadmap-item" key={step.step}>
                <div className="step-circle">{step.step}</div>
                <div>
                  <div style={{ fontWeight: 700 }}>{step.skill}</div>
                  <a
                    className="resource-link"
                    href={step.resource}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {step.resource}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}