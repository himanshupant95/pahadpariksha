// ImageObject with licence fields (Google image licence metadata) for the downloadable maps and posters.
import { SITE } from '../data/site';
import { LICENSE } from './district-data';
export const imageLd = (file: string, name: string, caption: string, page: string, ext = 'png') => ({
  '@context': 'https://schema.org', '@type': 'ImageObject', name, caption, inLanguage: file.endsWith('-en') ? 'en' : 'hi-IN',
  contentUrl: `${SITE.url}/maps/kit/${file}.${ext}`, thumbnailUrl: `${SITE.url}/maps/kit/${file}-800.webp`, license: LICENSE,
  acquireLicensePage: SITE.url + '/resources/', creditText: SITE.nameEn, copyrightNotice: `© ${SITE.nameEn} (CC BY 4.0)`,
  creator: { '@type': 'Organization', name: SITE.nameEn, url: SITE.url + '/' }, isPartOf: SITE.url + page, isAccessibleForFree: true,
});
export const ld = (o: unknown) => JSON.stringify(o).replace(/</g, '\\u003c');
export const imgEmbed = (file: string, page: string, alt: string) => `<a href="${SITE.url}${page}"><img src="${SITE.url}/maps/kit/${file}.webp" alt="${alt}" width="1200" height="1698" style="max-width:100%;height:auto" loading="lazy"></a>\n<p>स्रोत: <a href="${SITE.url}${page}">पहाड़ परीक्षा</a> (CC BY 4.0)</p>`;
