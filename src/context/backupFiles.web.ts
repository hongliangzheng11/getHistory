import { BACKUP_LIMIT, backupFilename } from './learningBackup';

export async function saveBackupFile(raw: string): Promise<string> {
  const name = backupFilename();
  const url = URL.createObjectURL(new Blob([raw], {type:'application/json;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url; // local Blob only; no website or network request
  link.download = name;
  link.style.display = 'none';
  document.body.appendChild(link);
  try { link.click(); } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return name;
}

export function chooseBackupFile(): Promise<string | null> {
  return new Promise((resolve,reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json,text/plain';
    input.style.display = 'none';
    document.body.appendChild(input);
    let settled = false;
    const settle = (value: string | null, error?: unknown) => {
      if (settled) return;
      settled = true;
      input.remove();
      if(error) reject(error); else resolve(value);
    };
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) { settle(null); return; }
      if (file.size > BACKUP_LIMIT || !file.size) { settle(null,new Error('备份文件为空或超过 2 MiB。')); return; }
      file.text().then(value=>settle(value)).catch(error=>settle(null,error));
    }, {once:true});
    input.addEventListener('cancel',()=>settle(null),{once:true});
    try { input.click(); } catch(error) { settle(null,error); }
  });
}

