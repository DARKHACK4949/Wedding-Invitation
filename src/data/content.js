// Everything a non-developer may want to change lives in this one file.
// Venues, timings and family names below are sample details for now.

export const SITE = {
  // Countdown target: the wedding ceremony, in India time.
  weddingAt: '2027-01-31T11:00:00+05:30',
  hashtag: '#PrabhKiAarzoo',
  rsvpBy: '10 January 2027',
  // Paste the Google Apps Script web-app URL here (see docs/RSVP-SETUP.md).
  // Leave empty and replies are only kept on the guest's own device.
  rsvpEndpoint: '',
  rsvpStorageKey: 'pa-rsvp-v1',
};

const maps = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
// Google Calendar wants UTC; India is UTC+5:30.
const cal = (title, startUtc, endUtc, place) =>
  `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Prabhsimran & Aarzoo: ${title}`)}&dates=${startUtc}/${endUtc}&location=${encodeURIComponent(place)}`;

export const FUNCTIONS = [
  {
    id: 'mehendi', name: 'Mehendi', day: 'Friday', date: 29, month: 'Jan', time: '4:00 PM onwards',
    venue: 'Garg Residence', area: 'Sector 8, Chandigarh',
    art: 'art/fn-mehendi.webp', tone: 'sage',
    dress: { label: 'Greens and florals', swatches: [['#7C8F62', 'Leaf'], ['#CFDCC4', 'Mint'], ['#E3A33B', 'Marigold'], ['#EBCFC7', 'Blush']] },
    note: 'Henna, chaat and plenty of dholki songs.',
    calendar: ['20270129T103000Z', '20270129T163000Z'],
  },
  {
    id: 'haldi', name: 'Haldi', day: 'Saturday', date: 30, month: 'Jan', time: '10:00 AM',
    venue: 'Singh Residence', area: 'Sector 21, Chandigarh',
    art: 'art/fn-haldi.webp', tone: 'gold',
    dress: { label: 'Yellows and whites', swatches: [['#F2C94C', 'Haldi'], ['#F6E7B8', 'Butter'], ['#FBF6EC', 'White'], ['#E3A33B', 'Marigold']] },
    note: 'Wear something you do not mind getting a little yellow.',
    calendar: ['20270130T043000Z', '20270130T073000Z'],
  },
  {
    id: 'sangeet', name: 'Sangeet', day: 'Saturday', date: 30, month: 'Jan', time: '7:30 PM',
    venue: 'The Royal Pavilion', area: 'Sector 17, Chandigarh',
    art: 'art/fn-sangeet.webp', tone: 'wine',
    dress: { label: 'Bright and festive', swatches: [['#B0305A', 'Rani'], ['#2E5E8C', 'Royal'], ['#E3A33B', 'Marigold'], ['#D8BD84', 'Gold']] },
    note: 'Both families have been rehearsing. You have been warned.',
    calendar: ['20270130T140000Z', '20270130T183000Z'],
  },
  {
    id: 'wedding', name: 'Wedding', day: 'Sunday', date: 31, month: 'Jan', time: '9:30 AM',
    venue: 'Sheesh Mahal Gardens', area: 'Sector 9, Chandigarh',
    art: 'art/ev-mandap.webp', tone: 'ivory',
    schedule: [['9:30 AM', 'Baraat arrives and Milni'], ['11:00 AM', 'Wedding ceremony'], ['1:30 PM', 'Lunch'], ['4:00 PM', 'Doli']],
    dress: { label: 'Pastel traditional', swatches: [['#CFDCC4', 'Mint'], ['#EBCFC7', 'Blush'], ['#DCD0E3', 'Lilac'], ['#E8D6AB', 'Champagne']] },
    calendar: ['20270131T040000Z', '20270131T113000Z'],
  },
  {
    id: 'reception', name: 'Reception', day: 'Monday', date: 1, month: 'Feb', time: '7:30 PM',
    venue: 'The Orchid Ballroom', area: 'Sector 35, Chandigarh',
    art: 'art/ev-reception.webp', tone: 'night',
    schedule: [['7:30 PM', 'Welcome drinks'], ['8:30 PM', "The couple's entry"], ['9:00 PM', 'Dinner and dancing']],
    dress: { label: 'Evening glam', swatches: [['#8A3349', 'Wine'], ['#5C6B4E', 'Sage'], ['#D8BD84', 'Gold'], ['#2B2427', 'Midnight']] },
    calendar: ['20270201T140000Z', '20270201T183000Z'],
  },
].map((f) => ({ ...f, maps: maps(`${f.venue} ${f.area}`), calendarUrl: cal(f.name, f.calendar[0], f.calendar[1], `${f.venue}, ${f.area}`) }));

export const NOTES = [
  { art: 'art/ic-food.webp', title: 'Come hungry', text: 'The dessert counter is taking this wedding very seriously.' },
  { art: 'art/ic-dhol.webp', title: 'Dancing shoes, please', text: 'Heels optional. Bhangra energy mandatory.' },
  { art: 'art/ic-time.webp', title: 'Be on time', text: 'Yes, even Indian Standard Time counts. Mostly.' },
  { art: 'art/ic-cam.webp', title: 'Share the love', text: 'Tag your photos with', tag: true },
];

export const SIDES = {
  g: 'Welcome, baraati! Warm up those shoulders. The bhangra begins the moment the dhol does.',
  b: 'Welcome, ladkiwale! The joota chupai committee meets at the mandap. Negotiations will be fierce.',
  x: 'A true diplomat. Double the blessings, double the dessert, and no sides taken.',
};
