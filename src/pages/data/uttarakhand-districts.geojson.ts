import { PLAIN } from '../../lib/district-data';
import geo from '../../data/uk-geo.json';
export const GET = () => new Response(JSON.stringify({
  type: 'FeatureCollection', name: 'uttarakhand-districts',
  attribution: 'Boundaries: Census of India 2011 via DataMeet (CC BY 4.0), simplified. Attributes: pahadpariksha.in (CC BY 4.0)',
  features: PLAIN.map((p) => ({ type: 'Feature', id: p.id, properties: p, geometry: (geo as any)[p.id] })),
}), { headers: { 'Content-Type': 'application/geo+json; charset=utf-8' } });
