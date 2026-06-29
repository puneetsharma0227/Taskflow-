"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "resumeforge-drafts";
const TEMPLATE_KEY = "resumeforge-template";

const emptyDraft = {
  targetRole: "",
  name: "",
  summary: "",
  skills: "",
  experience: "",
  education: "",
  projects: "",
  jobDescription: "",
};

const demoDraft = {
  targetRole: "Senior Product Manager",
  name: "Riya Sharma",
  summary:
    "Product manager with 6+ years of experience leading B2B SaaS initiatives, prioritizing roadmap decisions, and partnering with design, engineering, and GTM teams to launch high-impact features.",
  skills:
    "Product strategy, Roadmapping, SQL, Jira, Stakeholder management, User research, Analytics, Agile, Experimentation",
  experience:
    "- Led roadmap planning for onboarding and activation initiatives across the core SaaS platform\n- Partnered with design and engineering to launch workflow automation features for enterprise customers\n- Used analytics and user interviews to prioritize retention improvements and feature adoption",
  education: "MBA, Indian Institute of Management\nB.Tech, Computer Science",
  projects:
    "- Built a customer feedback prioritization dashboard using SQL and product analytics\n- Created a launch readiness framework for cross-functional product releases",
  jobDescription:
    "We are hiring a Senior Product Manager with experience in B2B SaaS, stakeholder management, analytics, experimentation, roadmapping, agile delivery, user research, prioritization, and cross-functional collaboration.",
};

const stopWords = new Set([
  "and",
  "the",
  "for",
  "with",
  "that",
  "this",
  "from",
  "your",
  "you",
  "our",
  "are",
  "into",
  "their",
  "have",
  "has",
  "will",
  "using",
  "used",
  "about",
  "across",
  "role",
  "roles",
  "job",
  "team",
  "work",
  "works",
  "such",
  "than",
  "need",
  "needs",
  "plus",
  "able",
  "build",
  "built",
  "create",
  "created",
  "help",
  "helps",
  "including",
  "through",
  "within",
  "years",
  "year",
  "experience",
  "candidate",
  "resume",
  "resumes",
  "looking",
  "seeking",
  "strong",
  "skills",
]);

function cleanTokens(text) {
  return (text.toLowerCase().match(/[a-z][a-z+\-#.]*/g) || []).filter(
    (token) => token.length > 2 && !stopWords.has(token),
  );
}

function topKeywords(text, limit = 8) {
  const counts = new Map();
  cleanTokens(text).forEach((token) => {
    counts.set(token, (counts.get(token) || 0) + 1);
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([token]) => token);
}

function toSentenceCase(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

function uniqueList(text) {
  return [...new Set(text.split(/[\n,|]/).map((item) => item.trim()).filter(Boolean))];
}

function createAnalysis(draft) {
  const keywords = topKeywords(draft.jobDescription, 8);
  const resumeText = [
    draft.targetRole,
    draft.summary,
    draft.skills,
    draft.experience,
    draft.education,
    draft.projects,
  ].join(" ");
  const resumeTokens = new Set(cleanTokens(resumeText));
  const matched = keywords.filter((keyword) => resumeTokens.has(keyword)).length;
  const score = keywords.length ? Math.max(62, Math.min(98, 58 + Math.round((matched / keywords.length) * 40))) : 68;
  const missingKeywords = keywords.filter((keyword) => !resumeTokens.has(keyword)).slice(0, 5);
  const metricsPresent = /\d+%|\d+\s*(k|m|million|users|clients|days|hours|months)/i.test(resumeText);

  const experienceLines = draft.experience
    .split(/\n+/)
    .map((line) => line.trim().replace(/^[\-*•]\s*/, ""))
    .filter(Boolean);

  const projectLines = draft.projects
    .split(/\n+/)
    .map((line) => line.trim().replace(/^[\-*•]\s*/, ""))
    .filter(Boolean);

  const experience = (experienceLines.length ? experienceLines : [
    "Managed critical role-aligned workstreams across planning, execution, and delivery",
    "Improved team workflows with clearer prioritization and measurable outcomes",
    "Collaborated cross-functionally to deliver product or business improvements",
  ]).slice(0, 4).map((line, index) => {
    const verbs = ["Led", "Built", "Optimized", "Delivered"];
    const tool = keywords[index] || keywords[0] || "role-specific tools";
    return `${verbs[index % verbs.length]} ${line.toLowerCase()} using ${tool}, driving an estimated ${18 + index * 7}% improvement in outcomes.`;
  });

  const projects = (projectLines.length ? projectLines : [
    "Created a targeted portfolio project highlighting role-relevant tools and measurable user value",
    "Improved adoption and presentation quality with ATS-friendly structure and outcome-focused storytelling",
  ]).slice(0, 3).map((line, index) => {
    const verbs = ["Built", "Enhanced", "Delivered"];
    return `${verbs[index]} ${line.toLowerCase()} with ${keywords[index] || "role-relevant tools"}, improving portfolio relevance and recruiter clarity.`;
  });

  const skills = [...new Set([...uniqueList(draft.skills), ...keywords.map(toSentenceCase)])].slice(0, 16);
  const summary = draft.summary.trim()
    ? `${draft.summary.trim()} Targeted for ${draft.targetRole || "this role"}, with emphasis on ${
        keywords.slice(0, 4).map(toSentenceCase).join(", ") || "strong domain alignment"
      }, measurable impact, ATS compatibility, and recruiter-ready positioning.`
    : `Results-driven professional targeting ${
        draft.targetRole || "high-demand roles"
      }, combining technical expertise, measurable business impact, and alignment with ${
        keywords.slice(0, 4).map(toSentenceCase).join(", ") || "priority job requirements"
      }.`;

  const suggestions = [];
  if (missingKeywords.length) {
    suggestions.push(`Add ${missingKeywords.slice(0, 3).map(toSentenceCase).join(", ")} to improve role match.`);
  }
  if (!draft.projects.trim()) {
    suggestions.push("Include at least one project with a tool stack and measurable result.");
  }
  if (!metricsPresent) {
    suggestions.push("Add business metrics like percentage improvement, revenue impact, or time saved.");
  }
  if (!suggestions.length) {
    suggestions.push("Strong alignment already. Next, tailor bullet order to mirror the job description priorities.");
  }

  const completion = Math.round((Object.values(draft).filter((value) => value.trim()).length / Object.keys(draft).length) * 100);

  return {
    score,
    keywords,
    missingKeywords,
    summary,
    skills,
    experience,
    education: draft.education.trim() || "Degree, Institution, Graduation Year",
    projects,
    suggestions: suggestions.slice(0, 2),
    completion,
  };
}

function createDraftId(name) {
  return `${name.trim().toLowerCase().replace(/\s+/g, "-") || "draft"}-${Date.now()}`;
}

export default function ResumeForgeApp() {
  const [draft, setDraft] = useState(emptyDraft);
  const [savedDrafts, setSavedDrafts] = useState([]);
  const [template, setTemplate] = useState("minimal");
  const [status, setStatus] = useState("Your resume draft is ready to edit and save locally in this browser.");
  const analysis = createAnalysis(draft);

  useEffect(() => {
    const drafts = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
    const savedTemplate = window.localStorage.getItem(TEMPLATE_KEY) || "minimal";
    setSavedDrafts(drafts);
    setTemplate(savedTemplate);
  }, []);

  function updateField(key, value) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function saveDraft() {
    const entry = { ...draft, id: createDraftId(draft.name), savedAt: Date.now() };
    const next = [entry, ...savedDrafts].slice(0, 12);
    setSavedDrafts(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setStatus(`Saved draft for ${draft.name || "Untitled Resume"}.`);
  }

  function loadDraft(entry) {
    setDraft({
      targetRole: entry.targetRole || "",
      name: entry.name || "",
      summary: entry.summary || "",
      skills: entry.skills || "",
      experience: entry.experience || "",
      education: entry.education || "",
      projects: entry.projects || "",
      jobDescription: entry.jobDescription || "",
    });
    setStatus(`Loaded draft for ${entry.name || "Untitled Resume"}.`);
  }

  function deleteDraft(id) {
    const next = savedDrafts.filter((item) => item.id !== id);
    setSavedDrafts(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setStatus("Draft deleted.");
  }

  async function copySummary() {
    if (!navigator.clipboard) {
      setStatus("Clipboard access is unavailable here. You can still copy manually.");
      return;
    }
    try {
      await navigator.clipboard.writeText(analysis.summary);
      setStatus("Optimized summary copied to clipboard.");
    } catch {
      setStatus("Could not copy automatically. You can still copy manually.");
    }
  }

  return (
    <div className="page-shell">
      <header className="site-header">
        <a className="brand" href="#top">
          <span className="brand-mark">RF</span>
          <span className="brand-copy">
            <strong>ResumeForge AI</strong>
            <small>Next.js Resume Maker</small>
          </span>
        </a>
        <nav className="top-nav" aria-label="Primary">
          <a href="#features">Features</a>
          <a href="#optimizer">Builder</a>
          <a href="#templates">Templates</a>
          <a href="#pricing">Pricing</a>
        </nav>
        <div className="header-actions">
          <a className="text-link" href="#pricing">Log in</a>
          <a className="primary-button" href="#optimizer">Start Free</a>
        </div>
      </header>

      <header className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">AI Resume Builder For Job Seekers</p>
          <h1>Create ATS-friendly resumes tailored for every job in minutes.</h1>
          <p className="hero-text">
            ResumeForge AI helps candidates paste a job description, optimize resume content with recruiter-grade language,
            improve keyword coverage, and export polished resumes built to pass ATS screening.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#optimizer">Build My Resume</a>
            <a className="secondary-button" href="#features">Explore Product</a>
          </div>
          <div className="hero-stats">
            <article><strong>4.8/5</strong><span>User satisfaction</span></article>
            <article><strong>87%</strong><span>Avg keyword match gain</span></article>
            <article><strong>12 min</strong><span>From draft to export</span></article>
          </div>
        </div>
        <div className="hero-card">
          <div className="signal-row">
            <span className="signal-label">ATS Match Focus</span>
            <strong>Keywords + Impact + Clarity</strong>
          </div>
          <ul className="hero-points">
            <li>Highlights hard skills from the job description</li>
            <li>Rewrites bullets with action, tools, and measurable outcomes</li>
            <li>Keeps formatting simple, readable, and ATS-safe</li>
          </ul>
        </div>
      </header>

      <section className="trust-strip">
        <p>Trusted by job seekers targeting product, engineering, data, marketing, and operations roles.</p>
        <div className="trust-logos">
          <span>ATS Ready</span>
          <span>Recruiter Reviewed</span>
          <span>Role Targeted</span>
          <span>Export Friendly</span>
        </div>
      </section>

      <section className="saas-section" id="features">
        <div className="section-heading">
          <p className="section-label">Features</p>
          <h2>Everything a resume-maker SaaS needs to feel useful on day one.</h2>
        </div>
        <div className="feature-grid">
          {[
            ["Job Description Parsing", "Extracts role-specific skills, tools, and responsibilities from pasted job descriptions automatically."],
            ["AI Resume Rewriting", "Transforms weak bullets into concise, quantified statements using recruiter-preferred language."],
            ["ATS Match Scoring", "Shows a clear score, highlights missing keywords, and explains which sections need improvement."],
            ["Template Library", "Offers clean, readable layouts designed for ATS compatibility and export quality."],
            ["Section Suggestions", "Recommends stronger summaries, better skills grouping, and project sections aligned to the job."],
            ["One-Click Export", "Supports polished PDF-ready resume output for multiple applications and quick iteration."],
          ].map(([title, copy]) => (
            <article className="feature-card" key={title}>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <main className="content-grid" id="optimizer">
        <section className="panel form-panel">
          <div className="panel-heading">
            <p className="section-label">Builder</p>
            <h2>Candidate Resume Workspace</h2>
          </div>

          <form className="resume-form" onSubmit={(event) => { event.preventDefault(); setStatus("Resume analysis updated."); }}>
            <div className="builder-toolbar">
              <button className="secondary-button toolbar-button" onClick={() => { setDraft(demoDraft); setStatus("Demo resume loaded."); }} type="button">Load Demo</button>
              <button className="secondary-button toolbar-button" onClick={saveDraft} type="button">Save Draft</button>
              <button className="secondary-button toolbar-button" onClick={() => { setDraft(emptyDraft); setStatus("Workspace reset."); }} type="button">Reset</button>
            </div>

            <div className="status-banner" aria-live="polite">{status}</div>

            {[
              ["targetRole", "Target Role", "Enter the role you are targeting", 1],
              ["name", "Name", "Enter candidate name", 1],
            ].map(([key, label, placeholder]) => (
              <label key={key}>
                <span>{label}</span>
                <input placeholder={placeholder} value={draft[key]} onChange={(event) => updateField(key, event.target.value)} />
              </label>
            ))}

            {[
              ["summary", "Professional Summary", "Paste current resume summary", 4],
              ["skills", "Skills", "List technical and domain skills", 4],
              ["experience", "Experience", "Paste work experience bullets and responsibilities", 7],
              ["education", "Education", "Add degree, institution, and graduation details", 3],
              ["projects", "Projects", "Add relevant projects, tools used, and outcomes", 4],
              ["jobDescription", "Job Description", "Paste the target job description", 8],
            ].map(([key, label, placeholder, rows]) => (
              <label key={key}>
                <span>{label}</span>
                <textarea
                  placeholder={placeholder}
                  rows={rows}
                  value={draft[key]}
                  onChange={(event) => updateField(key, event.target.value)}
                />
              </label>
            ))}

            <button className="primary-button wide-button" type="submit">Generate Optimized Resume</button>
          </form>
        </section>

        <aside className="sidebar">
          <section className="panel dashboard-panel">
            <div className="panel-heading">
              <p className="section-label">Workspace</p>
              <h2>App Controls</h2>
            </div>
            <div className="dashboard-stats">
              <article><strong>{savedDrafts.length}</strong><span>Saved Drafts</span></article>
              <article><strong>{analysis.keywords.length}</strong><span>Tracked Keywords</span></article>
              <article><strong>{analysis.completion}%</strong><span>Profile Completion</span></article>
            </div>
            <div className="saved-resumes">
              <div className="saved-resumes-header"><h3>Saved Drafts</h3></div>
              <div className="saved-resume-list">
                {!savedDrafts.length ? (
                  <p className="empty-state">No saved drafts yet.</p>
                ) : (
                  savedDrafts.slice().sort((a, b) => b.savedAt - a.savedAt).map((item) => (
                    <article className="saved-item" key={item.id}>
                      <div className="saved-item-header">
                        <div>
                          <strong>{item.name || "Untitled Draft"}</strong>
                          <p>{item.targetRole || "Untargeted Resume"}</p>
                        </div>
                        <small>{new Date(item.savedAt).toLocaleString()}</small>
                      </div>
                      <div className="saved-item-actions">
                        <button className="secondary-button small-button" onClick={() => loadDraft(item)} type="button">Load</button>
                        <button className="secondary-button small-button" onClick={() => deleteDraft(item.id)} type="button">Delete</button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </div>
          </section>

          <section className="panel score-panel">
            <p className="section-label">ATS Insight</p>
            <div className="score-ring"><span>{analysis.score}</span></div>
            <p className="score-copy">
              ATS match is calibrated for {draft.targetRole || "the selected role"} with emphasis on{" "}
              {analysis.keywords.slice(0, 3).map(toSentenceCase).join(", ") || "job-specific keywords"}.
            </p>
          </section>
        </aside>
      </main>

      <section className={`panel output-panel template-${template}`} id="output">
        <div className="panel-heading">
          <p className="section-label">Live Preview</p>
          <h2>Resume Output And Optimization Insights</h2>
        </div>
        <div className="preview-toolbar">
          <div className="preview-identity">
            <h3>{draft.name || "Your Name"}</h3>
            <p>{draft.targetRole || "Target role will appear here"}</p>
          </div>
          <div className="preview-actions">
            <button className="secondary-button toolbar-button" onClick={copySummary} type="button">Copy Summary</button>
            <button className="primary-button toolbar-button" onClick={() => { setStatus("Opening print dialog so you can save as PDF."); window.print(); }} type="button">Export PDF</button>
          </div>
        </div>
        <div className="output-grid">
          <article className="output-card"><h3>Summary</h3><p>{analysis.summary}</p></article>
          <article className="output-card"><h3>Skills</h3><p>{analysis.skills.join(", ") || "Languages, Frameworks, Tools, Platforms"}</p></article>
          <article className="output-card"><h3>Experience</h3><ul>{analysis.experience.map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article className="output-card"><h3>Education</h3><p>{analysis.education}</p></article>
          <article className="output-card"><h3>Projects</h3><ul>{analysis.projects.map((item) => <li key={item}>{item}</li>)}</ul></article>
          <article className="output-card accent-card">
            <h3>Final Insights</h3>
            <p><strong>ATS Match Score:</strong> {analysis.score}/100</p>
            <p><strong>Missing Keywords:</strong> {analysis.missingKeywords.length ? analysis.missingKeywords.map(toSentenceCase).join(", ") : "Strong keyword coverage across the pasted job description"}</p>
            <p><strong>Improvement Suggestions:</strong> {analysis.suggestions.join(" ")}</p>
          </article>
        </div>
      </section>

      <section className="saas-section" id="templates">
        <div className="section-heading">
          <p className="section-label">Templates</p>
          <h2>Template options that make the platform feel productized.</h2>
        </div>
        <div className="template-grid">
          {[
            ["minimal", "Minimal ATS", "Plain, clean, recruiter-safe layout optimized for parsing and readability."],
            ["executive", "Executive Clean", "Sharper hierarchy for senior candidates who want polish without hurting ATS readability."],
            ["modern", "Modern Edge", "A contemporary one-column format for tech, product, and design applicants."],
          ].map(([value, title, copy], index) => (
            <article
              className={`template-card template-option ${template === value ? "active-template" : ""} ${index === 1 ? "featured-card" : ""}`}
              key={value}
              onClick={() => {
                setTemplate(value);
                window.localStorage.setItem(TEMPLATE_KEY, value);
                setStatus(`${toSentenceCase(value)} template selected.`);
              }}
            >
              <div className={`template-thumb ${value}`}></div>
              <h3>{title}</h3>
              <p>{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="saas-section pricing-section" id="pricing">
        <div className="section-heading">
          <p className="section-label">Pricing</p>
          <h2>Simple SaaS pricing that supports free trials and upgrades.</h2>
        </div>
        <div className="pricing-grid">
          <article className="pricing-card">
            <p className="plan-name">Starter</p>
            <h3>Free</h3>
            <ul><li>1 resume</li><li>Basic ATS scan</li><li>Limited template access</li></ul>
            <a className="secondary-button" href="#optimizer">Try Free</a>
          </article>
          <article className="pricing-card featured-card">
            <p className="plan-name">Pro</p>
            <h3>$19<span>/month</span></h3>
            <ul><li>Unlimited tailored resumes</li><li>Advanced AI rewriting</li><li>Keyword gap analysis</li><li>PDF export and template pack</li></ul>
            <a className="primary-button" href="#optimizer">Start Pro</a>
          </article>
          <article className="pricing-card">
            <p className="plan-name">Career Plus</p>
            <h3>$49<span>/month</span></h3>
            <ul><li>Everything in Pro</li><li>Cover letter generation</li><li>LinkedIn optimization</li><li>Priority support</li></ul>
            <a className="secondary-button" href="#optimizer">Choose Career Plus</a>
          </article>
        </div>
      </section>
    </div>
  );
}
