// Everything that changes from week to week. Read on ggwpesports.com and book.ggwpesports.com on 30 December 2026.
// Lines with an "until" date take themselves off the page when that day is over.
export const PHONE = '917726974575';
export const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
export const EVENTS = [
  { days: '11–31', month: 'January 2027', until: '2027-01-31', kind: 'VCT Pacific Kickoff', name: 'VALORANT Watch Party', text: 'Matchdays start at 3:30 PM IST. Catch the opening season in Bangkok.', go: ['Register interest', wa('Hi GGWP! I’m interested in a live screening of VCT Pacific Kickoff at the café. Please let me know which matchday is confirmed.')] },
  { days: 'Mid', month: 'January 2027', until: '2027-01-31', kind: 'Next at GGWP', name: 'GGWP Tournament', text: 'Planned for mid-January 2027 in Udaipur. Exact dates, games and registration details are yet to be announced.', go: ['Follow for updates', 'https://www.instagram.com/ggwpudaipur/'] },
  { days: '21–24', month: 'January 2027', until: '2027-01-24', kind: 'BLAST Bounty playoffs', name: 'CS2 Watch Party', text: 'Four days of the season-opening playoffs in Malta. Match timings to be confirmed.', go: ['Register interest', wa('Hi GGWP! I’m interested in a live screening of CS2 BLAST Bounty playoffs at the café. Please let me know which matchday is confirmed.')] },
];
export const PRICES = [
  { name: 'GTA VI', rows: [['1 hour', '₹250'], ['5 hours pass', '₹1,000'], ['10 hours pass', '₹1,800']], notes: [{ until: '2026-12-31', text: 'New Year: ₹150 an hour per PS5 when you book ahead and pay per hour, 28 to 31 December, Monday to Friday, 9 AM to 1 PM.' }] },
  { name: 'Other PS5 games', rows: [['1 player', '₹120'], ['2 players', '₹200'], ['3 players', '₹300'], ['4 players', '₹400']], notes: [{ text: 'Prices are for one hour. Happy hours: Monday to Friday, 9 AM to 1 PM, 50% off.' }] },
];
export const now = x => !x.until || new Date(`${x.until}T23:59:59+05:30`) > new Date();
