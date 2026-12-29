import { feed } from './feed.mjs';
const live = { name: 'live-flights', configureServer(s) { s.middlewares.use(feed); }, configurePreviewServer(s) { s.middlewares.use(feed); } };
// the folder can also be reached through a link; without this every file would load twice, under two addresses
export default { plugins: [live], resolve: { preserveSymlinks: true } };
