import { FormEvent, ReactNode, useEffect, useState } from 'react';

interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'member';
}

interface AuthState {
  enabled: boolean;
  user: AuthUser | null;
  registrationAllowed: boolean;
}

async function readAuthJson<T>(endpoint: string, response: Response): Promise<T> {
  const rawBody = await response.text();
  let data: (T & { error?: unknown }) | null = null;
  if (rawBody.trim()) {
    try {
      data = JSON.parse(rawBody) as T & { error?: unknown };
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const serverMessage =
      data && typeof data.error === 'string' && data.error.trim()
        ? data.error.trim()
        : '';
    const bodyPreview = rawBody.replace(/\s+/g, ' ').trim().slice(0, 400);
    if (serverMessage) {
      throw new Error(`${serverMessage} [${endpoint} · HTTP ${response.status}]`);
    }
    throw new Error(
      `${endpoint} failed (HTTP ${response.status})${bodyPreview ? `: ${bodyPreview}` : ''}`,
    );
  }

  if (!data || typeof data !== 'object') {
    const bodyPreview = rawBody.replace(/\s+/g, ' ').trim().slice(0, 400);
    throw new Error(
      `${endpoint} returned non-JSON response (HTTP ${response.status})${bodyPreview ? `: ${bodyPreview}` : ''}`,
    );
  }

  return data;
}

export function AuthGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    enabled: true,
    user: null,
    registrationAllowed: false,
  });
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const endpoint = '/api/auth/me';
    fetch(endpoint, { credentials: 'same-origin' })
      .then((response) => readAuthJson<AuthState>(endpoint, response))
      .then((data) => {
        if (active) setState(data);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Unable to connect to LYCEUM.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    const endpoint = registering ? '/api/auth/register' : '/api/auth/login';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name }),
      });
      const data = await readAuthJson<{ user: AuthUser }>(endpoint, response);
      setState((current) => ({ ...current, enabled: true, user: data.user }));
      setPassword('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : `${endpoint} failed.`);
    } finally {
      setSubmitting(false);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'same-origin',
      });
      const meEndpoint = '/api/auth/me';
      const meResponse = await fetch(meEndpoint, { credentials: 'same-origin' });
      if (meResponse.ok) {
        const meData = await readAuthJson<AuthState>(meEndpoint, meResponse);
        setState(meData);
        setRegistering(false);
        setPassword('');
        return;
      }
    } catch {
      // Fall back to clearing local user state below
    }
    setState((current) => ({ ...current, user: null }));
    setRegistering(false);
    setPassword('');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-200 text-sm">Checking LYCEUM session…</div>;
  }

  if (!state.enabled) return <>{children}</>;

  if (!state.user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10 text-slate-100">
        <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-7 shadow-2xl">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-400">LYCEUM | IX</p>
            <h1 className="mt-2 text-2xl font-semibold">{registering ? 'Create local account' : 'Sign in to LYCEUM'}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Local multi-user development mode. Your account data stays in this server's ignored storage directory.
            </p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            {registering && (
              <label className="block space-y-1 text-sm">
                <span className="text-slate-300">Display name</span>
                <input value={name} onChange={(event) => setName(event.target.value)} required maxLength={80}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 outline-none focus:border-cyan-500" />
              </label>
            )}
            <label className="block space-y-1 text-sm">
              <span className="text-slate-300">Email</span>
              <input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 outline-none focus:border-cyan-500" />
            </label>
            <label className="block space-y-1 text-sm">
              <span className="text-slate-300">Password</span>
              <input type="password" autoComplete={registering ? 'new-password' : 'current-password'} value={password}
                onChange={(event) => setPassword(event.target.value)} required minLength={registering ? 12 : undefined} maxLength={256}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 outline-none focus:border-cyan-500" />
              {registering && <span className="block text-xs text-slate-500">Use at least 12 characters.</span>}
            </label>
            {error && <p role="alert" className="rounded-lg border border-red-900 bg-red-950/50 p-3 text-sm text-red-300">{error}</p>}
            <button disabled={submitting} className="w-full rounded-lg bg-cyan-600 px-4 py-3 text-sm font-semibold text-white hover:bg-cyan-500 disabled:opacity-50">
              {submitting ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}
            </button>
          </form>
          {state.registrationAllowed && (
            <button type="button" onClick={() => { setRegistering(!registering); setError(''); }}
              className="mt-5 w-full text-center text-sm text-cyan-300 hover:text-cyan-200">
              {registering ? 'Already have an account? Sign in' : 'Create a local account'}
            </button>
          )}
          <p className="mt-6 border-t border-slate-800 pt-4 text-xs leading-5 text-slate-500">
            The first registered account becomes the local administrator. Additional accounts are members.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed right-4 top-3 z-[100] flex items-center gap-3 rounded-full border border-slate-700 bg-slate-900/95 px-3 py-2 text-xs text-slate-200 shadow-lg">
        <span>{state.user.name} · {state.user.role}</span>
        <button type="button" onClick={logout} className="font-semibold text-cyan-300 hover:text-cyan-100">Sign out</button>
      </div>
      {children}
    </>
  );
}
