import http from 'node:http';
import { execFile } from 'node:child_process';
import { readFile, rename, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { applySiteBindings } from './site-bindings.mjs';
import { prerenderPage } from './prerender.mjs';
import { validateContent } from './validate-content.mjs';

const execFileAsync = promisify(execFile);
const toolsDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(toolsDirectory, '..');
const contentFile = path.join(projectRoot, 'content', 'site.json');
const port = Number(process.env.PORT || 4310);
const host = '127.0.0.1';
const allowedHosts = new Set([`${host}:${port}`, `localhost:${port}`, host, 'localhost']);

const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon']
]);

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

function sendText(response, statusCode, text) {
  response.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(text);
}

async function readJsonBody(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > 1_000_000) throw new Error('请求内容超过 1 MB 限制');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

function requireString(value, label) {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${label}不能为空`);
}

async function runGit(args) {
  const safeDirectory = projectRoot.replaceAll('\\', '/');
  return execFileAsync('git', [
    '-c', `safe.directory=${safeDirectory}`,
    '-c', 'http.sslBackend=openssl',
    '-c', 'http.version=HTTP/1.1',
    ...args
  ], { cwd: projectRoot, windowsHide: true, timeout: 180_000 });
}

async function gitSucceeds(args) {
  try {
    await runGit(args);
    return true;
  } catch {
    return false;
  }
}

/**
 * 把 git 的原始报错翻成一类可处理的原因。
 * 规则未命中时必须带上原始报错首行，否则用户和我都只能看到"稍后重试"。
 */
function friendlyGitError(error) {
  const lines = `${error?.stderr || ''}\n${error?.stdout || ''}\n${error?.message || ''}`
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
  const details = lines.join('\n');
  const excerpt = (lines.find((line) => /^(fatal|error|remote|hint)!?:/i.test(line))
    || lines[lines.length - 1]
    || '未知错误').slice(0, 200);

  if (/non-fast-forward|fetch first|rejected/i.test(details)) return '远程仓库有更新，自动合并没有完成。请重试发布；若仍失败，请在工作台外检查远程更改。';
  if (/Authentication failed|could not read (Username|Password)|Permission denied|403|401|SEC_E_NO_CREDENTIALS|AcquireCredentialsHandle|Invalid username or password|Bad credentials/i.test(details)) return `无法使用已保存的 GitHub 凭据（${excerpt}）。请在工作台外登录一次 GitHub，然后重试发布。`;
  if (/Connection was reset|Recv failure|Send failure|SSL|schannel|Failed to connect|Could not resolve host|Connection.*closed|timed out|RPC failed/i.test(details)) return `连接 GitHub 失败（${excerpt}）。你的更改已经保存在本地，请检查网络或代理后重试发布。`;
  if (/GH006|Protected branch|pre-receive hook declined|refusing to allow/i.test(details)) return `GitHub 拒绝了这次推送（${excerpt}），本地提交已保留。请检查分支保护设置或凭据权限。`;
  if (/CONFLICT|Automatic merge failed/i.test(details)) return '远程文件与本地文件发生冲突，已取消自动合并，本地内容没有丢失。';
  return `GitHub 发布失败（${excerpt}）。本地内容和提交均已保留。`;
}

async function synchronizeRemote() {
  await runGit(['fetch', 'origin', 'main']);
  if (!await gitSucceeds(['rev-parse', '--verify', 'origin/main'])) return;
  if (await gitSucceeds(['merge-base', '--is-ancestor', 'origin/main', 'HEAD'])) return;

  const related = await gitSucceeds(['merge-base', 'HEAD', 'origin/main']);
  const mergeArgs = related
    ? ['merge', 'origin/main', '--no-edit']
    : ['merge', 'origin/main', '--allow-unrelated-histories', '--no-edit', '-X', 'ours'];

  try {
    await runGit(mergeArgs);
  } catch (error) {
    await runGit(['merge', '--abort']).catch(() => {});
    throw error;
  }
}

function resolveStaticPath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split('?')[0]);
  if (cleanPath === '/') return path.join(projectRoot, 'index.html');
  if (cleanPath === '/work.html') return path.join(projectRoot, 'work.html');
  if (cleanPath === '/workbench' || cleanPath === '/workbench/') return path.join(projectRoot, 'workbench', 'index.html');
  const allowed = ['/assets/', '/content/', '/workbench/'];
  if (!allowed.some((prefix) => cleanPath.startsWith(prefix))) return null;
  const filePath = path.resolve(projectRoot, `.${cleanPath}`);
  return filePath.startsWith(projectRoot) ? filePath : null;
}

async function serveStatic(urlPath, response) {
  const filePath = resolveStaticPath(urlPath);
  if (!filePath) return sendText(response, 404, 'Not found');
  let body;
  try {
    const info = await stat(filePath);
    if (!info.isFile()) return sendText(response, 404, 'Not found');
    body = await readFile(filePath);
  } catch {
    return sendText(response, 404, 'Not found');
  }

  const page = urlPath === '/' || urlPath === '/index.html' ? 'academic'
    : urlPath === '/work.html' ? 'work'
      : null;
  if (page) {
    // 本机预览走和构建脚本同一套注入，保证工作台看到的就是线上会看到的样子
    try {
      const content = JSON.parse(await readFile(contentFile, 'utf8'));
      const rendered = applySiteBindings(body.toString('utf8'), content, page);
      const prerendered = await prerenderPage(rendered, content, page);
      body = Buffer.from(prerendered, 'utf8');
    } catch (error) {
      return sendText(response, 500, `页面生成失败：${error.message}`);
    }
  }

  response.writeHead(200, {
    'Content-Type': mimeTypes.get(path.extname(filePath).toLowerCase()) || 'application/octet-stream',
    'Cache-Control': filePath.endsWith('site.json') ? 'no-store' : 'no-cache'
  });
  response.end(body);
}

async function handleApi(request, response, url) {
  if (url.pathname === '/api/content' && request.method === 'GET') {
    return sendJson(response, 200, JSON.parse(await readFile(contentFile, 'utf8')));
  }

  if (url.pathname === '/api/content' && request.method === 'PUT') {
    const data = await readJsonBody(request);
    validateContent(data, { assetRoot: projectRoot });
    const temporaryFile = `${contentFile}.tmp`;
    await writeFile(temporaryFile, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await rename(temporaryFile, contentFile);
    return sendJson(response, 200, { message: '内容已保存' });
  }

  if (url.pathname === '/api/status' && request.method === 'GET') {
    const [{ stdout: statusOutput }, { stdout: remoteOutput }] = await Promise.all([
      runGit(['status', '--short']),
      runGit(['remote', 'get-url', 'origin'])
    ]);
    return sendJson(response, 200, { dirty: Boolean(statusOutput.trim()), remote: remoteOutput.trim() });
  }

  if (url.pathname === '/api/publish' && request.method === 'POST') {
    const body = await readJsonBody(request);
    const message = String(body.message || 'Update personal website').trim().slice(0, 120);
    requireString(message, '提交说明');
    try {
      const { stdout: before } = await runGit(['status', '--porcelain']);
      if (before.trim()) {
        await runGit(['add', '--all']);
        await runGit(['commit', '-m', message]);
      }
      await synchronizeRemote();
      const { stdout: ahead } = await runGit(['rev-list', '--count', 'origin/main..HEAD']);
      if (Number(ahead.trim()) === 0) return sendJson(response, 200, { message: 'GitHub 已经是最新版本' });
      await runGit(['push', '--set-upstream', 'origin', 'HEAD:main']);
      return sendJson(response, 200, { message: '已推送到 GitHub，正在自动部署' });
    } catch (error) {
      console.error(error);
      return sendJson(response, 502, { error: friendlyGitError(error) });
    }
  }

  sendJson(response, 404, { error: '接口不存在' });
}

const server = http.createServer(async (request, response) => {
  try {
    const requestHost = String(request.headers.host || '').toLowerCase();
    if (!allowedHosts.has(requestHost)) {
      sendText(response, 403, 'Forbidden: unexpected Host header');
      return;
    }
    const url = new URL(request.url, `http://${request.headers.host || `${host}:${port}`}`);
  if (url.pathname.startsWith('/api/') && request.method !== 'GET') {
    const origin = String(request.headers.origin || '').toLowerCase().replace(/^https?:\/\//, '');
    if (origin && !allowedHosts.has(origin)) {
      sendJson(response, 403, { error: 'Forbidden: unexpected Origin' });
      return;
    }
  }
    if (url.pathname.startsWith('/api/')) return await handleApi(request, response, url);
    await serveStatic(url.pathname, response);
  } catch (error) {
    console.error(error);
    sendJson(response, 500, { error: error.message || '服务器错误' });
  }
});

server.listen(port, host, () => {
  const url = `http://${host}:${port}/workbench/`;
  console.log(`GarryLee 网站工作台：${url}`);
  if (process.env.NO_OPEN !== '1' && !process.argv.includes('--no-open')) {
    const command = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : ['open', [url]];
    execFile(command[0], command[1], { windowsHide: true }, () => {});
  }
});
