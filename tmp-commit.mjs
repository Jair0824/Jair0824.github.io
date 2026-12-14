// 提交推送（用后即删）
import { execFileSync } from 'node:child_process';
const git = (...args) => execFileSync('git', ['-c', 'safe.directory=E:/Personal Web', ...args], { encoding: 'utf8', timeout: 90000, cwd: 'E:\\Personal Web' });
git('add', '-A');
try {
  console.log(git('commit', '-m', 'Allow stats ping subdomain in CSP; add deploy retry job').split('\n')[0]);
} catch (e) {
  console.log('commit:', ((e.stdout || '') + (e.stderr || '')).split('\n')[0]);
  process.exit(1);
}
try {
  console.log(git('push', 'origin', 'HEAD:main'));
} catch (e) {
  console.error('push 失败:', ((e.stdout || '') + (e.stderr || '')).split('\n').filter((l) => l.includes('fatal'))[0]?.slice(0, 140));
  process.exit(1);
}
