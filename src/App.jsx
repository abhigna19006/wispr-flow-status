import { useEffect, useState } from 'react';
import { Activity, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, Clock3, Cross, HeartPulse, Menu, Search, ShieldCheck, Stethoscope, X, UserRound, Phone, MapPin, AlertTriangle, BookOpen, LogOut } from 'lucide-react';
import { createDemoAccount, createDemoBooking, filterSampleDoctors, getDepartmentGuidance, persistBooking, readStoredBookings, readStoredSession, sampleDoctors, saveDemoSession, STORAGE_KEYS } from './careLogic.js';

const tools = [
  { icon: Activity, number: '01', title: 'Symptom guidance', description: 'Describe a concern to see a general department to consider, without a diagnosis.', link: 'Explore symptom guidance', className: 'symptoms', panel: 'symptoms' },
  { icon: Search, number: '02', title: 'Find a doctor', description: 'Search sample providers by specialty or city to explore care options.', link: 'Find your provider', className: 'doctors', panel: 'doctors' },
  { icon: CalendarDays, number: '03', title: 'Book an appointment', description: 'Choose a sample doctor, date, and time for a demo booking saved on this device.', link: 'Schedule a visit', className: 'appointments', panel: 'booking',
  },
  { icon: HeartPulse, number: '04', title: 'Emergency assistant', description: 'Review a short checklist for urgent situations and immediate next steps.', link: 'View emergency resources', className: 'emergency', panel: 'emergency' },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePanel, setActivePanel] = useState('');
  const [bookings, setBookings] = useState(() => readStoredBookings(localStorage));
  const [session, setSession] = useState(() => readStoredSession(localStorage));
  const [symptomText, setSymptomText] = useState('');
  const [guidance, setGuidance] = useState(null);
  const [doctorQuery, setDoctorQuery] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('All specialties');
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [bookingConfirmed, setBookingConfirmed] = useState(null);
  const [signInEmail, setSignInEmail] = useState('');
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!activePanel) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') closePanel(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePanel]);

  const openPanel = (panel) => { setFormError(''); setBookingConfirmed(null); if (panel === 'booking') setSelectedDoctor(''); setActivePanel(panel); setMenuOpen(false); };
  const closePanel = () => { setActivePanel(''); setFormError(''); };
  const startBooking = (doctorId = '') => { setSelectedDoctor(doctorId); setBookingConfirmed(null); setFormError(''); setActivePanel('booking'); };
  const saveBooking = (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    let booking;
    let next;
    try {
      booking = createDemoBooking({ doctorId: String(data.get('doctorId')), patientName: String(data.get('patientName')), email: String(data.get('email')), phone: String(data.get('phone')), date: String(data.get('date')), time: String(data.get('time')) });
      next = persistBooking(localStorage, bookings, booking);
    } catch (error) { setFormError(error.message.includes('localStorage') ? 'This browser could not save the demo booking. Please check local storage settings.' : error.message); return; }
    setBookings(next);
    setBookingConfirmed(booking);
  };
  const signIn = (event) => {
    event.preventDefault();
    const email = signInEmail.trim();
    if (!email) { setFormError('Enter a valid email address to continue.'); return; }
    let next;
    try { next = saveDemoSession(localStorage, email); } catch (error) { setFormError(error.message); return; }
    setSession(next); setFormError(''); setActivePanel('');
  };
  const signUp = (event) => {
    event.preventDefault();
    const name = signUpName.trim();
    const email = signUpEmail.trim();
    try {
      createDemoAccount(localStorage, name, email);
      const next = saveDemoSession(localStorage, email);
      setSession(next); setFormError(''); setActivePanel('');
    } catch (error) { setFormError(error.message); }
  };
  const signOut = () => { localStorage.removeItem(STORAGE_KEYS.session); setSession(null); setActivePanel(''); };
  const filteredDoctors = filterSampleDoctors(sampleDoctors, doctorQuery, specialtyFilter);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#home" aria-label="MediBridge AI home" onClick={() => { closePanel(); setMenuOpen(false); }}><span className="brand-symbol"><Cross size={17} strokeWidth={3} /></span><span className="brand-wordmark">MediBridge<span>AI</span></span></a>
        <button className="mobile-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          <a href="#care" onClick={() => setMenuOpen(false)}>How it helps</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a className="nav-text-button" href="#resources" onClick={() => setMenuOpen(false)}>Resources <ChevronDown size={14}/></a>
        </nav>
        <div className="nav-actions">
          {bookings.length > 0 && <button className="my-bookings-button" onClick={() => openPanel('myBookings')} aria-label={`View ${bookings.length} saved demo booking${bookings.length === 1 ? '' : 's'}`}><CalendarDays size={14}/><span>My bookings</span><b>{bookings.length}</b></button>}
          {session ? <button className="sign-in signed-in" onClick={() => openPanel('account')}><UserRound size={14}/>{session.email}</button> : <button className="sign-in" onClick={() => openPanel('signin')}>Sign in</button>}
          <a className="nav-cta" href="#care" onClick={() => setMenuOpen(false)}>Get started <ArrowUpRight size={15}/></a>
        </div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-icon"><ShieldCheck size={14}/></span> A clearer path to better care</div>
            <h1>Healthcare that<br/>meets you <em>where you are.</em></h1>
            <p className="hero-description">Your health journey, made simpler. Get trusted guidance, connect with care, and feel more confident about what comes next.</p>
            <div className="hero-actions"><a className="primary-button" href="#care">Explore your care options <ArrowRight size={16}/></a><a className="secondary-link" href="#care">See how it works <span><ArrowRight size={14}/></span></a></div>
            <div className="hero-assurance"><span className="assurance-check"><Check size={12}/></span> Helpful guidance, with your wellbeing in mind</div>
          </div>
          <div className="hero-art" aria-label="Illustration of connected healthcare support"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-blob"/><div className="art-cross"><Cross size={29} strokeWidth={2.5}/></div><div className="art-person person-back"><div className="person-head"/><div className="person-body"/></div><div className="art-person person-front"><div className="person-head"/><div className="person-neck"/><div className="person-body"><span className="coat-lapel left"/><span className="coat-lapel right"/><span className="coat-pocket"/></div></div><div className="floating-note note-care"><span className="note-icon"><HeartPulse size={17}/></span><span><strong>Care, connected</strong><small>Support for every step</small></span><span className="note-check"><Check size={12}/></span></div><div className="floating-note note-appointment"><span className="appointment-icon"><CalendarDays size={17}/></span><span><strong>Your next step</strong><small>Made a little simpler</small></span></div><div className="art-caption"><span/> HERE WHEN YOU NEED US</div></div>
        </section>

        <section className="emergency-strip" aria-label="Emergency help"><div className="emergency-strip-icon"><AlertTriangle size={18}/></div><div className="emergency-strip-copy"><strong>Medical emergency?</strong><span>Call India’s emergency number now. Don’t wait for online guidance.</span></div><a className="emergency-number" href="tel:112"><Phone size={16}/> Call 112</a><button className="emergency-details" onClick={() => openPanel('emergency')}>See instructions <ArrowRight size={14}/></button></section>

        <section className="care-section" id="care"><div className="section-intro"><div><div className="section-overline">HOW IT HELPS · FOUR SIMPLE STEPS</div><h2>From a question<br/><em>to a next step.</em></h2></div><p>Start with what you need today. Each tool helps you move through one part of your care journey, at your own pace.</p></div>
          <div className="feature-grid">{tools.map(({ icon: Icon, number, title, description, link, className, panel }) => <article className={`feature-card ${className}`} key={number}><div className="feature-card-top"><span className="feature-icon"><Icon size={20} strokeWidth={1.8}/></span><span className="feature-number">{number}</span></div><h3>{title}</h3><p>{description}</p><button className="feature-link" onClick={() => openPanel(panel)}>{link}<ArrowRight size={15}/></button></article>)}</div>
          <div className="care-note"><ShieldCheck size={16}/><span>MediBridge AI provides general information, not a diagnosis or a substitute for professional care.</span></div>
        </section>

        <section className="about-section" id="about"><div className="about-heading"><div className="about-mark"><Stethoscope size={19}/></div><div><div className="section-overline">ABOUT MEDIBRIDGE AI</div><h2>Care navigation should feel <em>clearer.</em></h2></div></div><p className="about-mission">MediBridge AI is designed to make the first steps in finding care easier to understand. Our goal is to help people organize questions, explore care options, and feel more prepared to speak with a qualified healthcare professional.</p><div className="about-goals"><article><span>01</span><strong>Make the next step easier to see</strong><p>Bring simple care-navigation tools together in one approachable place.</p></article><article><span>02</span><strong>Support informed conversations</strong><p>Help people prepare questions and connect with appropriate professional care.</p></article><article><span>03</span><strong>Keep guidance in its lane</strong><p>Offer general information while leaving diagnosis and treatment to clinicians.</p></article></div></section>

        <section className="resources-section" id="resources"><div className="resources-heading"><div><div className="section-overline">HEALTH & EMERGENCY RESOURCES</div><h2>Useful information for <em>your next step.</em></h2></div><p>Keep these practical reminders close. In an emergency, use the phone—not an online tool.</p></div><div className="resource-cards"><article className="resource-card resource-emergency"><span className="resource-card-icon"><AlertTriangle size={19}/></span><div><small>IMMEDIATE HELP · INDIA</small><h3>Call 112 for emergencies</h3><p>India’s nationwide Emergency Response Support System connects emergency calls for police, fire, ambulance, and other urgent help.</p><a className="resource-call" href="tel:112" aria-label="Call India emergency number 112"><Phone size={16}/> Call 112</a></div></article><article className="resource-card"><span className="resource-card-icon"><CalendarDays size={19}/></span><div><small>PREPARE FOR A VISIT</small><h3>Bring clear notes</h3><p>Write down when a concern began, how it changes, and questions you want to ask your clinician. Share medicines and allergies directly with them.</p></div></article><article className="resource-card"><span className="resource-card-icon"><ShieldCheck size={19}/></span><div><small>CHOOSING CARE</small><h3>Check provider details</h3><p>Confirm a provider’s credentials, specialty, and appointment details with the clinic or hospital. The doctors in this demo directory are sample profiles.</p></div></article></div><a className="official-resource" href="https://www.mha.gov.in/emergency-response-support-system-erss" target="_blank" rel="noreferrer"><BookOpen size={14}/> Ministry of Home Affairs: Emergency Response Support System <ArrowUpRight size={13}/></a></section>
      </main>
      <footer><a className="brand footer-brand" href="#home"><span className="brand-symbol"><Cross size={14} strokeWidth={3}/></span><span className="brand-wordmark">MediBridge<span>AI</span></span></a><span className="footer-copy">© 2026 MediBridge AI. Care begins with a conversation.</span><div className="footer-links"><a href="#resources">Health resources</a><a href="#about">About</a><a href="#care">How it helps</a></div></footer>

      {activePanel && <div className="panel-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closePanel(); }}><section className="app-panel" role="dialog" aria-modal="true" aria-labelledby="panel-title"><header className="panel-header"><div><div className="panel-eyebrow">MEDIBRIDGE AI</div><h2 id="panel-title">{panelTitle(activePanel, session)}</h2></div><button className="panel-close" onClick={closePanel} aria-label="Close dialog"><X size={20}/></button></header>
        {activePanel === 'symptoms' && <div className="panel-body"><p className="panel-lead">Describe what’s bothering you in a few words. We’ll suggest a general department to consider, not a diagnosis.</p><form onSubmit={(event) => { event.preventDefault(); setGuidance(symptomText.trim() ? getDepartmentGuidance(symptomText) : null); setFormError(symptomText.trim() ? '' : 'Describe a concern to see general department guidance.'); }}><label className="form-label" htmlFor="symptom-input">What would you like guidance about?</label><textarea id="symptom-input" value={symptomText} onChange={(event) => setSymptomText(event.target.value)} placeholder="For example: recurring skin irritation or a knee concern" rows="4" maxLength="600"/><div className="form-hint">Avoid sharing names or other identifying details. {symptomText.length}/600</div><button className="primary-button form-submit" type="submit">Suggest a department <ArrowRight size={15}/></button></form>{formError && <p className="form-error" role="alert">{formError}</p>}{guidance && <div className={guidance.urgent ? 'guidance-result urgent-result' : 'guidance-result'} role="status"><div className="result-heading">{guidance.urgent ? <AlertTriangle size={18}/> : <Stethoscope size={18}/>}<span><small>DEPARTMENT TO CONSIDER</small><strong>{guidance.department}</strong></span></div><p>{guidance.note}</p>{guidance.urgent && <a href="tel:112" className="emergency-number"><Phone size={15}/> Call 112</a>}<small className="result-disclaimer">This general guidance can’t assess urgency or replace an in-person clinician.</small></div>}</div>}

        {activePanel === 'doctors' && <div className="panel-body"><div className="sample-banner"><ShieldCheck size={15}/> Sample directory for demonstration only. These are not verified or bookable real providers.</div><div className="doctor-filters"><label className="search-field"><Search size={16}/><input aria-label="Search sample doctors" value={doctorQuery} onChange={(event) => setDoctorQuery(event.target.value)} placeholder="Search name, specialty, or city"/></label><select aria-label="Filter by specialization" value={specialtyFilter} onChange={(event) => setSpecialtyFilter(event.target.value)}><option>All specialties</option>{[...new Set(sampleDoctors.map((doctor) => doctor.specialization))].map((specialty) => <option key={specialty}>{specialty}</option>)}</select></div><div className="doctor-list">{filteredDoctors.length ? filteredDoctors.map((doctor) => <article className="doctor-card" key={doctor.id}><span className={`doctor-avatar ${doctor.color}`}>{doctor.initials}</span><div className="doctor-info"><strong>{doctor.name}</strong><span>{doctor.specialization}</span><small><Clock3 size={12}/> {doctor.experience} years experience <span>·</span><MapPin size={12}/> {doctor.location}</small></div><button className="doctor-book" onClick={() => startBooking(doctor.id)}>Demo book</button></article>) : <div className="empty-state">No sample doctors match these filters. Try another search or specialty.</div>}</div></div>}

        {activePanel === 'booking' && <div className="panel-body">{bookingConfirmed ? <div className="booking-confirmation" role="status"><span className="confirmation-check"><Check size={23}/></span><h3>Demo appointment confirmed</h3><p>Your sample booking with <strong>{bookingConfirmed.doctorName}</strong> is saved in this browser.</p><div className="confirmation-details"><span><CalendarDays size={15}/>{formatDate(bookingConfirmed.date)} · {bookingConfirmed.time}</span><span><UserRound size={15}/>{bookingConfirmed.patientName}</span><span><Check size={15}/>Saved locally on this device</span></div><button className="secondary-button" onClick={() => openPanel('myBookings')}>View my demo bookings <ArrowRight size={15}/></button><button className="text-button" onClick={() => { setBookingConfirmed(null); }}>Book another</button></div> : <><div className="sample-banner"><AlertTriangle size={15}/> Demonstration only. This does not create a real medical appointment.</div><form className="booking-form" onSubmit={saveBooking}><div className="form-row"><label className="form-label">Sample doctor<select name="doctorId" value={selectedDoctor} onChange={(event) => setSelectedDoctor(event.target.value)} required><option value="">Choose a doctor</option>{sampleDoctors.map((doctor) => <option key={doctor.id} value={doctor.id}>{doctor.name} · {doctor.specialization}</option>)}</select></label><label className="form-label">Date<input type="date" name="date" min={todayDate()} required/></label></div><div className="form-row"><label className="form-label">Available demo time<select name="time" required defaultValue=""><option value="" disabled>Choose a time</option>{['09:00 AM','10:30 AM','12:00 PM','02:30 PM','04:00 PM'].map((time) => <option key={time}>{time}</option>)}</select></label><label className="form-label">Your name<input name="patientName" type="text" autoComplete="name" placeholder="Name" minLength="2" required/></label></div><div className="form-row"><label className="form-label">Email<input name="email" type="email" autoComplete="email" placeholder="you@example.com" required/></label><label className="form-label">Phone<input name="phone" type="tel" autoComplete="tel" placeholder="Phone number" pattern="[0-9+() -]{7,20}" required/></label></div><button className="primary-button form-submit" type="submit">Confirm demo appointment <ArrowRight size={15}/></button></form>{formError && <p className="form-error" role="alert">{formError}</p>}<p className="form-hint booking-privacy">Your booking details are stored in this browser’s local storage for this demo.</p></>}</div>}

        {activePanel === 'emergency' && <div className="panel-body emergency-panel"><div className="emergency-callout"><span className="emergency-alert-icon"><AlertTriangle size={23}/></span><div><small>INDIA EMERGENCY NUMBER</small><strong>112</strong><span>Call now if someone may be in immediate danger.</span></div><a href="tel:112" className="call-now-button"><Phone size={16}/> Call 112</a></div><h3>If there may be an emergency</h3><ol className="emergency-steps"><li><span>1</span><p><strong>Call 112 now.</strong> Give the operator your location and a brief description of what happened.</p></li><li><span>2</span><p><strong>Follow the dispatcher’s instructions.</strong> Stay on the line if it is safe to do so.</p></li><li><span>3</span><p><strong>Keep the person safe.</strong> Do not move someone with a possible serious injury unless there is immediate danger.</p></li><li><span>4</span><p><strong>Ask someone nearby to help.</strong> Have them meet responders while you stay with the person if safe.</p></li></ol><div className="emergency-warning"><AlertTriangle size={15}/> Do not rely on this website for emergency assessment. Call 112 for immediate help.</div></div>}

        {activePanel === 'signin' && <div className="panel-body"><p className="panel-lead">Sign in to this demo with your email. No password is needed or stored.</p><form onSubmit={signIn}><label className="form-label" htmlFor="signin-email">Email address<input id="signin-email" type="email" autoComplete="email" value={signInEmail} onChange={(event) => setSignInEmail(event.target.value)} placeholder="you@example.com" required/></label><button className="primary-button form-submit" type="submit">Continue with email <ArrowRight size={15}/></button></form>{formError && <p className="form-error" role="alert">{formError}</p>}<p className="form-hint">This creates a local demo session on this device only.</p><div className="auth-switch">New to MediBridge? <button onClick={() => { setFormError(''); setActivePanel('signup'); }}>Create a demo account</button></div></div>}

        {activePanel === 'signup' && <div className="panel-body"><p className="panel-lead">Create a local demo profile to try the account flow. No password or real account is created.</p><form onSubmit={signUp}><label className="form-label" htmlFor="signup-name">Your name<input id="signup-name" type="text" autoComplete="name" minLength="2" value={signUpName} onChange={(event) => setSignUpName(event.target.value)} placeholder="Name" required/></label><label className="form-label" htmlFor="signup-email">Email address<input id="signup-email" type="email" autoComplete="email" value={signUpEmail} onChange={(event) => setSignUpEmail(event.target.value)} placeholder="you@example.com" required/></label><button className="primary-button form-submit" type="submit">Create demo account <ArrowRight size={15}/></button></form>{formError && <p className="form-error" role="alert">{formError}</p>}<p className="form-hint">Your demo profile is stored only in this browser and is not connected to a healthcare backend.</p><div className="auth-switch">Already have a demo profile? <button onClick={() => { setFormError(''); setActivePanel('signin'); }}>Sign in</button></div></div>}

        {activePanel === 'account' && <div className="panel-body"><div className="account-card"><span className="feature-icon"><UserRound size={20}/></span><div>{session?.name && <strong>{session.name}</strong>}<span>{session?.email}</span><small>Demo session · stored on this device</small></div></div><div className="account-summary"><span>{bookings.length}</span><div><strong>Demo appointments</strong><small>saved in this browser</small></div><button onClick={() => openPanel('myBookings')}>View</button></div><button className="secondary-button signout-button" onClick={signOut}><LogOut size={15}/> Sign out</button></div>}

        {activePanel === 'myBookings' && <div className="panel-body"><p className="panel-lead">Demo bookings saved in local storage on this browser.</p>{bookings.length ? <div className="saved-bookings">{bookings.map((booking) => <article key={booking.id}><div className="saved-booking-date"><CalendarDays size={16}/><span>{formatDate(booking.date)}<small>{booking.time}</small></span></div><div><strong>{booking.doctorName}</strong><span>{booking.specialization} · {booking.patientName}</span><small>{booking.email} · {booking.phone}</small></div><span className="demo-tag">DEMO</span></article>)}</div> : <div className="empty-state">No demo appointments saved yet.<button className="text-button" onClick={() => startBooking()}>Book a sample appointment</button></div>}<button className="secondary-button" onClick={() => startBooking()}>Book another appointment <ArrowRight size={15}/></button></div>}

      </section></div>}
    </div>
  );
}

function todayDate() { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`; }
function formatDate(value) { if (!value) return ''; const date = new Date(`${value}T12:00:00`); return new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric'}).format(date); }
function panelTitle(panel, session) { return ({ symptoms: 'Symptom guidance', doctors: 'Find a doctor', booking: 'Book a demo appointment', emergency: 'Emergency assistant', signin: 'Sign in to MediBridge AI', signup: 'Create a demo account', account: 'Your demo account', myBookings: 'My demo bookings' })[panel] || (session ? 'Your account' : 'MediBridge AI'); }

export default App;
