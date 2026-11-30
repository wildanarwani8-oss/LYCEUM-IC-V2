export type GoogleDriveStatus = {
  configured: boolean; connected: boolean; pickerReady: boolean; scope: string;
};
export type GoogleDriveFile = {
  id: string; name: string; mimeType: string; modifiedTime?: string; webViewLink?: string; size?: string;
};
async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { credentials: 'same-origin', ...init });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Google Drive request failed.');
  return data as T;
}
export const googleDrive = {
  status: () => request<GoogleDriveStatus>('/api/google-drive/status'),
  connect: () => { window.location.assign('/api/google-drive/auth/start'); },
  disconnect: () => request<{ disconnected: boolean }>('/api/google-drive/disconnect', { method: 'POST' }),
  search: (query = '') => request<{ files: GoogleDriveFile[] }>('/api/google-drive/files?q=' + encodeURIComponent(query)),
  ensureArchiveFolder: () => request<{ folder: { id: string; name: string }; created: boolean }>('/api/google-drive/archive-folder', { method: 'POST' }),
  downloadUrl: (fileId: string) => '/api/google-drive/download/' + encodeURIComponent(fileId),
  upload: async (file: File, folderId: string, confirmed: boolean) => {
    if (!confirmed) throw new Error('Confirm the archive action before uploading.');
    if (file.size > 15 * 1024 * 1024) throw new Error('Choose a file smaller than 15 MB.');
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Unable to read selected file.'));
      reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
      reader.readAsDataURL(file);
    });
    return request<{ file: GoogleDriveFile }>('/api/google-drive/upload', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: file.name, mimeType: file.type || 'application/octet-stream', base64, folderId, confirmed }),
    });
  },
};
