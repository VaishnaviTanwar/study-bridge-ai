import React, { useState, useEffect } from 'react';

// Clean SVG outline icons matching Lucide styling
const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);

const GlobeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>
);

const PlaneIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5 5.3 6.7c-.8-.2-1.6.2-1.8.9l-.4 1.3 8.4 4.7-4 4H4l-1 1 3.2.8.8 3.2 1-1v-3.5l4-4 4.7 8.4 1.3-.4c.7-.2 1.1-1 1-1.8Z"/></svg>
);

const CalendarIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/></svg>
);

const GraduationCapIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/></svg>
);

const SchoolIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 6 8-4 8 4"/><path d="m18 10 2 6v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-5l2-6"/><path d="M12 22V12"/></svg>
);

const ChatIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
);

const AlertCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
);

// Germany default requirements checklist
const GERMANY_MOCK_CHECKLIST = [
  {
    title: "Verify Passport Validity",
    description: "Ensure your passport is valid for at least 6 months beyond your expected stay in Germany (valid past March 2027) and has at least two empty pages.",
    priority: "High",
    status: "Pending",
    required_before: "Visa Application"
  },
  {
    title: "Obtain APS Certificate",
    description: "Apply for the Akademische Prüfstelle (APS) certificate. It is mandatory for academic validation of transcripts for Indian, Chinese, and Vietnamese applicants to Germany.",
    priority: "High",
    status: "Pending",
    required_before: "University Admission / Visa"
  },
  {
    title: "Setup Blocked Account (Sperrkonto)",
    description: "Open a blocked account with providers like Expatrio, Fintiba, or Coracle and transfer the mandatory financial proof of €11,908.",
    priority: "High",
    status: "Pending",
    required_before: "Visa Application"
  },
  {
    title: "Apply for German Student Visa",
    description: "Prepare your visa application form, gather documents (admission letter, blocked account confirmation, APS certificate), and book an interview at VFS Global.",
    priority: "High",
    status: "Pending",
    required_before: "Departure"
  },
  {
    title: "Secure Statutory Health Insurance",
    description: "Enroll in statutory health insurance (TK, AOK) or private preparatory insurance (Mawista) required for enrolling at your German university.",
    priority: "Medium",
    status: "Pending",
    required_before: "University Enrollment"
  },
  {
    title: "Apply for Student Accommodation",
    description: "Submit applications to the local Studierendenwerk student housing union and look for private rooms (WGs) on WG-Gesucht or HousingAnywhere.",
    priority: "Medium",
    status: "Pending",
    required_before: "Departure"
  },
  {
    title: "Book Flights to Germany",
    description: "Search for single-entry flights from your home city to Frankfurt, Munich, or Berlin. Ensure to book only after getting your visa appointment or visa approval.",
    priority: "Low",
    status: "Pending",
    required_before: "Departure"
  }
];

function App() {
  const [view, setView] = useState('form'); // 'form' or 'dashboard'
  const [profile, setProfile] = useState({
    fullName: '',
    homeCountry: 'India',
    destinationCountry: 'Germany', // Locked to Germany for MVP
    university: '',
    degree: 'Masters',
    intakeMonth: 'September 2026',
    expectedDepartureMonth: 'August 2026'
  });
  
  const [checklist, setChecklist] = useState(GERMANY_MOCK_CHECKLIST);
  const [timeline, setTimeline] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'agent', text: "Hello! I am your StudyBridge AI Case Manager. Please submit your profile details in the form to generate your customized study-abroad timeline and checklist requirements." }
  ]);
  const [backendConnected, setBackendConnected] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Sync state with the backend SESSIONS_DB in-memory database
  const fetchSessionState = async () => {
    if (!backendConnected) return;
    try {
      const res = await fetch('http://localhost:8080/session/web_session_99');
      const data = await res.json();
      if (data.checklist && data.checklist.length > 0) {
        setChecklist(data.checklist);
      }
      if (data.timeline && data.timeline.length > 0) {
        setTimeline(data.timeline);
      }
    } catch (err) {
      console.error("Failed to fetch session state", err);
    }
  };

  // Periodically poll for session updates when in dashboard mode (helps catch async agent changes)
  useEffect(() => {
    if (view !== 'dashboard' || !backendConnected) return;
    fetchSessionState();
    const interval = setInterval(fetchSessionState, 3000);
    return () => clearInterval(interval);
  }, [view, backendConnected]);

  // Utility to generate a chronological mock timeline for simulator fallback
  const calculateMockTimeline = (departureMonthStr) => {
    const parts = departureMonthStr.trim().split(/\s+/);
    let monthName = "August";
    let yearNum = 2026;
    if (parts.length === 2) {
      monthName = parts[0];
      yearNum = parseInt(parts[1]) || 2026;
    }
    
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthIdx = months.findIndex(m => m.toLowerCase().startsWith(monthName.toLowerCase())) !== -1 ? months.findIndex(m => m.toLowerCase().startsWith(monthName.toLowerCase())) : 7;
    
    const getMonthOffset = (offset) => {
      let newIdx = monthIdx - offset;
      let newYear = yearNum;
      while (newIdx < 0) {
        newIdx += 12;
        newYear -= 1;
      }
      return `${months[newIdx]} ${newYear}`;
    };
    
    return [
      { title: "Verify Passport", description: "Make sure your passport is valid for at least 6 months post departure and has two blank pages.", recommended_month: getMonthOffset(6), priority: "High", completed: false },
      { title: "Apply for APS Certificate", description: `Submit academic transcripts for verification. Essential for ${profile.university || 'university'} enrollment and visa filing.`, recommended_month: getMonthOffset(5), priority: "High", completed: false },
      { title: "Open Blocked Account", description: "Deposit €11,908 in an approved Sperrkonto provider (Expatrio, Fintiba, Coracle).", recommended_month: getMonthOffset(3), priority: "High", completed: false },
      { title: "Arrange Health Insurance", description: `Register for statutory or private health cover for ${profile.university || 'university'} registration.`, recommended_month: getMonthOffset(2), priority: "Medium", completed: false },
      { title: "Book Visa Appointment", description: "Secure a visa slot at VFS or the Embassy for your German student visa.", recommended_month: getMonthOffset(2), priority: "High", completed: false },
      { title: "Secure Accommodation", description: "Apply to student residences or book private flat shares in your target city.", recommended_month: getMonthOffset(1), priority: "Medium", completed: false },
      { title: "Book Flight", description: "Purchase single-entry tickets once visa slots or visa stamp is confirmed.", recommended_month: getMonthOffset(1), priority: "Low", completed: false },
      { title: "Arrive in Germany", description: "Land at your destination, register your address (Anmeldung), and enroll.", recommended_month: getMonthOffset(0), priority: "Medium", completed: false }
    ];
  };

  const handleToggleTimelineStatus = (index) => {
    setTimeline(prev => {
      const updated = [...prev];
      updated[index].completed = !updated[index].completed;
      return updated;
    });
  };
  
  // Test backend connection on load
  useEffect(() => {
    fetch('http://localhost:8080/health')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'healthy') {
          setBackendConnected(true);
        }
      })
      .catch(() => {
        setBackendConnected(false);
      });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!profile.fullName || !profile.university || !profile.intakeMonth || !profile.expectedDepartureMonth) {
      alert("Please fill in all fields.");
      return;
    }

    setIsSending(true);
    
    // Tailor descriptions based on profile inputs
    const tailoredChecklist = checklist.map(item => ({
      ...item,
      description: item.description
        .replace("Indian", `${profile.homeCountry} citizens`)
        .replace("your German university", profile.university)
    }));
    setChecklist(tailoredChecklist);

    const initMessage = `Hi, I am ${profile.fullName} from ${profile.homeCountry}. I plan to study ${profile.degree} at ${profile.university} in ${profile.destinationCountry}. My intake is ${profile.intakeMonth} and I expect to depart in ${profile.expectedDepartureMonth}. Let's set up my case profile.`;
    
    setChatMessages(prev => [
      ...prev,
      { sender: 'user', text: `Submitted Profile details for ${profile.fullName}` }
    ]);

    if (backendConnected) {
      try {
        const response = await fetch('http://localhost:8080/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: "web_user_99",
            session_id: "web_session_99",
            message: initMessage
          })
        });
        const data = await response.json();
        setChatMessages(prev => [
          ...prev,
          { sender: 'agent', text: data.response || "Profile saved. Your checklist is generated below." }
        ]);
      } catch (err) {
        console.error("Error connecting to backend API:", err);
        setChatMessages(prev => [
          ...prev,
          { sender: 'agent', text: `Profile saved successfully. Welcome to your StudyBridge Case File, ${profile.fullName}! I've generated your tailored Germany application checklist and timeline milestones below.` }
        ]);
      }
    } else {
      // Mock response
      setTimeout(() => {
        setChatMessages(prev => [
          ...prev,
          { sender: 'agent', text: `Welcome to your StudyBridge Case File, ${profile.fullName}! I have analyzed your profile for target university ${profile.university} in Germany. Your custom application checklist has been compiled below. I will guide you through each task step-by-step.` }
        ]);
      }, 600);
    }
    
    const mockTimeline = calculateMockTimeline(profile.expectedDepartureMonth);
    setTimeline(mockTimeline);
    setIsSending(false);
    setView('dashboard');
    setTimeout(fetchSessionState, 1500);
  };

  const handleToggleStatus = (index) => {
    setChecklist(prev => {
      const updated = [...prev];
      updated[index].status = updated[index].status === 'Completed' ? 'Pending' : 'Completed';
      return updated;
    });
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setIsSending(true);

    if (backendConnected) {
      try {
        const response = await fetch('http://localhost:8080/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: "web_user_99",
            session_id: "web_session_99",
            message: userMsg
          })
        });
        const data = await response.json();
        setChatMessages(prev => [...prev, { sender: 'agent', text: data.response }]);
      } catch (err) {
        setChatMessages(prev => [...prev, { sender: 'agent', text: "Error communicating with the agent server. Please make sure the backend Python server is running." }]);
      }
    } else {
      // Simulation logic
      setTimeout(() => {
        let reply = "I am tracking your checklist status. Please complete the tasks marked in High priority to move forward.";
        if (userMsg.toLowerCase().includes("aps")) {
          reply = "The APS Certificate verification takes about 4-6 weeks. Make sure to pay the fee, courier your documents to Delhi, and verify that your professors reply to the verification request email.";
        } else if (userMsg.toLowerCase().includes("blocked account") || userMsg.toLowerCase().includes("money")) {
          reply = "You can open a German Blocked Account online in minutes via Expatrio or Fintiba. You will need to transfer €11,908, which will be released to you monthly (€992/month) upon arrival.";
        } else if (userMsg.toLowerCase().includes("visa")) {
          reply = "For the student visa, you must bring your checklist documents, university admission letter, APS certificate, and blocked account confirmation to VFS. Consulates are strict, so double-check all documents.";
        }
        setChatMessages(prev => [...prev, { sender: 'agent', text: reply }]);
      }, 500);
    }
    setIsSending(false);
  };

  // Progress calculations
  const completedCount = checklist.filter(item => item.status === 'Completed').length;
  const totalCount = checklist.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  // Next action triage logic
  const getNextAction = () => {
    if (completedCount === totalCount) {
      return {
        title: "All Requirements Met!",
        description: "Congratulations! You have completed all checklist tasks. You are ready to depart for Germany.",
        priority: "Low"
      };
    }
    const priorities = ["High", "Medium", "Low"];
    for (let p of priorities) {
      const pendingItem = checklist.find(item => item.status === 'Pending' && item.priority === p);
      if (pendingItem) return pendingItem;
    }
    return checklist.find(item => item.status === 'Pending');
  };

  const nextAction = getNextAction();

  // Linear Journey Steps status mapping
  const stepStatus = (stepIndex) => {
    if (view === 'form') {
      return stepIndex === 1 ? 'active' : 'pending';
    } else {
      if (stepIndex === 1) return 'completed';
      if (stepIndex === 2) return completedCount === totalCount ? 'completed' : 'active';
      if (stepIndex === 3) return completedCount === totalCount ? 'completed' : 'pending';
      if (stepIndex === 4) return completedCount === totalCount ? 'completed' : 'pending';
    }
    return 'pending';
  };

  return (
    <div className="app-container">
      {/* Top Navigation */}
      <nav className="navbar" id="app-nav-header">
        <div className="nav-brand">
          <span style={{ fontSize: '1.2rem' }}>🎓</span> StudyBridge AI
        </div>
        <div className="nav-status">
          <span className={`status-dot ${backendConnected ? 'live' : 'simulator'}`}></span>
          Backend: {backendConnected ? 'Live' : 'Simulator'}
        </div>
      </nav>

      {/* Large heading block */}
      <header className="page-header">
        <h1 className="page-title">Your Study Abroad Journey</h1>
        <p className="page-subtitle">Everything you need—from admission to arrival—in one intelligent workspace.</p>
      </header>

      {/* Main Content Responsive Grid */}
      <div className="layout-grid">
        {/* Left Column */}
        <div>
          {view === 'form' ? (
            <div className="panel-card animated-fade-in" id="profile-form-container">
              <h2 className="section-title">Student Profile</h2>
              
              <form onSubmit={handleFormSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="fullName">Full Name</label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={profile.fullName}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="homeCountry">Home Country</label>
                    <input
                      id="homeCountry"
                      type="text"
                      name="homeCountry"
                      className="form-input"
                      value={profile.homeCountry}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="destinationCountry">Destination</label>
                    <select
                      id="destinationCountry"
                      name="destinationCountry"
                      className="form-select"
                      value={profile.destinationCountry}
                      onChange={handleInputChange}
                      disabled
                    >
                      <option value="Germany">Germany (MVP Support)</option>
                    </select>
                  </div>
                </div>
                <div className="form-tip">Note: The current MVP version is optimized for Germany pathways.</div>

                <div className="form-group">
                  <label className="form-label" htmlFor="university">Target University</label>
                  <input
                    id="university"
                    type="text"
                    name="university"
                    className="form-input"
                    placeholder="e.g. Technical University of Munich"
                    value={profile.university}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-group-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="degree">Degree Level</label>
                    <select
                      id="degree"
                      name="degree"
                      className="form-select"
                      value={profile.degree}
                      onChange={handleInputChange}
                    >
                      <option value="Bachelors">Bachelors (B.Sc / B.A)</option>
                      <option value="Masters">Masters (M.Sc / M.A)</option>
                      <option value="PhD">PhD / Doctorate</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="intakeMonth">Intake Semester</label>
                    <input
                      id="intakeMonth"
                      type="text"
                      name="intakeMonth"
                      className="form-input"
                      value={profile.intakeMonth}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="expectedDepartureMonth">Expected Departure Month</label>
                  <input
                    id="expectedDepartureMonth"
                    type="text"
                    name="expectedDepartureMonth"
                    className="form-input"
                    value={profile.expectedDepartureMonth}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }} id="btn-generate-plan">
                  Generate My Plan
                </button>
              </form>
            </div>
          ) : (
            <div className="panel-card animated-fade-in" id="profile-summary-panel">
              <h2 className="section-title">Student Profile Summary</h2>
              
              <div className="profile-summary-list">
                <div className="profile-summary-item">
                  <div className="summary-icon-container"><UserIcon /></div>
                  <div className="summary-content">
                    <span className="summary-label">Student</span>
                    <span className="summary-value">{profile.fullName}</span>
                  </div>
                </div>

                <div className="profile-summary-item">
                  <div className="summary-icon-container"><SchoolIcon /></div>
                  <div className="summary-content">
                    <span className="summary-label">Target University</span>
                    <span className="summary-value">{profile.university}</span>
                  </div>
                </div>

                <div className="profile-summary-item">
                  <div className="summary-icon-container"><GlobeIcon /></div>
                  <div className="summary-content">
                    <span className="summary-label">Pathway</span>
                    <span className="summary-value">{profile.homeCountry} to {profile.destinationCountry} ({profile.degree})</span>
                  </div>
                </div>

                <div className="profile-summary-item">
                  <div className="summary-icon-container"><CalendarIcon /></div>
                  <div className="summary-content">
                    <span className="summary-label">Timeline</span>
                    <span className="summary-value">{profile.intakeMonth} (Departing {profile.expectedDepartureMonth})</span>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setView('form')} 
                className="btn-secondary" 
                style={{ width: '100%', marginTop: '2rem' }}
                id="btn-modify-profile"
              >
                Modify Profile
              </button>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Journey Progress Tracker */}
          <div className="panel-card" id="journey-progress-card">
            <h2 className="section-title" style={{ fontSize: '18px', marginBottom: '1rem' }}>Journey Progress</h2>
            
            <div className="journey-steps">
              <div className={`journey-step-item ${stepStatus(1)}`}>
                <div className="journey-step-badge">{stepStatus(1) === 'completed' ? '✓' : '1'}</div>
                <div className="journey-step-title">Profile Setup</div>
              </div>
              <div className={`journey-step-item ${stepStatus(2)}`}>
                <div className="journey-step-badge">{stepStatus(2) === 'completed' ? '✓' : '2'}</div>
                <div className="journey-step-title">Requirements Checklist</div>
              </div>
              <div className={`journey-step-item ${stepStatus(3)}`}>
                <div className="journey-step-badge">{stepStatus(3) === 'completed' ? '✓' : '3'}</div>
                <div className="journey-step-title">Timeline Milestones</div>
              </div>
              <div className={`journey-step-item ${stepStatus(4)}`}>
                <div className="journey-step-badge">{stepStatus(4) === 'completed' ? '✓' : '4'}</div>
                <div className="journey-step-title">Ready to Fly</div>
              </div>
            </div>

            {/* Flat progress bar */}
            {view === 'dashboard' && (
              <div className="progress-bar-simple-container">
                <div className="progress-bar-simple-track">
                  <div className="progress-bar-simple-fill" style={{ width: `${progressPercent}%` }}></div>
                </div>
                <div className="progress-bar-simple-text">{progressPercent}% Completed</div>
              </div>
            )}
          </div>

          {/* Next Recommended Action Panel */}
          <div className={`info-panel ${view === 'dashboard' ? 'highlighted' : ''}`} id="recommended-action-panel">
            <div className="info-panel-title">
              <AlertCircleIcon /> Next Recommended Action
            </div>
            {view === 'form' ? (
              <p className="info-panel-desc">Complete your profile to generate your personalized checklist.</p>
            ) : (
              <div>
                <p className="info-panel-desc" style={{ fontWeight: '500', color: 'var(--text)', marginBottom: '0.25rem' }}>
                  {nextAction.title}
                </p>
                <p className="info-panel-desc" style={{ marginBottom: '0.75rem' }}>{nextAction.description}</p>
                {nextAction.required_before && (
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <span className={`badge-priority-inline ${nextAction.priority.toLowerCase()}`} style={{
                      backgroundColor: nextAction.priority === 'High' ? 'var(--error-bg)' : nextAction.priority === 'Medium' ? 'var(--warning-bg)' : 'var(--success-bg)',
                      color: nextAction.priority === 'High' ? 'var(--error-text)' : nextAction.priority === 'Medium' ? 'var(--warning-text)' : 'var(--success-text)',
                      border: `1px solid ${nextAction.priority === 'High' ? 'var(--error-border)' : nextAction.priority === 'Medium' ? 'var(--warning-border)' : 'var(--success-border)'}`
                    }}>
                      {nextAction.priority}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      Required before: <strong>{nextAction.required_before}</strong>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dashboard checklist table view */}
      {view === 'dashboard' && (
        <div className="checklist-section-container animated-fade-in" id="requirements-table-section">
          <div className="checklist-header-row">
            <h2 className="section-title" style={{ marginBottom: 0 }}>Personalized Germany Checklist</h2>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Click rows to toggle task status
            </div>
          </div>
          
          <div className="checklist-table-card">
            <table className="checklist-table">
              <thead>
                <tr>
                  <th style={{ width: '60px', textAlign: 'center' }}>Status</th>
                  <th>Task Requirements</th>
                  <th style={{ width: '120px' }}>Priority</th>
                  <th style={{ width: '200px' }}>Required Before</th>
                </tr>
              </thead>
              <tbody>
                {checklist.map((item, idx) => (
                  <tr 
                    key={idx} 
                    className={`checklist-row ${item.status === 'Completed' ? 'completed' : ''}`}
                    onClick={() => handleToggleStatus(idx)}
                    id={`checklist-row-${idx}`}
                  >
                    <td className="checklist-cell checklist-cell-checkbox">
                      <div className="checkbox-circle">
                        <span className="checkbox-circle-check">✓</span>
                      </div>
                    </td>
                    <td className="checklist-cell">
                      <div className="task-title">{item.title}</div>
                      <div className="task-desc">{item.description}</div>
                    </td>
                    <td className="checklist-cell">
                      <span className={`badge ${item.priority.toLowerCase()}`}>{item.priority}</span>
                    </td>
                    <td className="checklist-cell" style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                      {item.required_before || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Chronological Vertical Timeline Section */}
          {timeline.length > 0 && (
            <div className="timeline-section-container animated-fade-in" id="timeline-section-container">
              <div className="checklist-header-row">
                <h2 className="section-title" style={{ marginBottom: 0 }}>Study Abroad Preparation Timeline</h2>
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Month-by-month chronological guidance
                </div>
              </div>
              
              <div className="timeline-tree">
                {timeline.map((node, idx) => (
                  <div 
                    key={idx} 
                    className={`timeline-node ${node.completed ? 'completed' : ''}`}
                    id={`timeline-node-${idx}`}
                  >
                    <div className="timeline-dot">
                      <div className="timeline-dot-inner"></div>
                    </div>
                    
                    <div className="timeline-card">
                      <div className="timeline-node-header">
                        <span className="timeline-date">{node.recommended_month}</span>
                        <span className="timeline-node-title" style={{ marginLeft: '1rem' }}>{node.title}</span>
                        <span className={`badge ${node.priority.toLowerCase()}`}>{node.priority}</span>
                      </div>
                      <p className="timeline-node-desc">{node.description}</p>
                      
                      <div className="timeline-node-footer">
                        <div 
                          className="timeline-toggle-completed"
                          onClick={() => handleToggleTimelineStatus(idx)}
                        >
                          <span style={{ fontSize: '14px', marginRight: '0.25rem' }}>{node.completed ? '✓' : '○'}</span>
                          <span>{node.completed ? 'Completed' : 'Mark Completed'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Agent Chat Console */}
          <div className="chat-section" id="interactive-chat-section">
            <h2 className="section-title">Intelligent Case Assistant</h2>
            
            <div className="chat-container">
              <div className="chat-header">
                <ChatIcon /> Case Assistant
              </div>
              
              <div className="chat-messages-box" id="chat-scroller">
                {chatMessages.map((msg, idx) => (
                  <div key={idx} className={`chat-bubble ${msg.sender}`}>
                    {msg.text}
                  </div>
                ))}
                {isSending && (
                  <div className="chat-bubble agent loading">
                    Searching resources and generating answer...
                  </div>
                )}
              </div>

              <form onSubmit={handleSendMessage} className="chat-input-bar">
                <input
                  type="text"
                  className="form-input chat-input-field"
                  placeholder="Ask for guidance (e.g. 'How long does the APS certificate verification take?')"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  disabled={isSending}
                  id="chat-input-box"
                />
                <button type="submit" className="btn-primary chat-send-button" disabled={isSending} id="btn-send-message">
                  Ask Assistant
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
