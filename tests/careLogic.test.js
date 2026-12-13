import test from 'node:test';
import assert from 'node:assert/strict';
import { createDemoAccount, createDemoBooking, filterSampleDoctors, getDepartmentGuidance, persistBooking, readStoredAccounts, readStoredBookings, sampleDoctors, saveDemoSession, STORAGE_KEYS } from '../src/careLogic.js';

class MemoryStorage {
  data = new Map();
  getItem(key) { return this.data.has(key) ? this.data.get(key) : null; }
  setItem(key, value) { this.data.set(key, String(value)); }
  removeItem(key) { this.data.delete(key); }
}

test('symptom guidance suggests a department without diagnosing', () => {
  const skin = getDepartmentGuidance('I have a recurring rash');
  assert.equal(skin.department, 'Dermatology');
  assert.equal(skin.urgent, false);
  assert.doesNotMatch(skin.note, /diagnos|prescrib|medication/i);
  assert.equal(getDepartmentGuidance('Not sure which doctor I need').department, 'General Medicine');
});

test('urgent symptom terms direct people to 112', () => {
  const result = getDepartmentGuidance('I have shortness of breath');
  assert.equal(result.urgent, true);
  assert.equal(result.department, 'Emergency services');
  assert.match(result.note, /112/);
});

test('sample doctor directory filters by text, location, and specialty', () => {
  assert.equal(filterSampleDoctors(sampleDoctors, 'chennai').length, 1);
  assert.equal(filterSampleDoctors(sampleDoctors, '', 'Cardiology')[0].name, 'Dr. Arjun Mehta');
  assert.deepEqual(filterSampleDoctors(sampleDoctors, 'no-match'), []);
});

test('demo booking validates and includes sample provider details', () => {
  const booking = createDemoBooking({ doctorId: 'kavya-sharma', patientName: 'Test Patient', email: 'test@example.com', phone: '9876543210', date: '2027-01-05', time: '10:30 AM', id: 'demo-test-1', now: new Date('2026-12-13T06:00:00.000Z') });
  assert.equal(booking.doctorName, 'Dr. Kavya Sharma');
  assert.equal(booking.patientName, 'Test Patient');
  assert.throws(() => createDemoBooking({ doctorId: 'unknown', patientName: 'Test Patient', email: 'test@example.com', phone: '1234567', date: '2027-01-05', time: '10:30 AM' }), /sample doctors/);
  assert.throws(() => createDemoBooking({ doctorId: 'kavya-sharma', patientName: 'Test Patient', email: 'test@example.com', phone: '1234567', date: '2026-12-12', time: '10:30 AM', now: new Date('2026-12-13T06:00:00.000Z') }), /future date/);
});

test('demo bookings persist and can be read back from local storage', () => {
  const storage = new MemoryStorage();
  const booking = { id: 'demo-persist', doctorName: 'Dr. Kavya Sharma' };
  const saved = persistBooking(storage, [], booking);
  assert.deepEqual(saved, [booking]);
  assert.deepEqual(readStoredBookings(storage), [booking]);
  assert.equal(storage.getItem(STORAGE_KEYS.bookings) !== null, true);
});

test('demo sign-in validates email and stores a local session', () => {
  const storage = new MemoryStorage();
  const session = saveDemoSession(storage, 'person@example.com', new Date('2026-12-13T06:00:00.000Z'));
  assert.equal(session.email, 'person@example.com');
  assert.equal(session.demo, true);
  assert.throws(() => saveDemoSession(storage, 'not-an-email'), /valid email/);
  assert.equal(JSON.parse(storage.getItem(STORAGE_KEYS.session)).email, 'person@example.com');
});

test('demo sign-up stores a local account and rejects duplicate email', () => {
  const storage = new MemoryStorage();
  const account = createDemoAccount(storage, 'Demo Member', 'Member@example.com', new Date('2026-12-13T06:00:00.000Z'));
  assert.equal(account.name, 'Demo Member');
  assert.equal(account.email, 'member@example.com');
  assert.equal(readStoredAccounts(storage).length, 1);
  assert.throws(() => createDemoAccount(storage, 'Another Member', 'MEMBER@example.com'), /already exists/);
  assert.throws(() => createDemoAccount(storage, 'A', 'new@example.com'), /name/);
});

test('home navigation and feature actions are wired to functional panels', async () => {
  const { readFile } = await import('node:fs/promises');
  const source = await readFile(new URL('../src/App.jsx', import.meta.url), 'utf8');
  for (const panel of ['symptoms', 'doctors', 'booking', 'emergency', 'signin', 'signup', 'myBookings']) {
    assert.ok(source.includes(`activePanel === '${panel}'`) || source.includes(`openPanel('${panel}')`), `expected ${panel} interaction to be wired`);
  }
  for (const label of ['Get started', 'Explore your care options', 'How it helps', 'About', 'Resources', 'Sign in', 'Create a demo account']) assert.ok(source.includes(label), `expected visible navigation action: ${label}`);
  assert.ok((source.match(/href="#care"/g) || []).length >= 3, 'hero and header actions should lead to the care features');
  assert.match(source, /className="about-section" id="about"/);
  assert.match(source, /className="resources-section" id="resources"/);
});
