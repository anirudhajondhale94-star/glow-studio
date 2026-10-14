/* Editable illustrative menu. Prices are INR starting estimates, not live offers.
   IDs connect the menu, category links and booking options. Keep them unique. */
const SERVICE_CATEGORIES = [
  { id: 'women', name: "Women's Hair", description: 'A fresh cut, a new colour, a little more you.', services: [
    { id: 'women-cut', name: "Women's haircut and styling", price: 1200, description: 'A considered cut and a finish tailored to your style.' },
    { id: 'blow-dry', name: 'Hair wash and blow-dry', price: 800, description: 'A refreshing wash, with your choice of styled finish.' },
    { id: 'hair-spa', name: 'Hair spa', price: 1800, description: 'A nourishing hair care ritual for a softer-feeling finish.' },
    { id: 'root-touch-up', name: 'Root touch-up', price: 2500, description: 'Refresh regrowth with a shade selected in consultation.' },
    { id: 'global-colour', name: 'Global hair colour', price: 4000, description: 'An all-over colour refresh, planned around your hair.' },
    { id: 'balayage', name: 'Highlights / balayage', price: 4500, description: 'Considered dimension and placement, from subtle to expressive.' },
    { id: 'keratin', name: 'Keratin / smoothing treatment', price: 6000, consultation: true, description: 'Consultation first to discuss suitability, products and care.' }
  ]},
  { id: 'men', name: "Men's Grooming", description: 'Sharp details. An effortless everyday finish.', services: [
    { id: 'men-cut', name: "Men's haircut", price: 800, description: 'A tailored cut that works with your hair and routine.' },
    { id: 'beard', name: 'Beard trim / styling', price: 400, description: 'Shape, definition and a neatly considered finish.' },
    { id: 'men-wash', name: 'Hair wash and styling', price: 500, description: 'A clean start and a style for your day.' },
    { id: 'head-massage', name: 'Head massage', price: 800, description: 'A simple moment to pause and unwind.' },
    { id: 'men-facial', name: "Men's facial / skin cleanup", price: 1200, description: 'Cleansing and skin care chosen for your preferences.' }
  ]},
  { id: 'skin', name: 'Skin, Facials & Cleanup', description: 'Slow down with a little care for your skin.', services: [
    { id: 'cleanup', name: 'Express cleanup', price: 900, description: 'A straightforward cleanse and a fresh-feeling finish.' },
    { id: 'classic-facial', name: 'Classic facial', price: 1500, description: 'Cleansing, gentle exfoliation and a finishing mask.' },
    { id: 'hydrating-facial', name: 'Hydrating facial', price: 2500, description: 'A moisture-focused facial ritual for a cared-for feel.' },
    { id: 'premium-facial', name: 'Premium facial ritual', price: 4000, description: 'An extended skin care ritual with products discussed beforehand.' },
    { id: 'detan', name: 'Face detan', price: 800, description: 'A cosmetic salon care service; discuss skin suitability first.' }
  ]},
  { id: 'waxing', name: 'Waxing & Threading', description: 'Simple essentials, with attention to the details.', services: [
    { id: 'eyebrows', name: 'Eyebrow threading', price: 150, description: 'Tidy shaping guided by your natural brows.' },
    { id: 'upper-lip', name: 'Upper lip threading', price: 100, description: 'Precise threading for the upper lip area.' },
    { id: 'arms', name: 'Full-arm waxing', price: 900, description: 'Full-arm hair removal with aftercare guidance.' },
    { id: 'legs', name: 'Full-leg waxing', price: 1200, description: 'Full-leg hair removal with products discussed first.' },
    { id: 'underarms', name: 'Underarm waxing', price: 350, description: 'A focused waxing service for the underarm area.' },
    { id: 'rica', name: 'Rica / premium waxing', description: 'Product choice and quote depend on the body area.', priceLabel: 'By body area' }
  ]},
  { id: 'nails', name: 'Nails, Manicure & Pedicure', description: 'The finishing touches, beautifully considered.', services: [
    { id: 'express-manicure', name: 'Express manicure', price: 900, description: 'A simple nail tidy and a polished finish.' },
    { id: 'classic-manicure', name: 'Classic manicure', price: 1500, description: 'Nail shaping, cuticle care and your choice of polish.' },
    { id: 'express-pedicure', name: 'Express pedicure', price: 900, description: 'A quick refresh for neatly finished toes.' },
    { id: 'classic-pedicure', name: 'Classic pedicure', price: 1800, description: 'A relaxing soak, nail care and polish.' },
    { id: 'gel', name: 'Gel polish', price: 1200, description: 'Prepared nails and a gel colour of your choice.' },
    { id: 'extensions', name: 'Nail extensions', price: 2500, description: 'Length and shape designed around your preferences.' }
  ]},
  { id: 'makeup', name: 'Makeup & Bridal', description: 'Celebrate beautifully, in a way that feels like you.', services: [
    { id: 'party-makeup', name: 'Party makeup', price: 3500, description: 'An occasion look, from softly polished to expressive.' },
    { id: 'engagement-makeup', name: 'Engagement makeup', price: 6000, description: 'A considered look for your celebration.' },
    { id: 'bridal-makeup', name: 'Bridal makeup', price: 12000, consultation: true, description: 'A personal consultation to plan your wedding-day look.' },
    { id: 'bridal-hair', name: 'Bridal hair styling', price: 2500, description: 'Wedding-day hair styling guided by your vision.' },
    { id: 'occasion', name: 'Occasion styling', priceLabel: 'By consultation', description: 'Talk through your event, outfit and preferred look.' }
  ]}
];
const CONSULTATION_SERVICE = { id: 'consultation', name: 'Help me choose — consultation' };
const ALL_SERVICES = [...SERVICE_CATEGORIES.flatMap(category => category.services), CONSULTATION_SERVICE];

function priceText(service) {
  return service.price ? `From ₹${service.price.toLocaleString('en-IN')}` : service.priceLabel;
}
function indiaDateToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = type => parts.find(item => item.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}
function appointmentMessage({ name, service, date, time }) {
  const formattedDate = new Date(`${date}T12:00:00+05:30`).toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric' });
  return `Hello Glow Studio, I’d like to request an appointment.\n\nName: ${name.trim()}\nService: ${service}\nDate: ${formattedDate}\nTime: ${time} IST\n\nPlease confirm availability. Thank you!`;
}

// Preferences are instants in India, independent of the customer's device timezone.
// Reject impossible dates too; never treat these options as live salon availability.
function appointmentInstant(date, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return NaN;
  const instant = new Date(`${date}T${time}:00+05:30`);
  if (!Number.isFinite(instant.getTime()) || indiaDateToday(instant) !== date) return NaN;
  return instant.getTime();
}
function preferredTimeLabel(time) {
  const hour = Number(time.slice(0, 2));
  return `${hour % 12 || 12}:${time.slice(3)} ${hour < 12 ? 'AM' : 'PM'}`;
}
