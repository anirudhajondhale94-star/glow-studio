// Dependency-free code checks. DOM harness tests logic, not browser rendering.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/style.css'), 'utf8');
const services = fs.readFileSync(path.join(root, 'js/services.js'), 'utf8');
const script = fs.readFileSync(path.join(root, 'js/script.js'), 'utf8');
let checks = 0;
function check(name, run) { run(); checks++; console.log(`PASS ${name}`); }
class Node {
  constructor(tag = 'text', text = '') { this.tagName = tag; this.children = []; this.attrs = {}; this.dataset = {}; this.listeners = {}; this._text = text; this._value = ''; this.hidden = false; this.disabled = false; this.validityMessage = ''; this.open = false; }
  get id() { return this.attrs.id || ''; } set id(value) { this.attrs.id = value; }
  get alt() { return this.attrs.alt || ''; } set alt(value) { this.attrs.alt = value; }
  get className() { return this.attrs.class || ''; } set className(value) { this.attrs.class = value; }
  get classList() { const self = this; return { contains: c => self.className.split(' ').includes(c), add: c => { if (!self.className.split(' ').includes(c)) self.className = `${self.className} ${c}`.trim(); }, remove: c => { self.className = self.className.split(' ').filter(x => x !== c).join(' '); }, toggle: c => { const found = self.className.split(' ').includes(c); found ? self.classList.remove(c) : self.classList.add(c); return !found; } }; }
  set textContent(text) { this._text = String(text); this.children = []; } get textContent() { return this._text + this.children.map(c => c.textContent).join(''); }
  set value(value) { this._value = String(value); } get value() { return this._value; }
  get options() { return this.querySelectorAll('option'); }
  append(...nodes) { nodes.forEach(n => { n.parent = this; this.children.push(n); }); }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  getAttribute(key) { return this.attrs[key] ?? null; }
  removeAttribute(key) { delete this.attrs[key]; if (key === 'href') delete this.href; }
  matches(selector) { if (selector[0] === '#') return this.id === selector.slice(1); if (selector[0] === '.') return this.classList.contains(selector.slice(1)); if (selector[0] === '[') { const key = selector.slice(1, -1); return key.startsWith('data-') ? key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) in this.dataset : key in this.attrs; } return this.tagName === selector; }
  querySelectorAll(selector) { return this.children.flatMap(c => [...(c.matches(selector) ? [c] : []), ...c.querySelectorAll(selector)]); }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  closest(selector) { return this.matches(selector) ? this : this.parent?.closest(selector) || null; }
  addEventListener(type, handler) { (this.listeners[type] ||= []).push(handler); }
  emit(type, extra = {}) { const event = { target: this, preventDefault() {}, ...extra }; (this.listeners[type] || []).forEach(handler => handler(event)); }
  focus() { document.activeElement = this; }
  getClientRects() { return this.hidden ? [] : [{}]; }
  getBoundingClientRect() { return { left: 0, top: 0, right: 550, bottom: 600 }; }
  setCustomValidity(message) { this.validityMessage = message; }
  reportValidity() { return !this.querySelectorAll('input').concat(this.querySelectorAll('select')).some(n => n.validityMessage); }
  showModal() { this.open = true; }
  close() { this.open = false; this.emit('close'); }
  reset() { this.querySelectorAll('input').concat(this.querySelectorAll('select')).forEach(n => { n.value = ''; }); }
  select() { this.selected = true; }
}
const document = new Node('document');
document.createElement = tag => new Node(tag);
document.createTextNode = text => new Node('text', text);
document.getElementById = id => document.querySelector(`#${id}`);
// Only parse this project's HTML; no dependency or network access is needed.
const stack = [document];
const voidTags = new Set(['meta', 'link', 'img', 'input', 'br']);
for (const match of html.matchAll(/<\/?[a-zA-Z][^>]*>|[^<]+/g)) {
  const token = match[0];
  if (token.startsWith('</')) { stack.pop(); continue; }
  if (token.startsWith('<')) {
    const tag = token.match(/^<([\w-]+)/)[1];
    const node = new Node(tag);
    for (const attribute of token.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) {
      const key = attribute[1]; if (key === tag) continue;
      const value = attribute[2] || '';
      node.attrs[key] = value;
      if (key.startsWith('data-')) node.dataset[key.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = value;
      if (key === 'hidden') node.hidden = true;
      if (key === 'value') node.value = value;
    }
    stack.at(-1).append(node);
    if (!voidTags.has(tag)) stack.push(node);
  } else stack.at(-1).append(new Node('text', token));
}
document.body = document.querySelector('body');
let popupBlocked = false;
let lastPopup;
let openCount = 0;
const timers = [];
const media = { matches: false, addEventListener() {} };
const window = { matchMedia: () => media, setTimeout: cb => timers.push(cb), open: () => { openCount++; lastPopup = popupBlocked ? null : { opener: window, location: {} }; return lastPopup; } };
const context = vm.createContext({ document, window, navigator: { clipboard: { writeText: async () => {} } }, Date, Intl, console });
const run = text => vm.runInContext(text, context);
run(services);
run(script);
const get = selector => document.querySelector(selector);
check('Scripts initialise and generate six accessible categories', () => { assert.equal(document.querySelectorAll('[data-category]').length, 6); assert.equal(document.querySelectorAll('.service-panel').length, 6); });
check('34 requested services have unique IDs and identical booking options', () => { assert.equal(run('ALL_SERVICES.length'), 35); const ids = run('ALL_SERVICES.map(s => s.id)'); assert.equal(new Set(ids).size, 35); assert.equal(get('#booking-service').options.length, 36); for (const option of get('#booking-service').options.filter(o => o.value)) assert.equal(option.textContent, run(`ALL_SERVICES.find(s => s.id === ${JSON.stringify(option.value)}).name`)); });
check('All supplied starting prices and consultation labels', () => { assert.equal(run('SERVICE_CATEGORIES.map(c => c.services.map(s => s.price || 0).join(",")).join(";")'), '1200,800,1800,2500,4000,4500,6000;800,400,500,800,1200;900,1500,2500,4000,800;150,100,900,1200,350,0;900,1500,900,1800,1200,2500;3500,6000,12000,2500,0'); assert.equal(run('priceText(ALL_SERVICES.find(s => s.id === "bridal-makeup"))'), 'From ₹12,000'); assert.equal(run('priceText(ALL_SERVICES.find(s => s.id === "rica"))'), 'By body area'); });
check('Every category switches to exactly one matching panel', () => { for (const tab of document.querySelectorAll('[data-category]')) { tab.emit('click'); assert.equal(document.querySelectorAll('.service-panel').filter(p => !p.hidden).length, 1); assert.equal(document.getElementById(tab.getAttribute('aria-controls')).hidden, false); assert.equal(tab.getAttribute('aria-selected'), 'true'); } });
check('Tabs support arrows, Home and End with focus', () => { const tabs = document.querySelectorAll('[data-category]'); tabs[0].emit('keydown', {key:'End'}); assert.equal(document.activeElement, tabs[5]); tabs[5].emit('keydown', {key:'ArrowRight'}); assert.equal(document.activeElement, tabs[0]); tabs[0].emit('keydown', {key:'Home'}); assert.equal(document.activeElement, tabs[0]); });
check('Signature and occasion links select their menu category', () => { for (const link of document.querySelectorAll('[data-menu-category]')) { link.emit('click'); assert.equal(document.getElementById(`panel-${link.dataset.menuCategory}`).hidden, false); } });
check('Mobile menu toggles aria-expanded and closes via link or Escape', () => { get('.menu-toggle').emit('click'); assert.equal(get('.menu-toggle').getAttribute('aria-expanded'), 'true'); get('#navigation').querySelector('a').emit('click'); assert.equal(get('.menu-toggle').getAttribute('aria-expanded'), 'false'); get('.menu-toggle').emit('click'); document.emit('keydown', {key:'Escape'}); assert.equal(get('.menu-toggle').getAttribute('aria-expanded'), 'false'); });
check('Every booking button opens a dialog and preselects its service', () => { for (const button of document.querySelectorAll('[data-book]')) { button.emit('click'); assert.equal(get('#booking-dialog').open, true); assert.equal(get('#booking-service').value, button.dataset.service || ''); get('#booking-dialog').close(); assert.equal(document.body.classList.contains('modal-open'), false); } });
check('India date boundary uses IST independent of host timezone', () => { assert.equal(run('indiaDateToday(new Date("2026-10-13T18:29:00Z"))'), '2026-10-13'); assert.equal(run('indiaDateToday(new Date("2026-10-13T18:30:00Z"))'), '2026-10-14'); });
get('[data-book]').emit('click');
const form = get('#booking-form');
const service = get('#booking-service');
const name = get('#customer-name');
const date = get('#booking-date');
const time = get('#booking-time');
// Simulate browser option values, which are text when no value attribute is set.
for (const option of time.options) if (!('value' in option.attrs)) option.value = option.textContent;
check('Empty or invalid service cannot open WhatsApp', () => { form.emit('submit'); assert.equal(document.activeElement, service); assert.equal(openCount, 0); service.value = 'invalid-id'; form.emit('submit'); assert.equal(openCount, 0); });
check('Whitespace-only name is rejected', () => { service.value = 'hair-spa'; name.value = '   '; form.emit('submit'); assert.equal(document.activeElement, name); assert.equal(openCount, 0); });
check('Missing and past dates are rejected', () => { name.value = 'Riya'; form.emit('submit'); assert.equal(document.activeElement, date); date.value = '2020-01-01'; form.emit('submit'); assert.equal(openCount, 0); assert.match(get('#form-error').textContent, /future/); });
check('Time is required; preferences are not live availability', () => { date.value = '2099-10-18'; time.value = ''; form.emit('submit'); assert.equal(document.activeElement, time); assert.equal(openCount, 0); });
check('Exact short message and Unicode-safe WhatsApp URL encoding', () => { name.value = ' Riya & Asha '; time.value = '15:00'; form.emit('submit'); const url = new URL(get('#send-whatsapp').href); assert.equal(url.hostname, 'wa.me'); assert.equal(url.pathname, '/918208128263'); assert.equal(url.searchParams.get('text'), "Hello Glow Studio, I’d like to request an appointment.\n\nName: Riya & Asha\nService: Hair spa\nDate: 18 Oct 2099\nTime: 3:00 PM IST\n\nPlease confirm availability. Thank you!"); assert.equal(new URL(lastPopup.location.href).href, url.href); assert.equal(lastPopup.opener, null); assert.equal(get('#booking-result').hidden, false); });
check('Rapid duplicate submit is blocked', () => { form.emit('submit'); assert.equal(openCount, 1); timers.splice(0).forEach(cb => cb()); assert.equal(get('#submit-booking').disabled, false); });
check('Blocked popup leaves a usable prepared-message fallback', () => { popupBlocked = true; form.emit('submit'); assert.equal(get('#booking-result').hidden, false); assert.match(get('#booking-status').textContent, /blocked/); assert.match(get('#send-whatsapp').href, /^https:\/\/wa.me\/918208128263\?text=/); timers.splice(0).forEach(cb => cb()); });
check('Editing clears stale message, and closing clears personal input', () => { form.emit('input'); assert.equal(get('#booking-result').hidden, true); assert.equal(get('#booking-message').value, ''); get('#booking-dialog').close(); assert.equal(name.value, ''); });
check('All gallery previews open correct image and close with restored focus', () => { for (const button of document.querySelectorAll('[data-image]')) { button.emit('click'); assert.equal(get('#gallery-dialog').open, true); assert.equal(get('#lightbox-image').src, button.dataset.image); assert.equal(get('#lightbox-image').alt, button.querySelector('img').attrs.alt); assert.match(get('#lightbox-caption').textContent, button.dataset.imageKind === 'design' ? /Stock interior design study/ : /Stock photograph/); get('#gallery-dialog').querySelector('[data-close]').emit('click'); assert.equal(get('#gallery-dialog').open, false); assert.equal(document.activeElement, button); } });
check('Contact email and phone are configured correctly', () => { for (const link of document.querySelectorAll('[data-email]')) assert.equal(link.href, 'mailto:anirudhajondhale94@gmail.com'); assert.equal(get('[data-phone]').href, 'tel:+918208128263'); });
check('All local asset paths and internal links resolve', () => { for (const match of html.matchAll(/(?:src|href|data-image)="([^"]+)"/g)) { const ref = match[1]; if (ref.startsWith('#')) assert.ok(get(ref), ref); else if (!/^(https?:|mailto:|tel:)/.test(ref)) assert.ok(fs.existsSync(path.join(root, ref)), ref); } });
check('UTF-8 text, unique HTML IDs, alt text and one h1', () => { for (const text of [html, css, services, script]) assert.doesNotMatch(text, /\uFFFD|â€|â‚|Ã—|Â·/); const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]); assert.equal(new Set(ids).size, ids.length); assert.equal(document.querySelectorAll('h1').length, 1); for (const img of document.querySelectorAll('img')) assert.ok('alt' in img.attrs); });
check('Demo disclosure, public discovery metadata, no fabricated address or map, reduced motion', () => { assert.match(html, /name="robots" content="index, follow"/); assert.match(html, /Indicative demo prices in INR/); assert.doesNotMatch(html, /Willow Lane|Bengaluru|<iframe/); assert.match(css, /prefers-reduced-motion:reduce/); assert.match(css, /animation:none!important;\s*transition:none!important/); assert.match(html, /Personal demonstration contact/); assert.match(html, /property="og:title"/); });
console.log(`\n${checks} code checks passed. Browser layout, native dialog Escape/focus trapping, actual clipboard and device WhatsApp handoff require manual verification.`);
check('Same-day elapsed time is rejected and later time remains valid', () => {
  service.value='hair-spa'; name.value='Riya'; date.value='2026-10-14'; time.value='10:00';
  assert.equal(run('validateBooking(new Date("2026-10-14T05:30:01Z"))'),false);
  assert.match(get('#form-error').textContent,/passed in India/);
  assert.equal(time.options.find(o=>o.value==='10:00').disabled,true);
  time.value='12:00'; assert.equal(run('validateBooking(new Date("2026-10-14T05:30:01Z"))'),true);
  date.value='2026-10-15';run('refreshBookingClock(new Date("2026-10-14T05:30:01Z"))');assert.equal(time.options.find(o=>o.value==='10:00').disabled,false);
});
check('IST midnight rolls min date and stale time choices forward',()=>{
  date.value='2026-10-14';time.value='18:00';run('refreshBookingClock(new Date("2026-10-14T18:29:59Z"))');assert.equal(date.min,'2026-10-14');
  run('refreshBookingClock(new Date("2026-10-14T18:30:00Z"))');assert.equal(date.min,'2026-10-15');assert.equal(time.options.filter(o=>o.value&&!o.disabled).length,0);
  assert.equal(run('appointmentInstant("2026-10-15","10:00")'),Date.parse('2026-10-15T04:30:00Z'));
  assert.ok(Number.isNaN(run('appointmentInstant("2026-02-30","10:00")')));
});
check('Gallery navigation wraps, arrows work, and error status is recoverable',()=>{
 const items=document.querySelectorAll('[data-image]');items[0].emit('click');get('#lightbox-previous').emit('click');assert.equal(get('#lightbox-image').src,items.at(-1).dataset.image);
 get('#gallery-dialog').emit('keydown',{key:'ArrowRight'});assert.equal(get('#lightbox-count').textContent,`1 / ${items.length}`);
 get('#lightbox-image').emit('error');assert.match(get('#lightbox-status').textContent,/could not load/);get('#lightbox-image').emit('load');assert.equal(get('#lightbox-status').hidden,true);get('#gallery-dialog').close();
});
check('All original category/service data is unchanged',()=>{const original=vm.createContext({Intl,Date});vm.runInContext(fs.readFileSync(path.join(root,'recovery/pre-final-redesign/js/services.js'),'utf8'),original);assert.equal(run('JSON.stringify(SERVICE_CATEGORIES)'),vm.runInContext('JSON.stringify(SERVICE_CATEGORIES)',original));});
console.log(`${checks} total code checks passed.`);
