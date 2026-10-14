/* Main business configuration. Replace personal demo contacts before launch.
   WhatsApp number: country code + phone, digits only (no + or spaces). */
const BUSINESS = {
  whatsappNumber: '918208128263',
  displayPhone: '+91 82081 28263',
  email: 'anirudhajondhale94@gmail.com',
  location: 'Pune-inspired salon concept',
  hours: ['Opening hours to be confirmed']
};
const $ = selector => document.querySelector(selector);
const menuButton = $('.menu-toggle');
const navigation = $('#navigation');
const mobileQuery = window.matchMedia('(max-width: 850px)');
// Header clearance follows real text size, including browser text enlargement.
if (window.ResizeObserver) {
  new window.ResizeObserver(entries => {
    document.documentElement.style.setProperty('--header-clearance', `${entries[0].target.getBoundingClientRect().height + 24}px`);
  }).observe($('.header'));
}
function closeMenu(returnFocus = false) {
  const wasOpen = navigation.classList.contains('open');
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  if (returnFocus && wasOpen) menuButton.focus();
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu()));
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(true); });
document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });
document.addEventListener('focusin', event => { if (!event.target.closest('.header')) closeMenu(); });
mobileQuery.addEventListener('change', () => { closeMenu(); $('#service-tabs').setAttribute('aria-orientation', mobileQuery.matches ? 'horizontal' : 'vertical'); });

/* Render all menu panels and booking options from services.js. Use textContent
   for editable text so a service or business value cannot inject markup. */
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
const serviceSelect = $('#booking-service');
SERVICE_CATEGORIES.forEach((category, index) => {
  const tab = element('button', '', '');
  tab.id = `tab-${category.id}`;
  tab.type = 'button';
  tab.dataset.category = category.id;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-selected', String(index === 0));
  tab.setAttribute('aria-controls', `panel-${category.id}`);
  tab.tabIndex = index === 0 ? 0 : -1;
  tab.append(element('span', '', String(index + 1).padStart(2, '0')), element('span', '', category.name));
  const arrow = element('span', '', '↗');
  arrow.setAttribute('aria-hidden', 'true');
  tab.append(arrow);
  $('#service-tabs').append(tab);
  const panel = element('div', 'service-panel');
  panel.id = `panel-${category.id}`;
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  panel.hidden = index !== 0;
  const heading = element('div', 'panel-heading');
  const headingCopy = element('div');
  headingCopy.append(element('h3', '', category.name), element('p', '', category.description));
  heading.append(headingCopy, element('span', 'panel-count', `${category.services.length} services`));
  panel.append(heading);
  const group = element('optgroup');
  group.label = category.name;
  category.services.forEach(service => {
    const row = element('div', 'service-row');
    const copy = element('div');
    copy.append(element('h4', '', service.name), element('p', '', service.description));
    const price = element('div', 'service-price', priceText(service));
    if (service.consultation) price.append(element('small', '', 'Consultation first'));
    const book = element('button', 'service-book', 'Request ↗');
    book.type = 'button';
    book.dataset.book = '';
    book.dataset.service = service.id;
    book.setAttribute('aria-label', `Request ${service.name}`);
    row.append(copy, price, book);
    panel.append(row);
    const option = element('option', '', service.name);
    option.value = service.id;
    group.append(option);
  });
  $('#service-panels').append(panel);
  serviceSelect.append(group);
});
const consultationOption = element('option', '', CONSULTATION_SERVICE.name);
consultationOption.value = CONSULTATION_SERVICE.id;
serviceSelect.append(consultationOption);
$('#service-tabs').setAttribute('aria-orientation', mobileQuery.matches ? 'horizontal' : 'vertical');
const tabs = [...document.querySelectorAll('[data-category]')];
function selectTab(tab, focus = false) {
  if (!tab) return;
  tabs.forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
  });
  if (focus) tab.focus({ preventScroll: true });
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
  });
});
document.querySelectorAll('[data-menu-category]').forEach(link => link.addEventListener('click', () => {
  selectTab(tabs.find(tab => tab.dataset.category === link.dataset.menuCategory));
}));
document.querySelectorAll('[data-email]').forEach(link => { link.textContent = BUSINESS.email; link.href = `mailto:${BUSINESS.email}`; });
document.querySelectorAll('[data-phone]').forEach(link => { link.textContent = BUSINESS.displayPhone; link.href = `tel:+${BUSINESS.whatsappNumber}`; });

const bookingDialog = $('#booking-dialog');
const galleryDialog = $('#gallery-dialog');
const form = $('#booking-form');
const dateInput = $('#booking-date');
const timeInput = $('#booking-time');
const nameInput = $('#customer-name');
const result = $('#booking-result');
const status = $('#booking-status');
const error = $('#form-error');
const messageField = $('#booking-message');
const sendLink = $('#send-whatsapp');
const submitButton = $('#submit-booking');
let submitting = false;
let submissionVersion = 0;
const openers = new WeakMap();
function resetResult() {
  result.hidden = true;
  status.textContent = '';
  messageField.value = '';
  sendLink.removeAttribute('href');
}
function resetValidation() {
  error.textContent = '';
  [nameInput, serviceSelect, dateInput, timeInput].forEach(field => { field.setCustomValidity(''); field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); });
}
function openDialog(dialog, opener) {
  openers.set(dialog, opener);
  dialog.showModal();
  document.body.classList.add('modal-open');
}
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (dialog === bookingDialog) { resetResult(); form.reset(); resetValidation(); updateServiceChoice(); submitting = false; submitButton.disabled = false; submissionVersion++; }
    const opener = openers.get(dialog);
    // A mobile navigation opener becomes hidden after opening; use the menu toggle.
    if (opener && opener.getClientRects().length) opener.focus({ preventScroll: true });
    else if (opener?.closest('#navigation') && mobileQuery.matches) menuButton.focus();
  });
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});
document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => {
  closeMenu();
  refreshBookingClock();
  resetResult();
  resetValidation();
  serviceSelect.value = button.dataset.service || '';
  updateServiceChoice();
  openDialog(bookingDialog, button);
  $('.dialog-scroll').scrollTop = 0;
  (serviceSelect.value ? nameInput : serviceSelect).focus();
}));
function updateServiceChoice() {
  // Native selects can shorten long values. Repeat the full selection as wrapping text.
  const service = ALL_SERVICES.find(item => item.id === serviceSelect.value);
  const note = $('#service-choice');
  note.hidden = !service;
  note.textContent = service ? service.name : '';
}
['input', 'change'].forEach(type => form.addEventListener(type, () => { resetResult(); resetValidation(); refreshBookingClock(); updateServiceChoice(); }));
function refreshBookingClock(now = new Date()) {
  dateInput.min = indiaDateToday(now);
  [...timeInput.options].forEach(option => {
    option.disabled = Boolean(option.value && dateInput.value && appointmentInstant(dateInput.value, option.value) < now.getTime());
  });
  // An open page may cross a selected time or IST midnight after preparing a draft.
  if (!result.hidden && appointmentInstant(dateInput.value, timeInput.value) < now.getTime()) resetResult();
}
refreshBookingClock();
window.setInterval?.(() => refreshBookingClock(), 15000);
window.addEventListener?.('focus', () => refreshBookingClock());
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshBookingClock(); });
function invalid(field, message) {
  field.setCustomValidity(message);
  field.setAttribute('aria-invalid', 'true');
  field.setAttribute('aria-describedby', 'form-error');
  error.textContent = message;
  field.focus();
  return false;
}
function validateBooking(now = new Date()) {
  resetValidation();
  refreshBookingClock(now);
  if (!ALL_SERVICES.some(service => service.id === serviceSelect.value)) return invalid(serviceSelect, 'Please select a service.');
  if (!nameInput.value.trim()) return invalid(nameInput, 'Please enter your name.');
  if (!dateInput.value) return invalid(dateInput, 'Please choose a preferred date.');
  if (dateInput.value < dateInput.min) return invalid(dateInput, 'Please choose today or a future date in India.');
  if (!timeInput.value || ![...timeInput.options].some(option => option.value && option.value === timeInput.value)) return invalid(timeInput, 'Please select a preferred time.');
  const instant = appointmentInstant(dateInput.value, timeInput.value);
  if (!Number.isFinite(instant)) return invalid(dateInput, 'Please choose a valid preferred date and time.');
  if (instant < now.getTime()) return invalid(timeInput, 'That time has passed in India. Please choose a later time or a future date.');
  return form.reportValidity();
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (submitting || !validateBooking()) return;
  if (!/^\d{8,15}$/.test(BUSINESS.whatsappNumber)) { error.textContent = 'WhatsApp is not configured. Please use the contact email.'; return; }
  const service = ALL_SERVICES.find(item => item.id === serviceSelect.value);
  messageField.value = appointmentMessage({ name: nameInput.value, service: service.name, date: dateInput.value, time: preferredTimeLabel(timeInput.value) });
  const url = `https://wa.me/${BUSINESS.whatsappNumber}?text=${encodeURIComponent(messageField.value)}`;
  sendLink.href = url;
  result.hidden = false;
  submitting = true;
  const version = ++submissionVersion;
  submitButton.disabled = true;
  // Open synchronously within the customer gesture; no copy step and no auto-send.
  // Set opener=null before navigation to isolate the external window while retaining
  // a window handle to detect blocking (the noopener feature returns null even on success).
  let popup;
  try {
    popup = window.open('about:blank', '_blank');
    if (popup) { popup.opener = null; popup.location.href = url; }
  } catch { popup = null; }
  status.textContent = popup
    ? 'Your request is ready in WhatsApp. Press Send there, then wait for the salon to confirm.'
    : 'Your browser blocked the new window. Use the link below to open your prepared request in WhatsApp.';
  sendLink.textContent = popup ? 'Open WhatsApp again ↗' : 'Open your request in WhatsApp ↗';
  sendLink.focus({ preventScroll: true });
  window.setTimeout(() => { if (version === submissionVersion) { submitting = false; submitButton.disabled = false; } }, 1600);
});
$('#copy-message').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(messageField.value);
    status.textContent = 'Request copied. Send it yourself in WhatsApp; your appointment still needs confirmation.';
  } catch {
    messageField.focus(); messageField.select();
    status.textContent = 'Message selected. Press Ctrl+C (Command+C on Mac), or use your phone’s copy action.';
  }
});
const galleryItems = [...document.querySelectorAll('[data-image]')];
const previewImage = $('#lightbox-image');
const previewStatus = $('#lightbox-status');
let galleryIndex = 0;
function showGalleryImage(index) {
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const button = galleryItems[galleryIndex];
  previewStatus.hidden = false;
  previewStatus.textContent = 'Loading photograph…';
  previewImage.dataset.loading = 'true';
  previewImage.alt = button.querySelector('img').alt;
  $('#lightbox-caption').textContent = `${button.dataset.caption} · Stock photograph`;
  $('#lightbox-count').textContent = `${galleryIndex + 1} / ${galleryItems.length}`;
  previewImage.src = button.dataset.image;
}
previewImage.addEventListener('load', () => { previewImage.dataset.loading = 'false'; previewStatus.hidden = true; });
previewImage.addEventListener('error', () => { previewStatus.hidden = false; previewStatus.textContent = 'This photograph could not load. Try the next image or close the preview.'; });
galleryItems.forEach((button, index) => button.addEventListener('click', () => { showGalleryImage(index); openDialog(galleryDialog, button); }));
$('#lightbox-previous').addEventListener('click', () => showGalleryImage(galleryIndex - 1));
$('#lightbox-next').addEventListener('click', () => showGalleryImage(galleryIndex + 1));
galleryDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); showGalleryImage(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1)); }
});
$('#year').textContent = new Date().getFullYear();
