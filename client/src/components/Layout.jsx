import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function Header() {
  const { user, logout } = useAuth();
  const [installEvt, setInstallEvt] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setInstallEvt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const install = async () => {
    if (!installEvt) return;
    installEvt.prompt();
    setInstallEvt(null);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="logo" to="/">
          <span className="logo-mark">N</span>
          <span>NonaFile</span>
        </Link>

        <nav className="nav">
          <Link to="/#tools">All Tools</Link>
          <Link to="/?cat=pdf#tools">PDF Tools</Link>
          <Link to="/?cat=image#tools">Image Tools</Link>
          <Link to="/?cat=text#tools">Text Tools</Link>
          <Link to="/?cat=calc#tools">Calculators</Link>
          <Link to="/?cat=dev#tools">Dev Tools</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/#about">About</Link>
        </nav>

        <div className="header-actions">
          {installEvt && (
            <button className="btn btn-ghost" onClick={install}>
              Install App
            </button>
          )}
          {user ? (
            <>
              <span className="muted hide-mobile">Hi, {user.name}</span>
              <button className="btn btn-ghost" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn btn-ghost" to="/login">
                Login
              </Link>
              <Link className="btn btn-primary" to="/register">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link className="logo" to="/">
              <span className="logo-mark">N</span>
              <span>NonaFile</span>
            </Link>
            <p className="footer-blurb">
              A focused toolkit for creators & developers — 115 free, privacy-first online tools.
            </p>
            <div className="footer-badges">
              <span>Listed on Sell With boost</span>
              <span>Featured on MakerHunt</span>
            </div>
          </div>

          <div>
            <h4>NonaFile</h4>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/#tools">All Tools</Link>
              <Link to="/?cat=pdf#tools">PDF Tools</Link>
              <Link to="/?cat=image#tools">Image Tools</Link>
              <Link to="/?cat=text#tools">Text Tools</Link>
              <Link to="/?cat=calc#tools">Calculators</Link>
              <Link to="/?cat=dev#tools">Dev Tools</Link>
              <Link to="/blog">Blog</Link>
              <Link to="/#about">About</Link>
              <Link to="/#contact">Contact</Link>
            </div>
          </div>

          <div>
            <h4>Resources</h4>
            <div className="footer-links">
              <Link to="/#faq">FAQ</Link>
              <Link to="/board">Discovery Board</Link>
              <Link to="/privacy">Privacy Policy</Link>
              <Link to="/terms">Terms of Service</Link>
            </div>
          </div>

          <div>
            <h4>Contact</h4>
            <p className="footer-blurb">Questions or feedback? Reach out directly.</p>
            <a className="footer-email" href=" n.waleed.ur.rehman@gmail.com">
              n.waleed.ur.rehman@gmail.com
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} NonaFile. All rights reserved.</span>
          <span>Made with ♥ for Creators.</span>
        </div>
      </div>
    </footer>
  );
}