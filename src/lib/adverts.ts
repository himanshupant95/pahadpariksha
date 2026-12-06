// Recruitment pages built from advertisement drafts (scripts/advert-draft.mjs → src/data/adverts/*.json).
// Only status "live" files are shown anywhere on the site; drafts wait for the owner's /publish on Telegram.
export interface Advert {
  status: 'draft' | 'live'; code: string; slug: string; pdf: string; noticeTitle: string; model?: string; drafted: string; publishedOn?: string;
  advt_no: string | null; commission: 'UKSSSC' | 'UKPSC'; title: string; short: string; published: string | null;
  posts: { post: string; department: string | null; vacancies: number | null; pay: string | null; age: string | null; qualification: string | null }[];
  total_vacancies: number | null;
  dates: { apply_start: string | null; apply_end: string | null; fee_end: string | null; correction_start: string | null; correction_end: string | null; exam: string | null; exam_tentative?: boolean };
  age: { min: number | null; max: number | null; as_on: string | null; relaxation: string | null } | null;
  fee: { category: string; amount: string }[]; qualification: string[]; selection: string[];
  pattern: { part: string; questions: number | null; marks: number | null; duration: string | null }[];
  negative_marking: string | null; syllabus: string[]; domicile: string | null; apply_url: string | null; notes: string[];
}
const files = import.meta.glob<{ default: Advert }>('../data/adverts/*.json', { eager: true });
export const liveAdverts = (): Advert[] => Object.values(files).map((m) => m.default).filter((a) => a && a.status === 'live')
  .sort((a, b) => (b.dates?.apply_start || b.published || '').localeCompare(a.dates?.apply_start || a.published || ''));
