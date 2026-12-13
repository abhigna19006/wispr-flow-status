import test from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { createServer } from 'vite';

test('MediBridge screens, forms, navigation, and local persistence work end to end', async () => {
  const browser = new Window({ url: 'http://localhost:5173/' });
  globalThis.window = browser;
  globalThis.document = browser.document;
  globalThis.localStorage = browser.localStorage;
  globalThis.HTMLElement = browser.HTMLElement;
  globalThis.Node = browser.Node;
  globalThis.Event = browser.Event;
  globalThis.FormData = browser.FormData;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(globalThis, 'navigator', { value: browser.navigator, configurable: true });
  globalThis.requestAnimationFrame = browser.requestAnimationFrame.bind(browser);
  globalThis.cancelAnimationFrame = browser.cancelAnimationFrame.bind(browser);
  document.body.innerHTML = '<div id="root"></div>';

  const vite = await createServer({ configFile: './vite.config.js', server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
  try {
    const [{ default: App }, React, ReactDOM] = await Promise.all([
      vite.ssrLoadModule('/src/App.jsx'), import('react'), import('react-dom/client'),
    ]);
    const { act } = React;
    let root = ReactDOM.createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(App)));

    const textOf = (element) => (element?.textContent || '').replace(/\s+/g, ' ').trim();
    const button = (label, scope = document) => {
      const dialog = scope === document ? document.querySelector('[role="dialog"]') : null;
      const inDialog = dialog && [...dialog.querySelectorAll('button')].find((item) => textOf(item).includes(label));
      return inDialog || [...scope.querySelectorAll('button')].find((item) => textOf(item).includes(label));
    };
    const click = async (label, scope = document) => {
      const target = button(label, scope);
      assert.ok(target, `button not found: ${label}`);
      await act(async () => target.click());
    };
    const setValue = async (element, value) => {
      assert.ok(element, 'input field should exist');
      await act(async () => {
        const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value');
        if (descriptor?.set) descriptor.set.call(element, value);
        else element.value = value;
        element.dispatchEvent(new browser.Event('input', { bubbles: true }));
        element.dispatchEvent(new browser.Event('change', { bubbles: true }));
      });
    };
    const close = async () => act(async () => document.querySelector('.panel-close').click());

    assert.match(textOf(document.querySelector('h1')), /Healthcare that\s*meets you/);
    assert.match(textOf(document.querySelector('.secondary-link[href="#care"]')), /See how it works/);
    assert.match(textOf(document.querySelector('a[href="#about"]')), /About/);
    assert.ok(document.querySelector('a.nav-text-button[href="#resources"]'));
    assert.equal(document.querySelector('.nav-cta')?.getAttribute('href'), '#care');
    assert.equal(document.querySelector('.hero-actions .primary-button')?.getAttribute('href'), '#care');
    assert.equal(document.querySelector('a.emergency-number')?.getAttribute('href'), 'tel:112');
    await act(async () => document.querySelector('.nav-cta').click());
    assert.equal(window.location.hash, '#care');
    await act(async () => document.querySelector('.hero-actions .primary-button').click());
    assert.equal(window.location.hash, '#care');
    await act(async () => document.querySelector('.main-nav a[href="#care"]').click());
    assert.equal(window.location.hash, '#care');
    await act(async () => document.querySelector('.main-nav a[href="#about"]').click());
    assert.equal(window.location.hash, '#about');
    assert.match(textOf(document.querySelector('#about .about-mission')), /goal is to help people/);
    assert.equal(document.querySelectorAll('#about .about-goals article').length, 3);

    await click('Explore symptom guidance');
    await setValue(document.querySelector('#symptom-input'), 'recurring skin rash');
    await click('Suggest a department');
    assert.match(textOf(document.querySelector('.guidance-result')), /Dermatology/);
    assert.doesNotMatch(textOf(document.querySelector('.guidance-result')), /diagnosis|prescription/i);
    await close();
    await act(async () => document.querySelector('.main-nav a[href="#resources"]').click());
    assert.equal(window.location.hash, '#resources');
    assert.match(textOf(document.querySelector('#resources')), /Call 112 for emergencies/);
    assert.match(textOf(document.querySelector('#resources')), /Bring clear notes/);
    assert.match(textOf(document.querySelector('#resources')), /Check provider details/);
    assert.match(document.querySelector('.official-resource')?.getAttribute('href'), /mha\.gov\.in/);
    await click('View emergency resources');
    assert.match(textOf(document.querySelector('.emergency-panel')), /112/);
    assert.match(textOf(document.querySelector('.emergency-steps')), /Call 112 now/);
    assert.equal(document.querySelector('.emergency-panel a[href="tel:112"]') !== null, true);
    await close();

    await click('Find your provider');
    assert.match(textOf(document.querySelector('.sample-banner')), /Sample directory/);
    assert.equal(document.querySelectorAll('.doctor-card').length, 6);
    await setValue(document.querySelector('[aria-label="Search sample doctors"]'), 'chennai');
    assert.equal(document.querySelectorAll('.doctor-card').length, 1);
    assert.match(textOf(document.querySelector('.doctor-card')), /Dr\. Neha Iyer/);
    await setValue(document.querySelector('[aria-label="Search sample doctors"]'), '');
    await setValue(document.querySelector('[aria-label="Filter by specialization"]'), 'Cardiology');
    assert.equal(document.querySelectorAll('.doctor-card').length, 1);
    assert.match(textOf(document.querySelector('.doctor-card')), /Dr\. Arjun Mehta/);
    await click('Demo book');
    assert.match(textOf(document.querySelector('[role="dialog"]')), /Book a demo appointment/);
    assert.equal(document.querySelector('[name="doctorId"]').value, 'arjun-mehta');
    await setValue(document.querySelector('[name="date"]'), '2027-01-05');
    await setValue(document.querySelector('[name="time"]'), '10:30 AM');
    await setValue(document.querySelector('[name="patientName"]'), 'Test Patient');
    await setValue(document.querySelector('[name="email"]'), 'patient@example.com');
    await setValue(document.querySelector('[name="phone"]'), '9876543210');
    await act(async () => document.querySelector('.booking-form').dispatchEvent(new browser.Event('submit', { bubbles: true, cancelable: true })));
    assert.match(textOf(document.querySelector('.booking-confirmation')), /Demo appointment confirmed/);
    assert.equal(JSON.parse(localStorage.getItem('medibridge-demo-bookings')).length, 1);
    await click('View my demo bookings');
    assert.match(textOf(document.querySelector('.saved-bookings')), /Test Patient/);
    await close();
    await act(async () => root.unmount());
    document.body.innerHTML = '<div id="root"></div>';
    root = ReactDOM.createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(App)));
    assert.equal(textOf(document.querySelector('.my-bookings-button span')), 'My bookings');
    assert.equal(textOf(document.querySelector('.my-bookings-button b')), '1');
    await click('My bookings');
    assert.match(textOf(document.querySelector('.saved-bookings')), /Test Patient/);
    await close();
    await click('Schedule a visit');
    assert.ok(document.querySelector('.booking-form'));
    assert.equal(document.querySelector('[name="doctorId"]').value, '');
    await close();

    await click('Sign in');
    await click('Create a demo account');
    await setValue(document.querySelector('#signup-name'), 'Demo Member');
    await setValue(document.querySelector('#signup-email'), 'member@example.com');
    await act(async () => document.querySelector('#signup-email').closest('form').dispatchEvent(new browser.Event('submit', { bubbles: true, cancelable: true })));
    assert.match(textOf(document.querySelector('.signed-in')), /member@example\.com/);
    assert.equal(JSON.parse(localStorage.getItem('medibridge-demo-accounts')).length, 1);
    await click('member@example.com');
    assert.match(textOf(document.querySelector('.account-card')), /Demo Member.*member@example\.com/);
    await click('Sign out');
    assert.ok(button('Sign in'));
    assert.equal(localStorage.getItem('medibridge-demo-session'), null);
    await click('Sign in');
    await setValue(document.querySelector('#signin-email'), 'member@example.com');
    await act(async () => document.querySelector('#signin-email').closest('form').dispatchEvent(new browser.Event('submit', { bubbles: true, cancelable: true })));
    assert.match(textOf(document.querySelector('.signed-in')), /member@example\.com/);
    await click('member@example.com');
    await click('Sign out');
    assert.equal(localStorage.getItem('medibridge-demo-session'), null);

    const { readFile } = await import('node:fs/promises');
    const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
    assert.match(styles, /@media\s*\(max-width:\s*620px\)/);
    assert.match(styles, /@media\s*\(max-width:\s*370px\)/);

    await act(async () => root.unmount());
    browser.happyDOM.abort();
  } finally {
    await vite.close();
  }
});
