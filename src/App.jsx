import React, { useEffect, useState } from 'react';
import { Terminal, Cpu, Shield, Globe, GitBranch, Database, Code, Activity, User, BookOpen, Brain, Code2, Monitor, FileText, Book, MessageSquare, Briefcase, CheckSquare, ExternalLink, UploadCloud, Download, Loader2 } from 'lucide-react';
import './App.css';

const GithubIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.02c3.12-.34 6.4-1.54 6.4-6.98 0-1.5-.5-2.7-1.3-3.6.1-.3.6-1.7-.1-3.6 0 0-1-.3-3.3 1.2-1.2-.3-2.5-.5-3.8-.5s-2.6.2-3.8.5C5.5 3.2 4.5 3.5 4.5 3.5c-.7 1.9-.2 3.3-.1 3.6-.8.9-1.3 2.1-1.3 3.6 0 5.4 3.2 6.6 6.4 6.98-.1.2-.2.5-.3 1.02-.9.4-3.1 1.1-4.5-1.3-.4-.7-1.3-1.1-1.3-1.1-1-.2-.1-.1-.1-.1 1.2.3 2 1.5 2 1.5 1 1.7 2.8 1.2 3.5.9V22"/></svg>
);

const InstagramIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
);

const LinkedinIcon = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
);

const Heatmap = () => {
  // Generate random heatmap data for the visual stub
  const cells = Array.from({ length: 48 }, (_, i) => {
    // Bias towards empty or level 1, occasionally 2, 3, 4
    const rand = Math.random();
    let level = 0;
    if (rand > 0.6) level = 1;
    if (rand > 0.8) level = 2;
    if (rand > 0.9) level = 3;
    if (rand > 0.95) level = 4;
    return <div key={i} className={`heatmap-cell level-${level}`} title={`Activity level ${level}`}></div>;
  });

  return <div className="heatmap">{cells}</div>;
};

const ProjectCard = ({ title, desc, href, icon: Icon }) => (
  <div className="glass-container project-card" onClick={href ? () => window.open(href, '_blank') : undefined} style={{ cursor: href ? 'pointer' : 'default' }}>
    <div className="project-header">
      <div className="project-icon">
        <Icon size={32} />
      </div>
      <GitBranch size={20} className="text-secondary" style={{ opacity: 0.5 }} />
    </div>
    <h3 className="project-title text-cyan">{title}</h3>
    <p className="project-desc">{desc}</p>
    <div className="project-meta" style={{ marginBottom: '1rem', fontSize: '0.8rem', fontFamily: 'var(--font-mono)', color: 'var(--accent-orange)' }}>
      [ STATUS: ACTIVE_MAINTENANCE ]
    </div>
    <Heatmap />
  </div>
);

const HexMember = ({ name, role, icon: Icon, socials }) => (
  <div className="member-card">
    <div className="hex-frame">
      <div className="hex-inner">
        <Icon size={40} />
      </div>
    </div>
    <div className="member-info">
      <h4 className="member-name" style={{ textAlign: 'center' }}>{name}</h4>
      <div className="member-role" style={{ textAlign: 'center' }}>{role}</div>
      {socials && (
        <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'center', marginTop: '1rem' }}>
          {socials.map((social, i) => {
            const SocialIcon = social.icon;
            return (
              <a key={i} href={social.url} target="_blank" rel="noopener noreferrer" className="social-link" title={social.name}>
                <SocialIcon size={18} />
              </a>
            );
          })}
        </div>
      )}
    </div>
  </div>
);

const PlacementCard = ({ title, desc, link, links, icon: Icon }) => (
  <div className="glass-container placement-card">
    <div className="placement-header">
      <div className="placement-icon">
        <Icon size={32} />
      </div>
    </div>
    <h3 className="placement-title text-cyan">{title}</h3>
    <p className="placement-desc">{desc}</p>
    <div className="placement-footer">
      {links ? (
        <div className="placement-links">
          {links.map((l, i) => (
             <a key={i} href={l.url} target="_blank" rel="noopener noreferrer" className="btn-secondary">
               {l.label} <ExternalLink size={14} />
             </a>
          ))}
        </div>
      ) : (
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn-secondary">
          Start Learning <ExternalLink size={14} />
        </a>
      )}
    </div>
  </div>
);

const ResumeAnalyzer = () => {
  const [resumeText, setResumeText] = useState('');
  const [file, setFile] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [loadingAction, setLoadingAction] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    setLoadingAction('analyze');
    setErrorMsg('');
    setAnalysisResult(null);
    try {
      const formData = new FormData();
      formData.append('text', resumeText);
      if (file) formData.append('file', file);

      const response = await fetch('http://localhost:5000/analyze-resume', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || 'Failed to analyze resume');
      setAnalysisResult(data);
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setLoadingAction(null);
    }
  };

  const handleGenerateAndDownload = async () => {
    setLoadingAction('generate');
    setErrorMsg('');
    try {
      const formData = new FormData();
      formData.append('text', resumeText);
      formData.append('target_role', targetRole);
      if (file) formData.append('file', file);

      const res = await fetch('http://localhost:5000/generate-resume', {
        method: 'POST',
        body: formData,
      });
      const generatedData = await res.json();
      if (!res.ok || generatedData.error) throw new Error(generatedData.error || 'Failed to generate resume');

      const docxRes = await fetch('http://localhost:5000/download-docx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(generatedData),
      });
      
      if (!docxRes.ok) throw new Error('Failed to download document');
      
      const blob = await docxRes.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Improved_Resume.docx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      setErrorMsg(error.message);
    } finally {
      setLoadingAction(null);
    }
  };

  return (
    <div className="resume-analyzer glass-container" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 className="text-cyan" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0, fontSize: '1.5rem' }}>
          <Briefcase size={24} /> AI Resume Analyzer & Builder
        </h3>
        <span className="beta-badge" style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', backgroundColor: 'var(--accent-orange-dim)', color: 'var(--accent-orange)', borderRadius: '20px', border: '1px solid var(--accent-orange)', fontWeight: 'bold' }}>
          👉 Beta Feature by AI Avengers
        </span>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '1rem' }}>
        Analyze, improve, and build your resume using AI. Upload your PDF or paste the content below to get started.
      </p>

      <div className="resume-inputs" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '2rem' }}>
        <div className="input-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--accent-cyan)', fontWeight: 'bold', fontSize: '0.9rem' }}>
            <UploadCloud size={16} style={{ verticalAlign: 'text-bottom', marginRight: '0.25rem' }} /> Upload Resume (PDF)
          </label>
          <input 
            type="file" 
            accept=".pdf" 
            onChange={handleFileChange} 
            className="file-input"
            style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.3)', border: '1px dashed var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)' }}
          />
        </div>
        <div className="input-group">
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--accent-cyan)', fontWeight: 'bold', fontSize: '0.9rem' }}>
            <Code size={16} style={{ verticalAlign: 'text-bottom', marginRight: '0.25rem' }} /> Target Role (Optional)
          </label>
          <input 
            type="text" 
            placeholder="e.g., Backend Developer..." 
            value={targetRole}
            onChange={e => setTargetRole(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)', outline: 'none' }}
          />
        </div>
      </div>

      <div className="input-group" style={{ marginBottom: '2rem' }}>
        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--accent-cyan)', fontWeight: 'bold', fontSize: '0.9rem' }}>
          <FileText size={16} style={{ verticalAlign: 'text-bottom', marginRight: '0.25rem' }} /> Or Paste Resume Text
        </label>
        <textarea 
          placeholder="Paste your resume content here if you don't have a PDF..." 
          value={resumeText}
          onChange={e => setResumeText(e.target.value)}
          rows="6"
          style={{ width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'var(--text-primary)', resize: 'vertical', fontFamily: 'inherit', outline: 'none' }}
        />
      </div>

      {errorMsg && (
        <div style={{ padding: '1rem', background: 'rgba(255, 50, 50, 0.1)', border: '1px solid rgba(255, 50, 50, 0.3)', color: '#ff6b6b', borderRadius: '8px', marginBottom: '2rem' }}>
          Failed: {errorMsg}
        </div>
      )}

      <div className="action-buttons" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
        <button 
          className="btn-primary" 
          onClick={handleAnalyze} 
          disabled={loadingAction !== null}
          style={{ opacity: loadingAction ? 0.6 : 1 }}
        >
          {loadingAction === 'analyze' ? <Loader2 size={18} className="spin" /> : <Activity size={18} />} ANALYZE RESUME
        </button>
        <button 
          className="btn-secondary" 
          onClick={handleGenerateAndDownload} 
          disabled={loadingAction !== null}
          style={{ opacity: loadingAction ? 0.6 : 1, padding: '0.75rem 1.5rem', cursor: loadingAction ? 'not-allowed' : 'pointer' }}
        >
          {loadingAction === 'generate' ? <Loader2 size={18} className="spin" /> : <Download size={18} />} GENERATE & DOWNLOAD (.DOCX)
        </button>
      </div>

      {analysisResult && (
        <div className="analysis-results" style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '2rem', animation: 'fadeIn 0.5s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginBottom: '2rem' }}>
            <div className="score-circle" style={{ width: '100px', height: '100px', borderRadius: '50%', border: `4px solid ${analysisResult.score > 75 ? 'var(--accent-cyan)' : 'var(--accent-orange)'}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 20px ${analysisResult.score > 75 ? 'rgba(0, 240, 255, 0.2)' : 'rgba(255, 94, 0, 0.2)'}` }}>
              <span style={{ fontSize: '2rem', fontWeight: 'bold' }}>{analysisResult.score}</span>
              <span style={{ fontSize: '0.7rem', opacity: 0.7 }}>/ 100</span>
            </div>
            <div>
              <h4 className="text-cyan" style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Analysis Complete</h4>
              <p style={{ color: 'var(--text-secondary)' }}>Based on ATS standards and industry best practices.</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
              <h5 style={{ color: 'var(--accent-orange)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><CheckSquare size={16} /> Section Feedback</h5>
              {Object.entries(analysisResult.feedback || {}).map(([key, val]) => (
                <div key={key} style={{ marginBottom: '0.75rem' }}>
                  <strong style={{ textTransform: 'capitalize', color: 'var(--text-primary)' }}>{key}: </strong>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{val}</span>
                </div>
              ))}
            </div>

            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
              <h5 style={{ color: 'var(--accent-orange)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Brain size={16} /> ATS Optimization Tips</h5>
              <ul style={{ paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {(analysisResult.ats_tips || []).map((tip, i) => (
                  <li key={i} style={{ marginBottom: '0.5rem' }}>{tip}</li>
                ))}
              </ul>
            </div>
          </div>

          {analysisResult.rewritten_bullets && analysisResult.rewritten_bullets.length > 0 && (
             <div style={{ background: 'rgba(0,0,0,0.3)', padding: '1.5rem', borderRadius: '8px', border: '1px solid var(--glass-border)' }}>
               <h5 style={{ color: 'var(--accent-cyan)', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Activity size={16} /> Bullet Point Enhancements</h5>
               {(analysisResult.rewritten_bullets || []).map((bullet, i) => (
                 <div key={i} style={{ marginBottom: '1rem', borderLeft: '2px solid var(--accent-orange)', paddingLeft: '1rem' }}>
                   <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textDecoration: 'line-through', marginBottom: '0.25rem' }}>{bullet.original}</div>
                   <div style={{ fontSize: '0.95rem', color: 'var(--text-primary)' }}>✨ {bullet.rewritten}</div>
                 </div>
               ))}
             </div>
          )}

        </div>
      )}
    </div>
  );
};

function App() {
  
  // Create an animated background watermark of code
  const codeWatermarkText = `
import { Core } from '@ai-avengers/systems';

async function initialize() {
  const nexus = new Core.Nexus({
    env: 'production',
    compute: 'distributed',
    location: 'AIT_TUMKUR'
  });
  
  await nexus.boot();
  
  nexus.on('anomaly', payload => {
    console.error('Breach detected:', payload);
    nexus.deployCountermeasures();
  });
  
  return Object.freeze(nexus);
}

// System running optimally.
// 01000001 01001001 00101101 01000001 01010110 01000101 01001110 01000111 01000101 01010010 01010011
  `.repeat(10);

  return (
    <div className="app-container">
      <div className="watermark-bg">{codeWatermarkText}</div>
      <div className="scanline"></div>

      <nav>
        <div className="nav-logo">
          <Terminal className="text-orange" size={24} />
          AI-AVENGERS
        </div>
        <div className="nav-links">
          <a href="#projects" className="nav-link">Projects</a>
          <a href="#squad" className="nav-link">Squad</a>
          <a href="#placement" className="nav-link">Placement</a>
          <a href="#resume" className="nav-link">Resume AI</a>
          <a href="#about" className="nav-link">About</a>
        </div>
      </nav>

      <main>
        <section className="hero">
          <div className="status-badge">
            <div className="status-dot"></div>
            STATUS: OPERATIONAL [AIT NODE]
          </div>
          <h1 className="hero-title">
            <span className="text-cyan">AI-AVENGERS:</span><br/>
            THE INTELLIGENCE HUB
          </h1>
          <p className="hero-subtitle">
            We are the vanguard of artificial intelligence and full-stack development at AIT Tumkur. Building intelligent systems, web applications, and tomorrow's technology.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn-primary" onClick={() => window.location.href='#projects'}>
              <Activity size={18} /> INITIALIZE_DATA
            </button>
            <button className="glass-container btn-primary" style={{ border: '1px solid var(--glass-border)', color: 'var(--text-primary)' }}>
              <GitBranch size={18} /> // SOURCE
            </button>
          </div>
        </section>

        <section id="projects" className="section">
          <div className="section-header">
            <h2 className="section-title">ACTIVE MISSIONS</h2>
            <div className="section-line"></div>
          </div>
          <div className="projects-grid">
            <ProjectCard 
              title="Ev_Navigation" 
              desc="An AI-driven EV navigation project with smart routing and interactive map elements. Developed by Mohammed Maaz and team." 
              href="https://github.com/AiAvenger26/Ev_Navigation.git"
              icon={Globe} 
            />
            <ProjectCard 
              title="Ai_Nutrition_Coach" 
              desc="An intelligent nutrition tracking application. Developed by Abhishek and team." 
              href="https://github.com/AiAvenger26/Ai_Nutrition_Coach-.git"
              icon={Activity} 
            />
          </div>
        </section>

        <section id="squad" className="section">
          <div className="section-header">
            <h2 className="section-title">THE SQUAD</h2>
            <div className="section-line"></div>
          </div>
          <div className="squad-grid">
            <HexMember 
              name="Mohammed Maaz" 
              role="Lead Developer" 
              icon={User} 
              socials={[
                { name: 'GitHub', icon: GithubIcon, url: 'https://github.com/mohd897' },
                { name: 'LinkedIn', icon: LinkedinIcon, url: 'https://www.linkedin.com/in/mohammed-maaz-8370b63a2?utm_source=share_via&utm_content=profile&utm_medium=member_android' },
                { name: 'Instagram', icon: InstagramIcon, url: 'https://www.instagram.com/mohd.pvt_01?igsh=MW53OHhnY29pNGprMg==' }
              ]}
            />
          </div>
        </section>

        <section id="placement" className="section">
          <div className="section-header">
            <h2 className="section-title">PLACEMENT PREPARATION</h2>
            <div className="section-line"></div>
          </div>
          <p className="section-desc">
            Access curated resources to prepare for internships and placements, including aptitude, DSA, web development, core subjects, interview prep, and more.
          </p>
          
          <div className="placement-grid">
            <PlacementCard 
              title="Aptitude" 
              desc="Quantitative aptitude and logical reasoning preparation." 
              link="https://youtube.com/playlist?list=PL8p2I9GklV454LdGfDOw0KkNazKuA-6B2&si=QMGTXNoyuX2YY1jQ" 
              icon={Brain} 
            />
            <PlacementCard 
              title="DSA" 
              desc="Data Structures & Algorithms for coding interviews." 
              link="https://youtube.com/playlist?list=PLu0W_9lII9ahIappRPN0MCAgtOu3lQjQi&si=jY2vRJZuC2Z8uZ1w" 
              icon={Code2} 
            />
            <PlacementCard 
              title="Web Development" 
              desc="Learn frontend and full stack development." 
              links={[
                { label: "Full Stack", url: "https://youtube.com/playlist?list=PLu0W_9lII9agq5TrH9XLIKQvv0iaF2X3w&si=dxZdop4Y64rToUBe" },
                { label: "HTML & CSS", url: "https://youtu.be/HGTJBPNC-Gw?si=aVkStRwHJfFzCEoV" }
              ]} 
              icon={Monitor} 
            />
            <PlacementCard 
              title="Resume & Portfolio" 
              desc="Build strong resumes and portfolios for placements." 
              link="https://youtu.be/qhocVNbvNHs?si=whNIN38oM7tHWALq" 
              icon={FileText} 
            />
            <PlacementCard 
              title="Core Subjects" 
              desc="DBMS, Operating Systems, and Computer Networks." 
              link="#" 
              icon={Book} 
            />
            <PlacementCard 
              title="Interview Preparation" 
              desc="HR questions, technical interviews, and experiences." 
              link="#" 
              icon={MessageSquare} 
            />
            <PlacementCard 
              title="Projects" 
              desc="Real-world projects to strengthen your profile." 
              link="#" 
              icon={Briefcase} 
            />
            <PlacementCard 
              title="Mock Tests" 
              desc="Practice tests for aptitude and coding." 
              link="#" 
              icon={CheckSquare} 
            />
          </div>
          
          <div className="placement-footer-text">
            Updated regularly by <span>AI Avengers team</span>
          </div>
        </section>

        <section id="resume" className="section">
          <ResumeAnalyzer />
        </section>

        <section id="about" className="section">
          <div className="section-header">
            <h2 className="section-title">ABOUT</h2>
            <div className="section-line"></div>
          </div>
          <div className="glass-container" style={{ padding: '2.5rem' }}>
            <h3 className="text-cyan" style={{ fontSize: '1.5rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Terminal size={24} className="text-orange" /> SYSTEM_DEVELOPER
            </h3>
            <p className="section-desc" style={{ marginTop: '0', maxWidth: 'none', color: 'var(--text-primary)' }}>
              Website developed by <span className="text-orange" style={{ fontWeight: 'bold' }}>Mohammed Maaz</span>, 
              student of 4th semester AI&amp;DS at AIT Tumkur.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', marginBottom: '2rem' }}>
          <a href="https://www.instagram.com/ai_avengers__?igsh=cXJwYTdhM3RidnFj" target="_blank" rel="noopener noreferrer" className="social-link" title="Instagram">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>
          </a>
          <a href="https://github.com/AiAvenger26" target="_blank" rel="noopener noreferrer" className="social-link" title="GitHub">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.02c3.12-.34 6.4-1.54 6.4-6.98 0-1.5-.5-2.7-1.3-3.6.1-.3.6-1.7-.1-3.6 0 0-1-.3-3.3 1.2-1.2-.3-2.5-.5-3.8-.5s-2.6.2-3.8.5C5.5 3.2 4.5 3.5 4.5 3.5c-.7 1.9-.2 3.3-.1 3.6-.8.9-1.3 2.1-1.3 3.6 0 5.4 3.2 6.6 6.4 6.98-.1.2-.2.5-.3 1.02-.9.4-3.1 1.1-4.5-1.3-.4-.7-1.3-1.1-1.3-1.1-1-.2-.1-.1-.1-.1 1.2.3 2 1.5 2 1.5 1 1.7 2.8 1.2 3.5.9V22"/></svg>
          </a>
          <a href="http://www.youtube.com/@AiAvenger-q5y" target="_blank" rel="noopener noreferrer" className="social-link" title="YouTube">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>
          </a>
        </div>
        <p>AI-AVENGERS :: AIT TUMKUR CODING CLUB // {new Date().getFullYear()}</p>
        <p style={{ marginTop: '0.5rem', opacity: 0.5 }}>BUILT BY DEVELOPERS FOR DEVELOPERS</p>
      </footer>
    </div>
  );
}

export default App;
