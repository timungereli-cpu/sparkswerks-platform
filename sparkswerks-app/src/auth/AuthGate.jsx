import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { KeyRound, LogOut, Trash2, UserPlus, UserRound, X } from 'lucide-react';
import { authConfigured, authOff, authSession, supabase, team } from './supabase.js';
import { clearSharedCaches, sharedSignedIn } from '../lib/shared.js';
import logoUrl from '../logo.png';

// The sign-in screen in front of the app, and the account window behind the
// header's account button. Only people on the team list get in: an account
// with no row in `team_members` is turned away even with a correct password.

const MIN_PASSWORD = 8;
const CACHE_KEY = 'sparkswerks.auth.member';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

// The last confirmed membership, so the app still opens with no signal on a
// device that has already signed in.
const readCache = (userId) => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CACHE_KEY));
    return saved && saved.user_id === userId ? saved : null;
  } catch (err) {
    return null;
  }
};
const writeCache = (member) => {
  try {
    if (member) window.localStorage.setItem(CACHE_KEY, JSON.stringify(member));
    else window.localStorage.removeItem(CACHE_KEY);
  } catch (err) { /* storage is off; nothing to keep */ }
};

// ---------- small pieces ----------

const inputClass = 'w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-base text-black focus:border-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-200';
const primaryClass = 'w-full rounded bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-500 disabled:opacity-60';
const plainClass = 'rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60';

const Field = ({ label, ...props }) => (
  <label className="block">
    <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
    <input className={inputClass} {...props} />
  </label>
);

const Problem = ({ children }) => (children ? <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{children}</p> : null);

const Shell = ({ title, children }) => (
  <div className="flex min-h-dvh items-center justify-center bg-slate-900 p-4">
    <div className="w-full max-w-sm overflow-hidden rounded-xl bg-white shadow-2xl">
      <div className="flex items-center gap-3 bg-slate-800 border-b-2 border-red-500 px-6 py-5 text-white">
        <img src={logoUrl} alt="" className="h-11 w-11 rounded" />
        <div>
          <div className="text-lg leading-tight"><span className="font-display font-extrabold uppercase tracking-wide"><span className="text-[#3BA0F0]">Spark</span><span className="text-white">⚡</span><span className="text-[#CAD0D1]">werks</span></span> <span className="font-bold">Business</span></div>
          <div className="text-xs text-slate-300">{title}</div>
        </div>
      </div>
      <div className="space-y-4 px-6 py-6">{children}</div>
    </div>
  </div>
);

const Message = ({ title, children }) => (
  <Shell title={title}><div className="space-y-4 text-sm text-slate-700">{children}</div></Shell>
);

// ---------- screens before the app ----------

const SignIn = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setProblem('');
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (!error) return;
    setProblem(error.status === 400 ? 'That email and password do not match.' : 'Could not sign in. Check your connection and try again.');
  };

  return (
    <Shell title="Technician sign-in">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" type="email" autoComplete="username" inputMode="email" autoCapitalize="none" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        <Problem>{problem}</Problem>
        <button type="submit" className={primaryClass} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="text-center text-xs text-slate-500">Forgot your password? Ask your administrator to reset it.</p>
      </form>
    </Shell>
  );
};

// First run only: the owner makes the administrator account with the one-time setup code.
const Setup = ({ onDone }) => {
  const [form, setForm] = useState({ code: '', name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < MIN_PASSWORD) { setProblem(`The password needs at least ${MIN_PASSWORD} characters.`); return; }
    setBusy(true);
    setProblem('');
    const made = await team('setup', form);
    if (made.error) { setBusy(false); setProblem(made.error); return; }
    const { error } = await supabase.auth.signInWithPassword({ email: form.email.trim(), password: form.password });
    setBusy(false);
    if (error) onDone();
  };

  return (
    <Shell title="First-time setup">
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-slate-600">Create the administrator account. The administrator adds and removes technicians.</p>
        <Field label="Setup code" autoComplete="off" required value={form.code} onChange={set('code')} />
        <Field label="Your name" autoComplete="name" required value={form.name} onChange={set('name')} />
        <Field label="Email" type="email" autoComplete="username" autoCapitalize="none" required value={form.email} onChange={set('email')} />
        <Field label="Password" type="password" autoComplete="new-password" required value={form.password} onChange={set('password')} />
        <Problem>{problem}</Problem>
        <button type="submit" className={primaryClass} disabled={busy}>{busy ? 'Setting up…' : 'Create administrator'}</button>
      </form>
    </Shell>
  );
};

const NewPasswordForm = ({ onSaved, submitLabel = 'Save password' }) => {
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < MIN_PASSWORD) { setProblem(`Use at least ${MIN_PASSWORD} characters.`); return; }
    if (password !== again) { setProblem('The two passwords are not the same.'); return; }
    setBusy(true);
    setProblem('');
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      setProblem(/different|same/i.test(error.message || '') ? 'Choose a password different from your current one.' : 'The password could not be changed. Try again.');
      return;
    }
    await team('password_changed');
    setBusy(false);
    onSaved();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="New password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      <Field label="New password again" type="password" autoComplete="new-password" required value={again} onChange={(e) => setAgain(e.target.value)} />
      <Problem>{problem}</Problem>
      <button type="submit" className={primaryClass} disabled={busy}>{busy ? 'Saving…' : submitLabel}</button>
    </form>
  );
};

// ---------- the account window ----------

const TeamList = ({ me }) => {
  const [members, setMembers] = useState(null);
  const [problem, setProblem] = useState('');
  const [note, setNote] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'technician' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const load = useCallback(async () => {
    const res = await team('list');
    if (res.error) setProblem(res.error);
    else setMembers(res.members);
  }, []);
  useEffect(() => { load(); }, [load]);

  const run = async (action, payload, done) => {
    setBusy(true);
    setProblem('');
    setNote('');
    const res = await team(action, payload);
    setBusy(false);
    if (res.error) { setProblem(res.error); return false; }
    setNote(done);
    load();
    return true;
  };

  const add = (e) => {
    e.preventDefault();
    run('add', form, `${form.name || form.email} can now sign in with that password and will be asked to choose their own.`).then((ok) => { if (ok) setForm({ name: '', email: '', password: '', role: 'technician' }); });
  };
  const remove = (m) => {
    if (window.confirm(`Remove ${m.name || m.email}? They will no longer be able to sign in.`)) run('remove', { user_id: m.user_id }, `${m.name || m.email} was removed.`);
  };
  const reset = (m) => {
    const password = window.prompt(`New temporary password for ${m.name || m.email} (at least ${MIN_PASSWORD} characters):`);
    if (password) run('reset', { user_id: m.user_id, password }, `Password reset. ${m.name || m.email} will be asked to choose a new one at next sign-in.`);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-900">Team</h3>
      {members === null && !problem && <p className="text-sm text-slate-500">Loading…</p>}
      {members && (
        <ul className="divide-y divide-slate-200 rounded border border-slate-200">
          {members.map((m) => (
            <li key={m.user_id} className="flex items-center gap-2 px-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-slate-900">{m.name || m.email}{m.role === 'admin' && <span className="ml-2 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">Admin</span>}</div>
                <div className="truncate text-xs text-slate-500">{m.email}{m.must_change_password ? ' · has not signed in yet' : ''}</div>
              </div>
              <button type="button" className={plainClass} disabled={busy} onClick={() => reset(m)} aria-label={`Reset password for ${m.name || m.email}`} title="Reset password"><KeyRound size={15} aria-hidden="true" /></button>
              {m.user_id !== me.user_id && <button type="button" className={plainClass} disabled={busy} onClick={() => remove(m)} aria-label={`Remove ${m.name || m.email}`} title="Remove"><Trash2 size={15} aria-hidden="true" /></button>}
            </li>
          ))}
        </ul>
      )}
      <Problem>{problem}</Problem>
      {note && <p role="status" className="rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{note}</p>}

      <form onSubmit={add} className="space-y-3 rounded border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900"><UserPlus size={16} aria-hidden="true" /> Add a technician</div>
        <Field label="Name" required value={form.name} onChange={set('name')} />
        <Field label="Email" type="email" autoCapitalize="none" autoComplete="off" required value={form.email} onChange={set('email')} />
        <Field label="Temporary password" autoComplete="off" required minLength={MIN_PASSWORD} value={form.password} onChange={set('password')} />
        <label className="block">
          <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Role</span>
          <select className={inputClass} value={form.role} onChange={set('role')}>
            <option value="technician">Technician</option>
            <option value="admin">Administrator (can manage the team)</option>
          </select>
        </label>
        <button type="submit" className={primaryClass} disabled={busy}>Add to team</button>
        <p className="text-xs text-slate-500">Give them the temporary password yourself. No email is sent.</p>
      </form>
    </div>
  );
};

const AccountWindow = ({ me, onClose, signOut }) => {
  const [changing, setChanging] = useState(false);
  const [saved, setSaved] = useState(false);
  return (
    <div className="no-print fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Account">
      <div className="w-full max-w-md rounded-xl bg-white text-black shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="min-w-0">
            <div className="truncate text-sm font-bold text-slate-900">{me.name || me.email}</div>
            <div className="truncate text-xs text-slate-500">{me.email}</div>
          </div>
          <button type="button" onClick={onClose} className="rounded p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X size={18} aria-hidden="true" /></button>
        </div>
        <div className="space-y-5 px-4 py-4">
          <div className="flex gap-2">
            <button type="button" className={plainClass} onClick={() => { setChanging((v) => !v); setSaved(false); }}><span className="flex items-center gap-2"><KeyRound size={15} aria-hidden="true" /> Change password</span></button>
            <button type="button" className={plainClass} onClick={signOut}><span className="flex items-center gap-2"><LogOut size={15} aria-hidden="true" /> Sign out</span></button>
          </div>
          {saved && <p role="status" className="rounded bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Password changed.</p>}
          {changing && <NewPasswordForm onSaved={() => { setChanging(false); setSaved(true); }} />}
          {me.role === 'admin' && <TeamList me={me} />}
          <p className="text-xs text-slate-500">Signing out does not remove the work saved on this device.</p>
        </div>
      </div>
    </div>
  );
};

// The button the app's header shows. Renders nothing when sign-in is off.
export const AccountButton = ({ className }) => {
  const auth = useAuth();
  if (!auth) return null;
  return <button type="button" onClick={auth.openAccount} className={className} aria-label="Account" data-testid="account-button"><UserRound size={16} aria-hidden="true" /></button>;
};

// ---------- the gate ----------

export default function AuthGate({ children }) {
  const [session, setSession] = useState(undefined); // undefined while loading
  const [member, setMember] = useState(undefined); // undefined while checking, null when not on the team
  const [needsSetup, setNeedsSetup] = useState(false);
  const [showAccount, setShowAccount] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => setSession(data.session || null));
    const { data } = supabase.auth.onAuthStateChange((event, next) => setSession(next || null));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session ? session.user.id : null;

  // Signed out: is this a brand-new install with no administrator yet?
  useEffect(() => {
    if (!supabase || session !== null) return;
    let stale = false;
    team('status').then((res) => { if (!stale) setNeedsSetup(!!res.needsSetup); });
    return () => { stale = true; };
  }, [session]);

  const checkMember = useCallback(async () => {
    if (!userId) return;
    const { data, error } = await supabase.from('team_members').select('user_id, email, name, role, must_change_password').eq('user_id', userId).maybeSingle();
    if (error) {
      // No signal: let someone already confirmed on this device keep working.
      setMember((current) => current || readCache(userId) || null);
      return;
    }
    writeCache(data);
    setMember(data || null);
  }, [userId]);

  useEffect(() => {
    if (!userId) { setMember(undefined); return undefined; }
    checkMember();
    // Check again whenever the app comes back to the front, so a removed account is shut out promptly.
    const onShow = () => { if (document.visibilityState === 'visible') checkMember(); };
    document.addEventListener('visibilitychange', onShow);
    return () => document.removeEventListener('visibilitychange', onShow);
  }, [userId, checkMember]);

  const signOut = useCallback(async () => {
    setShowAccount(false);
    writeCache(null);
    clearSharedCaches();
    await supabase.auth.signOut({ scope: 'local' });
  }, []);

  authSession.member = member || null;
  const memberId = member ? member.user_id : null;
  useEffect(() => { if (memberId) sharedSignedIn(); }, [memberId]);

  if (authOff) return children;
  if (!authConfigured) return <Message title="Sign-in is not set up"><p>This copy of the app was built without its sign-in settings, so it cannot be opened. Rebuild it with the Supabase address and key in place.</p></Message>;
  if (session === undefined || (session && member === undefined)) return <Message title="Loading…"><p>One moment.</p></Message>;
  if (!session) return needsSetup ? <Setup onDone={() => setNeedsSetup(false)} /> : <SignIn />;
  if (!member) {
    return (
      <Message title="No access">
        <p>{session.user.email} is not on the Spark⚡werks team list, or the list could not be checked. Ask your administrator, or check your connection.</p>
        <div className="flex gap-2">
          <button type="button" className={plainClass} onClick={checkMember}>Try again</button>
          <button type="button" className={plainClass} onClick={signOut}>Sign out</button>
        </div>
      </Message>
    );
  }
  if (member.must_change_password) {
    return (
      <Shell title="Choose your password">
        <p className="text-sm text-slate-600">You signed in with a temporary password. Choose your own to continue.</p>
        <NewPasswordForm submitLabel="Save and continue" onSaved={checkMember} />
        <button type="button" className="w-full text-center text-xs text-slate-500 underline" onClick={signOut}>Sign out</button>
      </Shell>
    );
  }

  return (
    <AuthContext.Provider value={{ member, openAccount: () => setShowAccount(true) }}>
      {children}
      {showAccount && <AccountWindow me={member} onClose={() => setShowAccount(false)} signOut={signOut} />}
    </AuthContext.Provider>
  );
}
