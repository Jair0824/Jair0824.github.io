import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { applySiteBindings, buildRobots, buildSitemap, siteBaseUrl } from './site-bindings.mjs';
import { prerenderPage } from './prerender.mjs';
import { validateContent } from './validate-content.mjs';

const toolsDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(toolsDirectory, '..');
const output = path.join(projectRoot, '_site');
const contentFile = path.join(projectRoot, 'content', 'site.json');

const pages = [
  { file: 'index.html', page: 'academic' },
  { file: 'work.html', page: 'work' }
];

const data = JSON.parse(await readFile(contentFile, 'utf8'));
try {
  validateContent(data, { assetRoot: projectRoot });
} catch (error) {
  throw new Error(`内容校验失败，已停止构建：${error.message}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

for (const { file, page } of pages) {
  const html = await readFile(path.join(projectRoot, file), 'utf8');
  const rendered = applySiteBindings(html, data, page);
  const prerendered = await prerenderPage(rendered, data, page);
  await writeFile(path.join(output, file), prerendered, 'utf8');
}

await cp(path.join(projectRoot, 'assets'), path.join(output, 'assets'), { recursive: true });
await cp(path.join(projectRoot, 'content'), path.join(output, 'content'), { recursive: true });
await writeFile(path.join(output, '.nojekyll'), '', 'utf8');

const sitemap = buildSitemap(data);
if (sitemap) await writeFile(path.join(output, 'sitemap.xml'), sitemap, 'utf8');
const home = siteBaseUrl(data) ? siteBaseUrl(data) + '/' : '/';
const notFound = [
  '<!doctype html>',
  '<html lang="en">',
  '<head>',
  '  <meta charset="utf-8">',
  '  <meta name="viewport" content="width=device-width, initial-scale=1">',
  '  <title>404 · Page not found</title>',
  '  <meta name="robots" content="noindex">',
  '  <style>',
  '    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #faf9fc; color: #2b2740; font-family: "Times New Roman", "STZhongsong", serif; }',
  '    main { text-align: center; padding: 48px 24px; }',
  '    .code { font-size: 88px; letter-spacing: 0.06em; color: #5b4a9e; }',
  '    .code::after { content: ""; display: block; width: 42px; height: 2px; margin: 18px auto 0; background: linear-gradient(90deg, #5b4a9e, rgba(91, 74, 158, 0)); }',
  '    h1 { font-size: 22px; font-weight: 400; margin: 26px 0 10px; }',
  '    p { color: #6e6a8c; margin: 0 0 26px; }',
  '    a { color: #5b4a9e; text-decoration: none; border: 1px solid rgba(91, 74, 158, 0.45); border-radius: 5px; padding: 9px 16px; font-size: 14px; }',
  '    a:hover { background: rgba(91, 74, 158, 0.08); }',
  '  </style>',
  '</head>',
  '<body>',
  '  <main>',
  '    <div class="code">404</div>',
  '    <h1>Page not found</h1>',
  '    <p>The page you are looking for does not exist or has moved.</p>',
  '    <a href="' + home + '">Back to the homepage</a>',
  '  </main>',
  '</body>',
  '</html>',
  ''
].join('\n');
await writeFile(path.join(output, '404.html'), notFound, 'utf8');
await writeFile(path.join(output, 'robots.txt'), buildRobots(data), 'utf8');

console.log(`Built public site at ${output}`);
