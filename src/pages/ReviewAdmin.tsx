import { useEffect, useState, type FormEvent } from "react";
import { Check, LogOut, ShieldCheck, Star, Trash2 } from "lucide-react";

import {
  approveReviewById,
  requestAdminPasswordReset,
  readAdminRecoveryLink,
  verifyAdminRecovery,
  updateAdminPassword,
  deleteReviewById,
  fetchPendingReviews,
  getStoredAdminSession,
  signInAdmin,
  signOutAdmin,
  type AdminSession,
} from "../lib/supabase";
import type { Review } from "../components/sections/Reviews/reviews.data";

import styles from "./ReviewAdmin.module.css";

const ADMIN_EMAIL = "robigo.hun@gmail.com";

interface PendingReview extends Review {
  email: string;
}

export default function ReviewAdmin() {
  const [recoveryLink] = useState(readAdminRecoveryLink);
  const [initialSession] = useState<AdminSession | null>(() => recoveryLink ? null : getStoredAdminSession());
  const [session, setSession] = useState<AdminSession | null>(initialSession);
  const [reviews, setReviews] = useState<PendingReview[]>([]);
  const [loading, setLoading] = useState(
    () => initialSession?.email.toLowerCase() === ADMIN_EMAIL,
  );
  const [authMode, setAuthMode] = useState<"login" | "reset" | "recover">(recoveryLink?.token ? "recover" : "login");
  const [notice, setNotice] = useState(recoveryLink?.error ?? "");
  const [recoveryToken, setRecoveryToken] = useState(recoveryLink?.token ?? "");
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!recoveryLink) return;
    signOutAdmin();
    // Remove the one-time link credentials from the address bar without navigating.
    window.history.replaceState(window.history.state, "", window.location.pathname);
    if (!recoveryLink.token) return;
    let active = true;
    verifyAdminRecovery(recoveryLink.token, ADMIN_EMAIL)
      .then(() => { if (active) setRecoveryReady(true); })
      .catch((error: unknown) => {
        if (!active) return;
        setRecoveryToken("");
        setAuthMode("login");
        setNotice(error instanceof Error ? error.message : "Request a new password reset email.");
      });
    return () => { active = false; };
  }, [recoveryLink]);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadReviews(token: string) {
    setLoading(true);

    try {
      const data = await fetchPendingReviews(token);
      setReviews((data ?? []) as PendingReview[]);
    } catch (error) {
      signOutAdmin();
      setSession(null);
      setReviews([]);
      setNotice(
        error instanceof Error
          ? error.message
          : "The pending reviews could not be loaded. Please sign in again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialSession?.email.toLowerCase() !== ADMIN_EMAIL) {
      return;
    }

    let active = true;

    fetchPendingReviews(initialSession.accessToken)
      .then((data) => {
        if (active) {
          setReviews((data ?? []) as PendingReview[]);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;

        signOutAdmin();
        setSession(null);
        setReviews([]);
        setNotice(
          error instanceof Error
            ? error.message
            : "The pending reviews could not be loaded. Please sign in again."
        );
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [initialSession]);

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (authBusy) return;
    setNotice("");
    setAuthBusy(true);
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const password = String(form.get("password") ?? "");

    try {
      if (authMode === "reset") {
        await requestAdminPasswordReset(ADMIN_EMAIL);
        setNotice("Password reset email requested. Open the newest email in the ROBIGO Gmail inbox and follow its link. Check Spam if necessary.");
        return;
      }
      if (authMode === "recover") {
        if (!recoveryReady || !recoveryToken) throw new Error("Request a new password reset email.");
        if (password !== String(form.get("confirmPassword") ?? "")) throw new Error("The passwords do not match.");
        await updateAdminPassword(recoveryToken, password);
        setRecoveryToken("");
        setRecoveryReady(false);
        setAuthMode("login");
        setShowPassword(false);
        formElement.reset();
        setNotice("Password updated. Sign in with your new password.");
        return;
      }
      const nextSession = await signInAdmin(ADMIN_EMAIL, password);
      setSession(nextSession);
      await loadReviews(nextSession.accessToken);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The request could not be completed. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function approveReview(id: string) {
    setBusyId(id);
    setNotice("");

    try {
      if (!session) throw new Error("Please sign in again before approving a review.");
      await approveReviewById(session.accessToken, id);
      await loadReviews(session.accessToken);
      setNotice("Review approved and published successfully.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The review could not be approved.");
    } finally {
      setBusyId(null);
    }
  }

  async function rejectReview(id: string) {
    if (!window.confirm("Permanently delete this review?")) {
      return;
    }

    setBusyId(id);
    setNotice("");

    try {
      if (!session) throw new Error("Please sign in again before deleting a review.");
      await deleteReviewById(session.accessToken, id);
      await loadReviews(session.accessToken);
      setNotice("Review deleted successfully.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "The review could not be deleted.");
    } finally {
      setBusyId(null);
    }
  }

  function signOut() {
    signOutAdmin();
    setSession(null);
    setReviews([]);
    setNotice("");
  }

  const isAdmin = session?.email.toLowerCase() === ADMIN_EMAIL;

  if (!isAdmin) {
    return (
      <main className={styles.page}>
        <div className={styles.loginCard}>
          <span className={styles.adminIcon}>
            <ShieldCheck size={28} aria-hidden="true" />
          </span>
          <p className={styles.eyebrow}>ROBIGO private area</p>
          <h1>{authMode === "recover" ? "Set a new password" : authMode === "reset" ? "Reset your password" : "Review approval"}</h1>
          <p className={styles.intro}>
            {authMode === "recover" ? "Choose a new password for the ROBIGO admin account." : authMode === "reset" ? "We will send a secure password reset link to the ROBIGO email address." : "Sign in to approve or reject customer reviews before they appear on the website."}
          </p>

          <form onSubmit={handleAuth} key={authMode}>
            <label>
              Admin email
              <input name="email" type="email" autoComplete="username" value={ADMIN_EMAIL} readOnly />
            </label>

            {authMode !== "reset" && (
              <>
                <label>
                  {authMode === "recover" ? "New password" : "Password"}
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={authMode === "recover" ? "new-password" : "current-password"}
                    minLength={authMode === "recover" ? 8 : undefined}
                    required
                  />
                </label>
                {authMode === "recover" && (
                  <label>
                    Confirm new password
                    <input name="confirmPassword" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required />
                  </label>
                )}
                <label className={styles.showPassword}>
                  <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
                  Show password
                </label>
              </>
            )}

            <button type="submit" disabled={authBusy || (authMode === "recover" && !recoveryReady)}>
              {authBusy ? "Please wait..." : authMode === "recover" ? (recoveryReady ? "Save new password" : "Checking reset link...") : authMode === "reset" ? "Send reset email" : "Sign in"}
            </button>
          </form>

          <button
            className={styles.modeButton}
            type="button"
            disabled={authBusy}
            onClick={() => {
              setNotice("");
              setRecoveryToken("");
              setRecoveryReady(false);
              setShowPassword(false);
              setAuthMode(authMode === "login" ? "reset" : "login");
            }}
          >
            {authMode === "login" ? "Forgot your password?" : "Back to sign in"}
          </button>

          {notice && <p className={styles.notice} role="status">{notice}</p>}
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.dashboard}>
        <header className={styles.dashboardHeader}>
          <div>
            <p className={styles.eyebrow}>ROBIGO administration</p>
            <h1>Pending reviews</h1>
            <p>
              Approve a review to publish it instantly, or delete it permanently.
            </p>
          </div>

          <button className={styles.signOut} type="button" onClick={signOut}>
            <LogOut size={17} aria-hidden="true" />
            Sign out
          </button>
        </header>

        {notice && <p className={styles.notice} role="status">{notice}</p>}

        {loading ? (
          <p className={styles.empty}>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className={styles.empty}>There are no reviews waiting for approval.</p>
        ) : (
          <div className={styles.reviewList}>
            {reviews.map((review) => (
              <article className={styles.reviewCard} key={review.id}>
                <div className={styles.cardTop}>
                  <div>
                    <h2>{review.name}</h2>
                    <p>{review.email}</p>
                  </div>
                  <div className={styles.stars} aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: review.rating }).map((_, index) => (
                      <Star key={index} size={17} fill="currentColor" aria-hidden="true" />
                    ))}
                  </div>
                </div>

                <p className={styles.reviewText}>“{review.review}”</p>

                <dl>
                  <div>
                    <dt>Location</dt>
                    <dd>{review.location}</dd>
                  </div>
                  <div>
                    <dt>Service</dt>
                    <dd>{review.service}</dd>
                  </div>
                  <div>
                    <dt>Received</dt>
                    <dd>
                      {review.created_at
                        ? new Date(review.created_at).toLocaleDateString("en-GB")
                        : "—"}
                    </dd>
                  </div>
                </dl>

                <div className={styles.actions}>
                  <button
                    className={styles.approve}
                    type="button"
                    onClick={() => void approveReview(review.id)}
                    disabled={busyId === review.id}
                  >
                    <Check size={18} aria-hidden="true" />
                    {busyId === review.id ? "Publishing..." : "Approve and publish"}
                  </button>

                  <button
                    className={styles.reject}
                    type="button"
                    onClick={() => void rejectReview(review.id)}
                    disabled={busyId === review.id}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
