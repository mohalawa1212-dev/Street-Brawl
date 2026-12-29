import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { CheckCircle2, LogOut, Mail, RefreshCw, User as UserIcon, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { auth, googleProvider } from '../firebase';
import { sanitizeDisplayName } from '../game/cloudSync';
import type { TranslationPack } from '../game/i18n';
import type { SavedStats } from '../game/types';

interface AuthModalProps {
  t: TranslationPack;
  user: User | null;
  displayName: string;
  stats: SavedStats;
  onClose: () => void;
  onProfileSignedUp: (name: string) => void;
  onUserVerifiedRefreshed: () => void;
}

function mapAuthError(err: unknown, t: TranslationPack): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/user-not-found' ||
    code === 'auth/wrong-password' ||
    code === 'auth/invalid-email'
  ) {
    return t.authErrorInvalid;
  }
  if (code === 'auth/email-already-in-use') return t.authErrorExists;
  if (code === 'auth/weak-password') return t.authErrorWeakPassword;
  if (code === 'auth/operation-not-allowed') return t.authErrorDisabled;
  if (code === 'auth/popup-closed-by-user') return '';
  return t.authErrorGeneric;
}

export function AuthModal({
  t,
  user,
  displayName,
  stats,
  onClose,
  onProfileSignedUp,
  onUserVerifiedRefreshed,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [nameInput, setNameInput] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogle = async () => {
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err) {
      const msg = mapAuthError(err, t);
      if (msg) setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || password.length < 1) {
      setErrorMsg(t.authErrorInvalid);
      setBusy(false);
      return;
    }

    try {
      if (tab === 'login') {
        await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onClose();
      } else {
        if (password.length < 6) {
          setErrorMsg(t.authErrorWeakPassword);
          setBusy(false);
          return;
        }
        const cleanName = sanitizeDisplayName(nameInput, trimmedEmail.split('@')[0] || 'Fighter');
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });
        onProfileSignedUp(cleanName);
        try {
          await sendEmailVerification(cred.user);
          setInfoMsg(t.verifySentNotice);
        } catch {
          // Ignore verification email send throttle errors
        }
      }
    } catch (err) {
      const msg = mapAuthError(err, t);
      if (msg) setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);
    try {
      await sendEmailVerification(user);
      setInfoMsg(t.verifySentNotice);
    } catch (err) {
      const msg = mapAuthError(err, t);
      if (msg) setErrorMsg(msg);
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    if (!user) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await user.reload();
      if (user.emailVerified) {
        onUserVerifiedRefreshed();
        setInfoMsg(t.cloudSyncedLabel);
      } else {
        setErrorMsg(t.verifyEmailNotice);
      }
    } catch {
      setErrorMsg(t.authErrorGeneric);
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut(auth);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      dir={t.dir}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[rgba(20,17,24,0.74)] p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="comic-panel relative w-full max-w-md rounded-2xl bg-[#FFF7E6] p-5 sm:p-6 text-[#141118]">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeBtn}
          className="comic-panel-sm absolute top-3.5 end-3.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#141118] cursor-pointer hover:bg-[#FEE2E2]"
        >
          <X className="h-4 w-4" />
        </button>

        {user ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pe-8">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border-3 border-[#141118] bg-[#2563EB] text-[#FFF7E6] shrink-0">
                <UserIcon className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#6B7280]">{t.authWelcomeTitle}</div>
                <div className={`${t.comicFontClass} text-2xl leading-tight truncate`}>
                  {displayName}
                </div>
                {user.email && (
                  <div className="text-xs font-semibold text-[#4B5563] truncate">{user.email}</div>
                )}
              </div>
            </div>

            {user.emailVerified ? (
              <div className="flex items-center gap-2 rounded-xl border-2 border-[#141118] bg-[#D1FAE5] px-3 py-2 text-xs font-extrabold text-[#065F46]">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t.cloudSyncedLabel}</span>
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border-2 border-[#141118] bg-[#FEF3C7] p-3 text-xs font-bold text-[#92400E]">
                <div className="flex items-start gap-2">
                  <Mail className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{t.verifyEmailNotice}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleCheckVerified}
                    className="comic-panel-sm flex items-center gap-1 rounded-lg bg-[#10B981] px-2.5 py-1.5 text-[11px] font-black text-[#FFF7E6] cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>{t.checkVerifiedBtn}</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleResendVerification}
                    className="comic-panel-sm rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-black text-[#141118] cursor-pointer disabled:opacity-60"
                  >
                    {t.resendVerifyBtn}
                  </button>
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-lg border-2 border-[#141118] bg-[#FEE2E2] px-3 py-2 text-xs font-bold text-[#991B1B]">
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="rounded-lg border-2 border-[#141118] bg-[#DBEAFE] px-3 py-2 text-xs font-bold text-[#1E3A8A]">
                {infoMsg}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2 rounded-xl border-2 border-[#141118] bg-white p-3 text-center tabular-nums">
              <div>
                <div className="text-[10px] font-bold text-[#6B7280]">{t.bestScore}</div>
                <div className={`${t.comicFontClass} text-xl`}>{stats.bestScore}</div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-[#6B7280]">{t.bestStreakLabel}</div>
                <div className={`${t.comicFontClass} text-xl text-[#DC2626]`}>
                  {stats.bestWinStreak}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-[#6B7280]">{t.wins}</div>
                <div className={`${t.comicFontClass} text-xl text-[#2563EB]`}>
                  {stats.totalWins}
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleSignOut}
              className="comic-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#DC2626] py-2.5 text-sm font-black text-[#FFF7E6] cursor-pointer disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              <span>{t.logoutBtn}</span>
            </button>
          </div>
        ) : (
          <div>
            {/* Tabs: Sign In / Create Account */}
            <div className="flex gap-2 pe-10">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`comic-panel-sm flex-1 rounded-xl py-2 text-sm font-black cursor-pointer ${
                  tab === 'login' ? 'bg-[#2563EB] text-[#FFF7E6]' : 'bg-white text-[#141118]'
                }`}
              >
                {t.loginTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`comic-panel-sm flex-1 rounded-xl py-2 text-sm font-black cursor-pointer ${
                  tab === 'signup' ? 'bg-[#DC2626] text-[#FFF7E6]' : 'bg-white text-[#141118]'
                }`}
              >
                {t.signupTab}
              </button>
            </div>

            {/* Instant Google Auth button */}
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="comic-btn mt-4 flex w-full items-center justify-center gap-2.5 rounded-xl bg-white py-2.5 text-sm font-black text-[#141118] cursor-pointer disabled:opacity-60"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>{t.googleSignIn}</span>
            </button>

            <div className="my-3.5 flex items-center gap-2 text-[11px] font-bold text-[#6B7280]">
              <span className="h-px flex-1 bg-[#141118]/20" />
              <span>{t.orDivider}</span>
              <span className="h-px flex-1 bg-[#141118]/20" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              {tab === 'signup' && (
                <div>
                  <label className="mb-1 block text-xs font-extrabold text-[#3D3A47]">
                    {t.displayNameLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={t.displayNamePlaceholder}
                    className="w-full rounded-xl border-2 border-[#141118] bg-white px-3 py-2 text-sm font-bold text-[#141118] outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#3D3A47]">
                  {t.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-xl border-2 border-[#141118] bg-white px-3 py-2 text-sm font-bold text-[#141118] outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-extrabold text-[#3D3A47]">
                  {t.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  dir="ltr"
                  minLength={tab === 'signup' ? 6 : 1}
                  maxLength={128}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-xl border-2 border-[#141118] bg-white px-3 py-2 text-sm font-bold text-[#141118] outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              {errorMsg && (
                <div className="rounded-lg border-2 border-[#141118] bg-[#FEE2E2] px-3 py-2 text-xs font-bold text-[#991B1B]">
                  {errorMsg}
                </div>
              )}
              {infoMsg && (
                <div className="rounded-lg border-2 border-[#141118] bg-[#D1FAE5] px-3 py-2 text-xs font-bold text-[#065F46]">
                  {infoMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="comic-btn w-full rounded-xl bg-[#FACC15] py-2.5 text-sm font-black text-[#141118] cursor-pointer disabled:opacity-60"
              >
                {tab === 'login' ? t.loginSubmit : t.signupSubmit}
              </button>
            </form>

            <p className="mt-3 text-center text-[11px] font-bold text-[#6B7280]">
              {t.authGuestHint}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
