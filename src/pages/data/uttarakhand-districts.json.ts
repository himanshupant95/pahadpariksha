import { PLAIN, LICENSE } from '../../lib/district-data';
export const GET = () => new Response(JSON.stringify({
  name: 'Uttarakhand districts: key facts', license: LICENSE, attribution: 'Pahad Pariksha (https://pahadpariksha.in/gk/uttarakhand-district-data/)',
  sources: ['Census of India 2011 (final population totals)', 'District websites of the Government of Uttarakhand'], districts: PLAIN,
}, null, 2), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
