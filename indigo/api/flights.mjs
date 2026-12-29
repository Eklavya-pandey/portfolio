// The public version of the live feed, for Vercel. Its cache answers everyone for five minutes, so visitors do not use up the 500 requests a day.
import { adsbLol } from '../feed.mjs';
export default async function handler(req, res) {
  try { const body = await adsbLol(); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=60, stale-if-error=3600'); res.status(200).json(body); }
  catch (e) { console.warn('[live map]', e.message); res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60'); res.status(503).json({ error: 'The flight data service is not answering.' }); }
}
