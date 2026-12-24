/**
 * /llms.txt — krótki opis witryny i lista stron dla narzędzi AI (format: https://llmstxt.org).
 *
 * Tytuły i opisy bierzemy z gotowych stron w site/, więc plik nie może mówić czegoś innego niż one.
 * Składa go blog.mjs przy każdym przebiegu (także codziennym), bo lista poradników rośnie z datą.
 * Nie wpisuj tu daty budowania: plik musi być taki sam, dopóki nie zmienią się strony.
 * Ile to daje i dlaczego nie więcej: GEO.md, rozdz. 3.
 */
import {
  APP_STORE_URL, APP_URL, AUTHOR_URL, GITHUB_URL, LANGS, PLAY_STORE_URL, ROUTES, STACK_URL,
  absolute, outputPath, plainText,
} from './chrome.mjs';

const HEADINGS = {
  en: { pages: 'Pages in English', posts: 'Guides in English' },
  pl: { pages: 'Strony po polsku', posts: 'Poradniki po polsku' },
  de: { pages: 'Seiten auf Deutsch', posts: 'Anleitungen auf Deutsch' },
};

/** Fakty, których nie widać w samych opisach stron. Każdy jest też na stronie głównej lub w dokumentacji. */
const INTRO = `# LimeControl

> Free, open-source tools for LimeSurvey: an app for iOS, Android and the browser that manages surveys through the RemoteControl 2 API, plus survey themes, survey templates, plugins and Docker kits. LimeControl is an independent project by strefabadan.pl (Poland) and is not affiliated with LimeSurvey GmbH.

- Requirements: the app works with LimeSurvey 3.x–7.x once the JSON-RPC interface is enabled. The themes and plugins are for LimeSurvey 6 and 7.
- Price: all of these tools are free. The app, the themes and the plugins are licensed under GPL-2.0-or-later, the survey templates under CC0 1.0.
- Paid services are separate and optional: a StrefaAnkiet account, and deployment and maintenance of survey servers.
- The app manages surveys that live on your own LimeSurvey. It does not replace LimeSurvey, host surveys or collect responses offline.
- The site is available in English, Polish and German; every page below exists in all three languages.`;

const line = (name, href, note) => `- [${name.replace(/([[\]])/g, '\\$1')}](${href})${note ? `: ${note}` : ''}`;

/**
 * @param {{ id: string }[]} posts  opublikowane artykuły (od najnowszego); trasy muszą być już w ROUTES
 * @param {(path: string) => string} readPage  zwraca HTML strony o ścieżce względem site/
 */
export function llmsTxt(posts, readPage) {
  const entry = (page, lang) => {
    const html = readPage(outputPath(page, lang));
    const title = plainText(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
    const description = plainText(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
    if (!title || !description) throw new Error(`llms.txt: strona ${page}/${lang} nie ma tytułu lub opisu`);
    return line(title, absolute(ROUTES[page][lang]), description);
  };
  const pages = Object.keys(ROUTES).filter((page) => page !== 'notFound' && !page.startsWith('post:'));
  const sections = ['en', ...LANGS.filter((l) => l !== 'en')].flatMap((lang) => [
    `## ${HEADINGS[lang].pages}\n\n${pages.map((page) => entry(page, lang)).join('\n')}`,
    ...(posts.length ? [`## ${HEADINGS[lang].posts}\n\n${posts.map((p) => entry(`post:${p.id}`, lang)).join('\n')}`] : []),
  ]);
  const links = [
    line('LimeControl in the browser', APP_URL, 'the web app, sign-in with a Google account'),
    line('App Store', APP_STORE_URL, 'LimeControl for iPhone and iPad, no account needed'),
    line('Google Play', PLAY_STORE_URL, 'LimeControl for Android, no account needed'),
    line('Source code', GITHUB_URL, 'the app, survey themes, survey templates and the self-hosting kit'),
    line('limesurvey-stack', STACK_URL, 'Docker kit that installs LimeSurvey 7 with HTTPS and daily backups'),
    line('strefabadan.pl', AUTHOR_URL, 'the author of LimeControl'),
  ];
  return `${[INTRO, ...sections, `## Apps, source code and author\n\n${links.join('\n')}`].join('\n\n')}\n`;
}
