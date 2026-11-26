import { useEffect, useMemo, useState } from "react";
import Scroll from "./components/Scroll";
import { ENQUIRY_TYPES } from "./enquiryTypes";
import { supabase } from "./lib/supabase";
import "./App.css";

function hasSupabaseConfig() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
  return Boolean(url && key && key !== "YOUR_ANON_KEY");
}

export default function App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [signingIn, setSigningIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [activeKey, setActiveKey] = useState(ENQUIRY_TYPES[0].key);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const configured = useMemo(() => hasSupabaseConfig(), []);

  const activeType = useMemo(
    () => ENQUIRY_TYPES.find((type) => type.key === activeKey) ?? ENQUIRY_TYPES[0],
    [activeKey]
  );

  useEffect(() => {
    if (!configured) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!mounted) return;
        if (sessionError) setAuthError(sessionError.message);
        setSession(data.session ?? null);
        setAuthLoading(false);
      })
      .catch((sessionError) => {
        if (!mounted) return;
        setAuthError(
          sessionError instanceof TypeError
            ? "Cannot reach Supabase. Check that the dashboard and Supabase URL use compatible HTTP/HTTPS protocols."
            : sessionError.message || "Unable to check the login session."
        );
        setSession(null);
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  useEffect(() => {
    if (!configured || !session) return;

    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      const { data, error: fetchError } = await supabase
        .from(activeType.table)
        .select("*")
        .order("created_at", { ascending: false });

      if (cancelled) return;

      if (fetchError) {
        setError(fetchError.message || "Failed to load enquiries.");
        setItems([]);
      } else {
        setItems(Array.isArray(data) ? data : []);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [activeType, configured, session]);

  async function handleSignIn(event) {
    event.preventDefault();
    setSigningIn(true);
    setAuthError("");
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) setAuthError(signInError.message);
    } catch (signInError) {
      setAuthError(
        signInError instanceof TypeError
          ? "Network error: the browser cannot reach Supabase. If this page is HTTPS, the HTTP Supabase URL is blocked as mixed content."
          : signInError.message || "Unable to sign in."
      );
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    setAuthError("");
    await supabase.auth.signOut();
    setItems([]);
    setError("");
    setMenuOpen(false);
  }

  return (
    <div className="app">
      <header className="app__header">
        <div className="app__header-slot">
          {configured && !authLoading && session && (
            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          )}
        </div>

        <div className="app__header-center">
          <p className="app__eyebrow">SR Realty</p>
          <h1 className="app__title">Enquiry Dashboard</h1>
          <p className="app__subtitle">{activeType?.label}</p>
        </div>

        <div className="app__header-slot" />
      </header>

      {menuOpen && session && (
        <>
          <button
            type="button"
            className="menu-overlay"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          />
          <nav className="enquiry-menu enquiry-menu--drawer" aria-label="Enquiry types">
            <div className="enquiry-menu__head">
              <span>Enquiry Types</span>
              <button type="button" className="menu-close" onClick={() => setMenuOpen(false)}>
                Close
              </button>
            </div>

            <div className="menu-account">
              <span className="menu-account__name">{session.user.email}</span>
              <button type="button" className="auth-bar__button" onClick={handleSignOut}>
                Logout
              </button>
            </div>

            <p className="menu-section__title">Enquiry Types</p>
            {ENQUIRY_TYPES.map((type) => {
              const active = type.key === activeKey;
              return (
                <button
                  key={type.key}
                  type="button"
                  className={`enquiry-menu__item${active ? " is-active" : ""}`}
                  style={{ "--accent": type.accent }}
                  onClick={() => {
                    setActiveKey(type.key);
                    setMenuOpen(false);
                  }}
                >
                  <span className="enquiry-menu__label">{type.label}</span>
                  <span className="enquiry-menu__table">{type.table}</span>
                </button>
              );
            })}
          </nav>
        </>
      )}

      {!configured && (
        <div className="notice notice--warning">
          Add your Supabase anon key in <code>.env</code> as
          <code>VITE_SUPABASE_ANON_KEY</code>, then restart the dev server.
        </div>
      )}

      {configured && authLoading && <div className="notice">Checking session...</div>}

      {configured && !authLoading && !session && (
        <form className="login-card" onSubmit={handleSignIn}>
          <h2 className="login-card__title">Staff sign in</h2>
          <p className="login-card__text">
            This dashboard uses your authenticated Supabase session. Do not use anonymous
            read policies for private enquiry data.
          </p>
          <label className="login-card__field">
            <span>Email</span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label className="login-card__field">
            <span>Password</span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {authError && <div className="notice notice--error">Error: {authError}</div>}
          <button type="submit" className="login-card__submit" disabled={signingIn}>
            {signingIn ? "Signing in..." : "Sign in"}
          </button>
        </form>
      )}

      {configured && !authLoading && session && (
        <>
          {error && <div className="notice notice--error">Error: {error}</div>}
          {loading && <div className="notice">Loading {activeType.label}...</div>}
          {!loading && !error && <Scroll items={items} type={activeType} />}
        </>
      )}
    </div>
  );
}
