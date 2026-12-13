// 提交推送（用后即删）
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
const git = (...args) => execFileSync('git', ['-c', 'safe.directory=E:/Personal Web', ...args], { encoding: 'utf8', cwd: 'E:\\Personal Web' });

rmSync('E:/Personal Web/tmp-state.mjs', { force: true });

git('add', '-A');
const log = git('commit', '-m', 'Prerender list content, workbench safety net, article JSON-LD, CSP, GoatCounter wiring');
console.log(log.split('\n')[0]);
console.log(git('push', 'origin', 'HEAD:main'));
