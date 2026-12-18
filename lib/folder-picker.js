/** Opens the operating system folder picker; the path is never used for anything except inspection. */

import { spawn } from 'node:child_process';
import { PclBoxError } from './errors.js';

/**
 * Shows a native folder dialog on the DSH host.
 * @param {{ timeoutMs?: number }} [options]
 * @returns {Promise<string|null>} the selected absolute folder, or null when cancelled
 */
export function chooseDirectoryDialog({ timeoutMs = 300000 } = {}) {
  if (process.platform !== 'win32') {
    return Promise.reject(new PclBoxError('FOLDER_PICKER_UNSUPPORTED', '当前系统不支持在此打开文件夹选择器，请手动粘贴目录路径。', { status: 501 }));
  }
  const script = [
    '[Console]::OutputEncoding = [System.Text.Encoding]::UTF8',
    'Add-Type -AssemblyName System.Windows.Forms',
    '$d = New-Object System.Windows.Forms.FolderBrowserDialog',
    "$d.Description = 'Select your Minecraft game directory (.minecraft)'",
    '$d.ShowNewFolderButton = $false',
    'if ($d.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) { [Console]::Out.Write($d.SelectedPath) }',
  ].join('; ');
  return new Promise((resolve, reject) => {
    let stdout = '';
    let stderr = '';
    let settled = false;
    const child = spawn('powershell.exe', ['-NoProfile', '-STA', '-Command', script], {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      reject(new PclBoxError('FOLDER_PICKER_TIMEOUT', '文件夹选择器等待超时。', { status: 504 }));
    }, timeoutMs);
    child.stdout.on('data', (chunk) => { stdout += chunk.toString('utf8'); });
    child.stderr.on('data', (chunk) => { stderr += chunk.toString('utf8'); });
    child.on('error', (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(new PclBoxError('FOLDER_PICKER_FAILED', '无法打开文件夹选择器。', { status: 500, details: { cause: error.message } }));
    });
    child.on('close', (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const selected = stdout.replace(/\uFEFF/gu, '').trim();
      if (code === 0) resolve(selected || null);
      else reject(new PclBoxError('FOLDER_PICKER_FAILED', '文件夹选择器异常退出。', { status: 500, details: { cause: stderr.slice(0, 500), exitCode: code } }));
    });
  });
}

