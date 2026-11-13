'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { usePathname, useParams } from 'next/navigation';
import Link from 'next/link';

const subscribeBgMode = (callback) => {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('bg-mode-change', callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener('bg-mode-change', callback);
    window.removeEventListener('storage', callback);
  };
};

const getBgModeSnapshot = () => {
  if (typeof document === 'undefined') return 'default';
  return document.documentElement.getAttribute('data-bg-mode') === 'white' ? 'white' : 'default';
};

const getBgModeServerSnapshot = () => 'default';

export default function Navbar({ config }) {
  const pathname = usePathname() || '';
  const params = useParams();
  const lang = params.lang || 'vi';
  const bgMode = useSyncExternalStore(subscribeBgMode, getBgModeSnapshot, getBgModeServerSnapshot);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('portfolio_bg_mode');
      const currentAttr = document.documentElement.getAttribute('data-bg-mode');
      if (saved === 'white' && currentAttr !== 'white') {
        document.documentElement.setAttribute('data-bg-mode', 'white');
        window.dispatchEvent(new Event('bg-mode-change'));
      } else if (saved !== 'white' && currentAttr === 'white') {
        document.documentElement.removeAttribute('data-bg-mode');
        window.dispatchEvent(new Event('bg-mode-change'));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleBgMode = () => {
    const next = bgMode === 'white' ? 'default' : 'white';
    try {
      if (next === 'white') {
        document.documentElement.setAttribute('data-bg-mode', 'white');
        localStorage.setItem('portfolio_bg_mode', 'white');
      } else {
        document.documentElement.removeAttribute('data-bg-mode');
        localStorage.setItem('portfolio_bg_mode', 'default');
      }
      window.dispatchEvent(new Event('bg-mode-change'));
    } catch {
      // Ignore storage errors
    }
  };

  // Determine current path without the language prefix for matching
  const currentPath = pathname.replace(/^\/(vi|en)/, '') || '/';
  
  const navNames = lang === 'en' ? (config.nav_names_en || config.nav_names || {}) : (config.nav_names || {});

  const isPartyCell = 
    currentPath === '/chibo' || 
    currentPath.toLowerCase() === '/partycell' || 
    currentPath === '/tu-tuong';

  const partyCellHref = lang === 'vi' ? `/${lang}/chibo` : `/${lang}/partycell`;

  // Determine language toggle target
  let toggleTarget = currentPath === '/' ? '' : currentPath;
  if (lang === 'vi') {
    if (toggleTarget === '/chibo' || toggleTarget === '/tu-tuong') {
      toggleTarget = '/partycell';
    }
  } else {
    if (toggleTarget.toLowerCase() === '/partycell' || toggleTarget === '/tu-tuong') {
      toggleTarget = '/chibo';
    }
  }

  return (
    <ul className="navbar-nav navbar-menu-list flex-nowrap align-items-center">
      <li className={`nav-item ${currentPath === '/' ? 'active' : ''}`}>
        <Link className="nav-link" href={`/${lang}`}>
          {navNames.about || "about"}
          {currentPath === '/' && <span className="sr-only">(current)</span>}
        </Link>
      </li>
      <li className={`nav-item ${currentPath === '/cv' ? 'active' : ''}`}>
        <Link className="nav-link" href={`/${lang}/cv`}>
          {navNames.cv || "Curriculum Vitae"}
          {currentPath === '/cv' && <span className="sr-only">(current)</span>}
        </Link>
      </li>
      <li className={`nav-item ${currentPath === '/achievements' || currentPath === '/teaching' ? 'active' : ''}`}>
        <Link className="nav-link" href={`/${lang}/achievements`}>
          {navNames.teachings || (lang === 'vi' ? 'Thành tích' : 'Achievements')}
          {(currentPath === '/achievements' || currentPath === '/teaching') && <span className="sr-only">(current)</span>}
        </Link>
      </li>
      <li className={`nav-item ${currentPath === '/publications' ? 'active' : ''}`}>
        <Link className="nav-link" href={`/${lang}/publications`}>
          {navNames.publications || "publications"}
          {currentPath === '/publications' && <span className="sr-only">(current)</span>}
        </Link>
      </li>
      <li className={`nav-item ${currentPath === '/repositories' ? 'active' : ''}`}>
        <Link className="nav-link" href={`/${lang}/repositories`}>
          {navNames.repositories || "repositories"}
          {currentPath === '/repositories' && <span className="sr-only">(current)</span>}
        </Link>
      </li>
      <li className={`nav-item ${isPartyCell ? 'active' : ''}`}>
        <Link className="nav-link" href={partyCellHref}>
          {navNames.chibo || navNames.tu_tuong || (lang === 'vi' ? 'Chi bộ' : 'Party Cell')}
          {isPartyCell && <span className="sr-only">(current)</span>}
        </Link>
      </li>
      
      {/* Language Flag Toggle & Background Mode Toggle */}
      <li className="nav-item nav-lang-divider" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        <Link 
          href={lang === 'vi' ? `/en${toggleTarget}` : `/vi${toggleTarget}`} 
          className="btn btn-sm btn-lang-toggle" 
          style={{ 
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '9999px',
            padding: '0 7px',
            height: '26px',
            transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          title={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
          aria-label={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
        >
          {lang === 'vi' ? (
            /* UK Union Jack Flag SVG for English */
            <svg width="20" height="14" viewBox="0 0 60 40" style={{ borderRadius: '3px', display: 'block', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.18)' }} aria-hidden="true">
              <clipPath id="uk-clip"><rect width="60" height="40" rx="4" /></clipPath>
              <g clipPath="url(#uk-clip)">
                <rect width="60" height="40" fill="#012169" />
                <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="7" />
                <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="4" />
                <path d="M30,0 V40 M0,20 H60" stroke="#FFFFFF" strokeWidth="11" />
                <path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="6.5" />
              </g>
            </svg>
          ) : (
            /* Vietnam Flag SVG */
            <svg width="20" height="14" viewBox="0 0 60 40" style={{ borderRadius: '3px', display: 'block', boxShadow: '0 0 0 0.5px rgba(0,0,0,0.18)' }} aria-hidden="true">
              <rect width="60" height="40" rx="4" fill="#DA251D" />
              <polygon
                points="30,9 32.8,17.6 41.8,17.6 34.5,22.9 37.3,31.5 30,26.2 22.7,31.5 25.5,22.9 18.2,17.6 27.2,17.6"
                fill="#FFFF00"
              />
            </svg>
          )}
        </Link>
        <button
          type="button"
          onClick={toggleBgMode}
          className={`btn btn-sm btn-bg-toggle ${bgMode === 'white' ? 'is-white-mode' : ''}`}
          aria-pressed={bgMode === 'white'}
          aria-label={
            bgMode === 'white'
              ? (lang === 'vi' ? 'Khôi phục nền màu mặc định' : 'Restore default background')
              : (lang === 'vi' ? 'Đổi nền sang màu trắng' : 'Switch background to white')
          }
          title={
            bgMode === 'white'
              ? (lang === 'vi' ? 'Khôi phục nền màu mặc định' : 'Restore default background')
              : (lang === 'vi' ? 'Đổi nền sang màu trắng' : 'Switch background to white')
          }
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '9999px',
            padding: '0 7px',
            height: '26px',
            minWidth: '28px',
            transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
            cursor: 'pointer',
          }}
        >
          {/* Dual Swatch SVG (#FFF1E5 Beige vs #FFFFFF White) */}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
            <path d="M12 3a9 9 0 0 0 0 18V3z" fill={bgMode === 'white' ? '#f3dfd0' : '#FFF1E5'} />
            <path d="M12 3a9 9 0 0 1 0 18V3z" fill="#FFFFFF" />
            <line x1="12" y1="3" x2="12" y2="21" stroke="currentColor" strokeWidth="1.25" opacity="0.65" />
          </svg>
        </button>
      </li>
    </ul>
  );
}
