#!/usr/bin/env node
// Generates site/resume.html from kirill_kashin_resume.tex

const fs = require('fs');
const path = require('path');

const TEX = path.join(__dirname, '../kirill_kashin_resume.tex');
const OUT = path.join(__dirname, '../site/resume.html');
const ru = require('../site/resume.ru.json');

let src = fs.readFileSync(TEX, 'utf8');

// Strip LaTeX comments (but not \% which is a literal percent sign)
src = src.replace(/(?<!\\)%[^\n]*/g, '');
src = src.replace(/\r\n/g, '\n');

// --- Balanced brace extractor ---
function extractBraced(s, start) {
  let i = start;
  while (i < s.length && s[i] !== '{') {
    if (s[i] === '\n' && !/\s/.test(s[i])) break;
    i++;
  }
  if (s[i] !== '{') return { val: '', end: start };
  let depth = 0, val = '', j = i;
  while (j < s.length) {
    const c = s[j];
    if (c === '{') { depth++; if (depth === 1) { j++; continue; } }
    else if (c === '}') { depth--; if (depth === 0) return { val: val.trim(), end: j + 1 }; }
    if (depth > 0) val += c;
    j++;
  }
  return { val: val.trim(), end: j };
}

function extractArgs(s, pos, n) {
  const args = [];
  let p = pos;
  for (let i = 0; i < n; i++) {
    const { val, end } = extractBraced(s, p);
    args.push(val);
    p = end;
  }
  return { args, end: p };
}

// --- LaTeX → plain text helpers ---
function fixDashes(t) {
  return t.replace(/---/g, '—').replace(/--/g, '–');
}

function latexToHtml(t) {
  // Handle \href{url}{\underline{text}} or \href{url}{text}
  t = t.replace(/\\href\{([^}]+)\}\{\\underline\{([^}]+)\}\}/g,
    '<a href="$1">$2</a>');
  t = t.replace(/\\href\{([^}]+)\}\{([^}]+)\}/g,
    '<a href="$1">$2</a>');
  t = t.replace(/\\textbf\{([^}]+)\}/g, '<strong>$1</strong>');
  t = t.replace(/\\textit\{([^}]+)\}/g, '<em>$1</em>');
  t = t.replace(/\\underline\{([^}]+)\}/g, '<u>$1</u>');
  t = fixDashes(t);
  t = t.replace(/\$\|\$/g, '|');
  t = t.replace(/\\%/g, '%');
  t = t.replace(/\\\\/g, '');
  t = t.replace(/~/g, ' ');
  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

// --- Parse header ---
function parseHeader() {
  const m = src.match(/\\begin\{center\}([\s\S]*?)\\end\{center\}/);
  if (!m) return { name: '', contacts: [] };
  const center = m[1];

  // Name inside \textbf{\Huge \scshape ...}
  const nameM = center.match(/\\textbf\{\\Huge\s+\\scshape\s+([^}]+)\}/);
  const name = nameM ? nameM[1].trim() : '';

  // Contacts: \href{url}{\underline{text}}
  const contacts = [];
  const re = /\\href\{([^}]+)\}\{\\underline\{([^}]+)\}\}/g;
  let hit;
  while ((hit = re.exec(center)) !== null) {
    contacts.push({ url: hit[1], text: hit[2] });
  }

  return { name, contacts };
}

// --- Parse sections ---
function parseSections() {
  const sections = [];
  const sectionRe = /\\section\{([^}]+)\}/g;
  let m;
  const matches = [];

  while ((m = sectionRe.exec(src)) !== null) {
    matches.push({ name: m[1], start: m.index + m[0].length });
  }

  for (let i = 0; i < matches.length; i++) {
    const { name, start } = matches[i];
    const end = i + 1 < matches.length ? matches[i + 1].start : src.length;
    const body = src.slice(start, end);
    sections.push({ name, body });
  }

  return sections;
}

// --- Parse entries (Experience / Education) ---
function parseEntries(body) {
  const entries = [];
  const re = /\\resumeSubheading/g;
  let m;

  while ((m = re.exec(body)) !== null) {
    const { args, end } = extractArgs(body, m.index + m[0].length, 4);
    const [title, date, company, location] = args.map(fixDashes);

    // Find bullets between \resumeItemListStart and \resumeItemListEnd
    const after = body.slice(end);
    const listStart = after.indexOf('\\resumeItemListStart');
    const listEnd = after.indexOf('\\resumeItemListEnd');

    const bullets = [];
    if (listStart !== -1 && listEnd !== -1 && listStart < listEnd) {
      const listBody = after.slice(listStart + '\\resumeItemListStart'.length, listEnd);
      const itemRe = /\\resumeItem/g;
      let im;
      while ((im = itemRe.exec(listBody)) !== null) {
        const { val } = extractBraced(listBody, im.index + im[0].length);
        bullets.push(latexToHtml(val));
      }
    }

    entries.push({ title, date, company, location, bullets });
  }

  return entries;
}

// --- Parse skills ---
function parseSkills(body) {
  const skills = [];
  // \textbf{Key}{: values} \\
  const re = /\\textbf\{([^}]+)\}\{:\s*([^\\]+)\}/g;
  let m;
  while ((m = re.exec(body)) !== null) {
    skills.push({ key: m[1].trim(), value: m[2].trim() });
  }
  return skills;
}

// --- Render HTML ---
const header = parseHeader();
const sections = parseSections();
const index = fs.readFileSync(path.join(__dirname, '../site/index.html'), 'utf8');

// Source both pages' navigation and theme bootstrap from the same markup.
function shared(part) {
  const block = index.split('<!-- shared:' + part + ' -->')[1]?.split('<!-- /shared:' + part + ' -->');
  if (block?.length !== 2) throw new Error('Missing layout block: ' + part);
  return block[0].trim();
}
const navigation = shared('header')
  .replace('id="about-link" aria-current="page" href="#start"', 'id="about-link" href="./"')
  .replace('id="resume-link" href="./resume.html"', 'id="resume-link" aria-current="page" href="#start"');
const contacts = header.contacts.map(c => `<a href="${c.url}">${c.text}</a>`).join('\n');

function renderJob(job) {
  return `
    <article class="entry">
      <div class="chapter-info">
        <div><span>${job.company}</span> <b aria-hidden="true">·</b> ${job.location}</div>
        <div>${job.date}</div>
      </div>
      <h3>${job.title}</h3>
      <ul>${job.bullets.map(b => `<li>${b}</li>`).join('\n')}</ul>
    </article>`;
}
function renderSection(sec, locale) {
  const name = locale?.sections[sec.name] || sec.name;
  if (sec.name === 'Experience') {
    const jobs = locale?.entries.Experience || parseEntries(sec.body);
    return `
      <section id="experience" tabindex="-1">
        <h2 class="sr">${name}</h2>
        ${jobs.map(renderJob).join('\n')}
      </section>`;
  }
  if (sec.name === 'Core Skills') {
    const items = parseSkills(sec.body).map(s =>
      `<p><strong>${locale?.skills[s.key] || s.key}:</strong> ${locale?.values[s.key] || s.value}</p>`
    ).join('\n');
    return `
      <section id="skills" tabindex="-1">
        <h2>${name}</h2>
        <div class="skills">${items}</div>
      </section>`;
  }
  const entries = locale?.entries[sec.name] || parseEntries(sec.body);
  return `
    <section id="education" tabindex="-1">
      <h2>${name}</h2>
      ${entries.map(e => `
        <div class="school">
          <div class="chapter-info">${e.date} <b aria-hidden="true">·</b> ${e.location}</div>
          <h3>${e.title}</h3>
          <p>${e.company}</p>
        </div>`).join('\n')}
    </section>`;
}
function renderContents(locale) {
  return `
    <a href="#experience">${locale ? locale.sections.Experience : 'Experience'}</a>
    <a href="#education">${locale ? locale.sections.Education : 'Education'}</a>
    <a href="#skills">${locale ? 'Навыки' : 'Skills'}</a>`;
}
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Resume · ${header.name}</title>
    <link rel="canonical" href="https://kirillkashin.cv/resume.html" />
    ${shared('head')}
    <link rel="stylesheet" href="./resume.css" />
    <script type="module" src="./resume.js"></script>
  </head>
  <body>
    <a class="skip" href="#resume">Skip to content</a>
    ${navigation}
    <div id="start"></div>
    <div class="page bound">
      <aside>
        <nav id="outline" aria-label="Resume sections">${renderContents()}</nav>
        <template id="outline-translation">${renderContents(ru)}</template>
      </aside>
      <main class="resume" id="resume" tabindex="-1">
        <div class="hero">
          <div class="title-row">
            <h1><span class="screen-title">Resume</span><span class="print-title" data-ru="${ru.name}">${header.name}</span></h1>
            <a class="pdf-link" href="./resume.pdf">Download PDF</a>
          </div>
          <div class="meta resume-contacts">${contacts}</div>
        </div>
        <div id="resume-sections">${sections.map(s => renderSection(s)).join('\n')}</div>
        <template id="resume-translation">${sections.map(s => renderSection(s, ru)).join('\n')}</template>
        <footer class="resume-footer">
          <a href="#start">Back to top</a>
          <a href="./" class="about-link">About me</a>
        </footer>
      </main>
    </div>
  </body>
</html>
`;
fs.writeFileSync(OUT, html, 'utf8');
console.log('Generated', OUT);
