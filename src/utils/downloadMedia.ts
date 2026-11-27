export async function downloadMedia(url: string, filename: string): Promise<void> {
  const target = new URL(url, window.location.origin);
  target.searchParams.set('download', '1');

  const response = await fetch(target.toString(), {
    method: 'GET',
    credentials: 'same-origin',
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(detail || `Download failed (HTTP ${response.status}).`);
  }

  const contentType = response.headers.get('content-type')?.toLowerCase() ?? '';
  if (contentType.includes('text/html') || contentType.includes('application/json')) {
    throw new Error('The server returned a web page or API response instead of a media file.');
  }

  const blob = await response.blob();
  if (blob.size === 0) {
    throw new Error('The server returned an empty media file.');
  }

  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}
