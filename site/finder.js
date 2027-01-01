// Finds the job that fits what someone typed. No page needed, so it can be tested on its own.

const SKIP = new Set('a an and any app apps are be can could do does for free from get have help how i if in is it its like me my need of on online or our please safe should some that the there this to tool tools under use want way we what when where which who will with without you your'.split(' '));

/** Lower case, no accents, and one spelling for words people write in several ways. */
export const fold = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/wi-?\s?fi/g, 'wifi').replace(/e-mail/g, 'email').replace(/(\d+)\s*(kb|mb)\b/g, '$1$2')
  .replace(/\b(soc|iso)\s*(\d)/g, '$1$2');

export const wordsOf = (text) => fold(text).split(/[^a-z0-9.]+/).map((w) => w.replace(/^\.+$|\.+$/g, '')).filter(Boolean);

/** "photos", "resizing" and "resized" should find "photo" and "resize". */
const stem = (w) => (w.length > 4 ? w.replace(/(?:ing|ies|ed|es|s|e|y)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w);

/** How well one typed word fits a job: 0 not at all, 4 a word of its title. */
function fit(word, title, more) {
  const s = stem(word);
  if (title.some((t) => t === word || stem(t) === s)) return 4;
  if (title.some((t) => t.startsWith(s))) return 3;
  if (more.some((t) => t === word || stem(t) === s)) return 2;
  if (more.some((t) => t.startsWith(s))) return 1;
  return 0;
}

/**
 * The jobs that match the most typed words, best first. An empty query (or only filler such as "how do I") gives all
 * jobs in their own order; a query nothing fits gives an empty list.
 * @param {{ label: string, words: string, app: string }[]} jobs
 */
export function findJobs(jobs, query) {
  const typed = wordsOf(query).filter((w) => !SKIP.has(w));
  if (!typed.length) return jobs.slice();
  const scored = jobs.map((job, i) => {
    const title = wordsOf(job.label);
    const more = wordsOf(`${job.app} ${job.words}`);
    const fits = typed.map((w) => fit(w, title, more));
    return { job, i, hits: fits.filter(Boolean).length, score: fits.reduce((a, b) => a + b, 0) };
  });
  const most = Math.max(...scored.map((x) => x.hits));
  if (!most) return [];
  return scored.filter((x) => x.hits === most).sort((a, b) => b.score - a.score || a.i - b.i).map((x) => x.job);
}
