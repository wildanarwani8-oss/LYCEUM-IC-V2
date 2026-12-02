type PickerDocument = { id?: string; name?: string; mimeType?: string; url?: string };
type PickerResult = { action: string; docs?: PickerDocument[] };
type PickerApi = {
  setOAuthToken(value: string): PickerApi;
  setDeveloperKey(value: string): PickerApi;
  setAppId(value: string): PickerApi;
  addView(view: unknown): PickerApi;
  setCallback(callback: (data: PickerResult) => void): PickerApi;
  build(): { setVisible(visible: boolean): void };
};
type GooglePickerGlobal = {
  picker: {
    PickerBuilder: new () => PickerApi;
    DocsView: new (viewId?: string) => { setIncludeFolders(value: boolean): unknown };
    ViewId: { DOCS: string };
    Action: { PICKED: string; CANCEL: string };
  };
  load(name: string, options: { callback: () => void }): void;
};
declare global {
  interface Window { google?: GooglePickerGlobal; gapi?: { load(name: string, options: { callback: () => void }): void } }
}

let pickerScriptPromise: Promise<void> | null = null;
function loadPickerScript(): Promise<void> {
  if (window.google?.picker) return Promise.resolve();
  if (pickerScriptPromise) return pickerScriptPromise;
  pickerScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.onload = () => {
      if (!window.gapi) { reject(new Error('Google API loader did not initialize.')); return; }
      window.gapi.load('picker', { callback: resolve });
    };
    script.onerror = () => reject(new Error('Unable to load Google Picker.'));
    document.head.appendChild(script);
  });
  return pickerScriptPromise;
}

export async function openGoogleDrivePicker(): Promise<PickerDocument | null> {
  const response = await fetch('/api/google-drive/picker-config', { credentials: 'same-origin' });
  const config = await response.json();
  if (!response.ok) throw new Error(config.error ?? 'Google Drive Picker is unavailable.');
  await loadPickerScript();
  if (!window.google?.picker) throw new Error('Google Picker did not initialize.');
  return new Promise((resolve) => {
    const picker = new window.google!.picker.PickerBuilder()
      .setOAuthToken(config.accessToken)
      .setDeveloperKey(config.apiKey)
      .setAppId(config.appId)
      .addView(new window.google!.picker.DocsView(window.google!.picker.ViewId.DOCS).setIncludeFolders(true))
      .setCallback((data) => {
        if (data.action === window.google!.picker.Action.PICKED) resolve(data.docs?.[0] ?? null);
        else if (data.action === window.google!.picker.Action.CANCEL) resolve(null);
      })
      .build();
    picker.setVisible(true);
  });
}
