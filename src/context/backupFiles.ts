import { Directory, File } from 'expo-file-system';
import { Platform } from 'react-native';
import { BACKUP_LIMIT, backupFilename } from './learningBackup';

function localOnly(uri: string) {
  // Do not read/write cloud content providers. Android's built-in local providers
  // are sufficient for Downloads, internal storage and local media files.
  if (Platform.OS === 'android' && !/^file:\/\//.test(uri) &&
    !/^content:\/\/(com\.android\.externalstorage\.documents|com\.android\.providers\.downloads\.documents|com\.android\.providers\.media\.documents)\//.test(uri)) {
    throw new Error('请选择设备本地的文件或目录，不支持云端文件提供方。');
  }
}

export async function saveBackupFile(raw: string): Promise<string> {
  const folder = await Directory.pickDirectoryAsync();
  localOnly(folder.uri);
  const file = folder.createFile(backupFilename(), 'application/json');
  await file.write(raw);
  if (await file.text() !== raw) throw new Error('备份写入校验失败，请重试。学习记录未修改。');
  return file.name;
}

export async function chooseBackupFile(): Promise<string | null> {
  const result = await File.pickFileAsync({ mimeTypes: ['application/json','text/plain','application/octet-stream'] });
  if (result.canceled) return null;
  localOnly(result.result.uri);
  if (result.result.size <= 0 || result.result.size > BACKUP_LIMIT) throw new Error('备份文件为空、无法读取或超过 2 MiB。');
  return await result.result.text();
}

