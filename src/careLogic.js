export const STORAGE_KEYS = { bookings: 'medibridge-demo-bookings', session: 'medibridge-demo-session', accounts: 'medibridge-demo-accounts' };

export const sampleDoctors = [
  { id: 'kavya-sharma', name: 'Dr. Kavya Sharma', specialization: 'General Medicine', experience: 12, location: 'Bengaluru', initials: 'KS', color: 'blue' },
  { id: 'arjun-mehta', name: 'Dr. Arjun Mehta', specialization: 'Cardiology', experience: 14, location: 'Mumbai', initials: 'AM', color: 'green' },
  { id: 'neha-iyer', name: 'Dr. Neha Iyer', specialization: 'Dermatology', experience: 9, location: 'Chennai', initials: 'NI', color: 'violet' },
  { id: 'rohan-kapoor', name: 'Dr. Rohan Kapoor', specialization: 'Pediatrics', experience: 11, location: 'Delhi', initials: 'RK', color: 'gold' },
  { id: 'sana-thomas', name: 'Dr. Sana Thomas', specialization: 'Orthopedics', experience: 10, location: 'Hyderabad', initials: 'ST', color: 'rose' },
  { id: 'amit-rao', name: 'Dr. Amit Rao', specialization: 'ENT', experience: 8, location: 'Pune', initials: 'AR', color: 'teal' },
];

const departments = [
  { terms: ['skin', 'rash', 'itch', 'acne', 'mole'], name: 'Dermatology', note: 'A dermatologist can assess skin, hair, and nail concerns.' },
  { terms: ['heart', 'pulse', 'palpitation', 'blood pressure'], name: 'Cardiology or General Medicine', note: 'A clinician can help decide whether a heart specialist is appropriate.' },
  { terms: ['stomach', 'digest', 'nausea', 'constipat', 'diarrh', 'abdomen'], name: 'General Medicine', note: 'A general medicine clinician can review digestive concerns and guide next steps.' },
  { terms: ['joint', 'bone', 'knee', 'back pain', 'shoulder', 'sprain'], name: 'Orthopedics or General Medicine', note: 'A clinician can assess joint or movement concerns and recommend the right specialty.' },
  { terms: ['child', 'baby', 'infant', 'pediatric'], name: 'Pediatrics', note: 'A pediatrician provides care for children and adolescents.' },
  { terms: ['ear', 'nose', 'throat', 'sinus', 'hearing'], name: 'ENT (Ear, Nose & Throat)', note: 'An ENT specialist focuses on ear, nose, and throat concerns.' },
  { terms: ['anx', 'stress', 'mood', 'sleep', 'mental'], name: 'Mental Health', note: 'A mental health professional or general clinician can help you explore support options.' },
];

export function getDepartmentGuidance(text) {
  const value = text.toLowerCase();
  const urgentTerms = ['chest pain', 'trouble breathing', 'difficulty breathing', 'shortness of breath', 'breathless', 'cannot breathe', 'severe bleeding', 'unconscious', 'stroke', 'sudden weakness', 'seizure'];
  if (urgentTerms.some((term) => value.includes(term))) return { urgent: true, department: 'Emergency services', note: 'The concern you described may need immediate attention. Call 112 in India or your local emergency number now. Do not wait for an online response.' };
  const match = departments.find((department) => department.terms.some((term) => value.includes(term)));
  return match ? { urgent: false, department: match.name, note: match.note } : { urgent: false, department: 'General Medicine', note: 'A general medicine clinician is a good starting point when you are unsure which specialty to choose.' };
}

export function filterSampleDoctors(list, query = '', specialty = 'All specialties') {
  const normalizedQuery = query.toLowerCase().trim();
  return list.filter((doctor) => {
    const matchesQuery = `${doctor.name} ${doctor.specialization} ${doctor.location}`.toLowerCase().includes(normalizedQuery);
    return matchesQuery && (specialty === 'All specialties' || doctor.specialization === specialty);
  });
}

export function createDemoBooking({ doctorId, patientName, email, phone, date, time, id = `demo-${Date.now()}`, now = new Date() }) {
  const doctor = sampleDoctors.find((item) => item.id === doctorId);
  if (!doctor) throw new Error('Please select one of the sample doctors.');
  if (!patientName?.trim() || !email?.trim() || !phone?.trim() || !date || !time) throw new Error('Complete each field to confirm the demo appointment.');
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  if (date < today) throw new Error('Choose today or a future date for this demo appointment.');
  return { id, doctorId: doctor.id, doctorName: doctor.name, specialization: doctor.specialization, patientName: patientName.trim(), email: email.trim(), phone: phone.trim(), date, time, createdAt: now.toISOString() };
}

export function persistBooking(storage, currentBookings, booking) {
  const next = [booking, ...currentBookings];
  storage.setItem(STORAGE_KEYS.bookings, JSON.stringify(next));
  return next;
}

export function readStoredBookings(storage) {
  try { return JSON.parse(storage.getItem(STORAGE_KEYS.bookings) || '[]'); } catch { return []; }
}

export function readStoredSession(storage) {
  try { return JSON.parse(storage.getItem(STORAGE_KEYS.session) || 'null'); } catch { return null; }
}

export function readStoredAccounts(storage) {
  try { return JSON.parse(storage.getItem(STORAGE_KEYS.accounts) || '[]'); } catch { return []; }
}

export function createDemoAccount(storage, name, email, now = new Date()) {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();
  if (cleanName.length < 2) throw new Error('Enter your name to create a demo account.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error('Enter a valid email address to continue.');
  const accounts = readStoredAccounts(storage);
  if (accounts.some((account) => account.email.toLowerCase() === cleanEmail)) throw new Error('A demo account already exists for this email. Sign in instead.');
  const account = { id: `demo-account-${Date.now()}`, name: cleanName, email: cleanEmail, createdAt: now.toISOString(), demo: true };
  storage.setItem(STORAGE_KEYS.accounts, JSON.stringify([...accounts, account]));
  return account;
}

export function saveDemoSession(storage, email, now = new Date()) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) throw new Error('Enter a valid email address to continue.');
  const normalizedEmail = email.trim().toLowerCase();
  const account = readStoredAccounts(storage).find((item) => item.email.toLowerCase() === normalizedEmail);
  const session = { email: normalizedEmail, name: account?.name || '', signedInAt: now.toISOString(), demo: true };
  storage.setItem(STORAGE_KEYS.session, JSON.stringify(session));
  return session;
}
