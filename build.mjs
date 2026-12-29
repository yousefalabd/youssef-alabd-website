import fs from 'node:fs/promises';
import path from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';

const root = process.cwd();
const dist = path.join(root, 'dist');
await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(dist, { recursive: true });
await fs.cp(path.join(root, 'static'), dist, { recursive: true });
await fs.mkdir(path.join(dist, 'articles'), { recursive: true });
await fs.mkdir(path.join(dist, 'images'), { recursive: true });

let template = await fs.readFile(path.join(root, 'src/index.template.html'), 'utf8');
const postDir = path.join(root, 'content/posts');
const names = (await fs.readdir(postDir)).filter(n => n.endsWith('.md'));
const posts = [];
for (const name of names) {
  const raw = await fs.readFile(path.join(postDir, name), 'utf8');
  const parsed = matter(raw);
  const slug = name.replace(/\.md$/, '');
  posts.push({ ...parsed.data, body: parsed.content, slug });
}
posts.sort((a,b) => new Date(b.date || 0) - new Date(a.date || 0));

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cards = posts.map(p => `
<article class="article-card">
  ${p.cover ? `<a href="/articles/${encodeURIComponent(p.slug)}/"><img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy"></a>` : ''}
  <div class="article-card-body">
    <p class="article-date">${p.date ? new Date(p.date).toLocaleDateString('ar', {year:'numeric',month:'long',day:'numeric'}) : ''}</p>
    <h3><a href="/articles/${encodeURIComponent(p.slug)}/">${esc(p.title)}</a></h3>
    ${p.description ? `<p>${esc(p.description)}</p>` : ''}
    <a class="article-read" href="/articles/${encodeURIComponent(p.slug)}/">اقرأ المقالة ←</a>
  </div>
</article>`).join('');
const section = `
<section id="articles" class="articles-section">
  <div class="articles-heading"><p class="eyebrow">من كتاباتي</p><h2>المقالات</h2><p>أفكار وموضوعات أشاركها معكم.</p></div>
  <div class="articles-grid">${cards || '<p class="articles-empty">ستظهر المقالات الجديدة هنا قريبًا.</p>'}</div>
</section>
<style>
.articles-section{padding:76px 0;border-top:1px solid var(--line)}
.articles-heading{text-align:center;margin-bottom:30px}
.articles-heading h2{font-family:"Amiri",serif;font-size:clamp(32px,5vw,46px);margin:4px 0}
.articles-heading p{color:var(--muted)}
.articles-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:22px}
.article-card{background:var(--white);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.article-card img{width:100%;height:190px;object-fit:cover;display:block}
.article-card-body{padding:20px}
.article-date,.eyebrow{color:var(--muted);font-size:13px}
.article-card h3{font-size:21px;margin:6px 0 10px}
.article-card-body>p:not(.article-date){color:var(--muted)}
.article-read{color:var(--green);font-weight:700}
.articles-empty{grid-column:1/-1;text-align:center;color:var(--muted);padding:25px}
</style>`;
template = template.replace('<footer', `${section}\n<footer`);
template = template.replace('<a href="#social">حساباتي</a>', '<a href="#social">حساباتي</a><a href="#articles">المقالات</a>');
await fs.writeFile(path.join(dist, 'index.html'), template);

for (const p of posts) {
  const folder = path.join(dist, 'articles', p.slug);
  await fs.mkdir(folder, { recursive: true });
  const date = p.date ? new Date(p.date).toLocaleDateString('ar', {year:'numeric',month:'long',day:'numeric'}) : '';
  const page = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(p.title)} — يوسف العبد</title><meta name="description" content="${esc(p.description || p.title)}"><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Amiri:wght@400;700&display=swap" rel="stylesheet"><style>:root{--paper:#f5f2eb;--ink:#1c211d;--muted:#74776f;--line:#dedbd2;--green:#263b32;--white:#fffefa}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font-family:"IBM Plex Sans Arabic",sans-serif;line-height:2}.wrap{width:min(850px,calc(100% - 36px));margin:50px auto}.back{color:var(--green);font-weight:700}.article{background:var(--white);border:1px solid var(--line);border-radius:20px;padding:clamp(22px,5vw,54px);margin-top:24px}.article h1{font:700 clamp(30px,5vw,46px)/1.5 Amiri,serif;margin:10px 0}.date{color:var(--muted)}.cover{width:100%;max-height:420px;object-fit:cover;border-radius:14px;margin:18px 0}.body h2,.body h3{font-family:Amiri,serif}.body img{max-width:100%;height:auto}.body a{color:var(--green);text-decoration:underline}</style></head><body><main class="wrap"><a class="back" href="/">← العودة إلى الموقع</a><article class="article"><p class="date">${esc(date)}</p><h1>${esc(p.title)}</h1>${p.cover ? `<img class="cover" src="${esc(p.cover)}" alt="${esc(p.title)}">` : ''}<div class="body">${marked.parse(p.body)}</div></article></main></body></html>`;
  await fs.writeFile(path.join(folder, 'index.html'), page);
}
console.log(`Built site with ${posts.length} articles.`);