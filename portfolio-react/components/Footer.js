'use client';

import { useState } from 'react';

export default function Footer({ config = {}, cv = {}, lang = 'vi' }) {
  const [copiedEmail, setCopiedEmail] = useState('');

  const isEn = lang === 'en';

  const fullName =
    (isEn && cv?.name_en)
      ? cv.name_en
      : [config.first_name, config.middle_name, config.last_name]
          .filter(Boolean)
          .join(' ') ||
        (isEn ? 'Truong Nguyen Thai Binh' : 'Trương Nguyễn Thái Bình');

  const label = cv?.label || (isEn ? 'Software Engineer' : 'Kỹ sư Phần mềm');
  const location = cv?.location || '';

  // Mỗi email một dòng (cv.email có thể chứa nhiều email, ngăn cách bởi xuống dòng)
  const emails = String(cv?.email || 'truongnguyenthaibinh1050@gmail.com')
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const handleCopy = async (mail) => {
    try {
      await navigator.clipboard.writeText(mail);
      setCopiedEmail(mail);
      setTimeout(() => setCopiedEmail(''), 2000);
    } catch (error) {
      console.error('Unable to copy email:', error);
    }
  };

  return (
    <footer className="site-footer mt-5" role="contentinfo">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .site-footer {
          position: relative;
          background: linear-gradient(180deg, var(--global-bg-color, #fff) 0%, rgba(153, 148, 5, 0.06) 100%);
          border-top: 3px solid var(--global-theme-color, #999405);
          color: var(--global-text-color, #334155);
          font-size: 0.92rem;
          transition: background-color 0.22s ease;
        }
        html[data-bg-mode="white"] .site-footer {
          background: #ffffff !important;
        }
        .site-footer-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(300px, auto);
          align-items: center;
          gap: 24px;
          padding: 18px 0 14px;
        }
        .site-footer-title {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--global-theme-color, #999405);
          margin-bottom: 8px;
        }
        .site-footer-name {
          font-size: 1.15rem;
          font-weight: 700;
          color: var(--global-text-color, #1e293b);
          margin-bottom: 2px;
        }
        .site-footer-label {
          color: var(--global-text-color-light, #64748b);
          margin-bottom: 6px;
        }
        .site-footer-loc {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--global-text-color-light, #64748b);
        }
        .site-footer-mail {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 7px 12px;
          margin-bottom: 4px;
          border: none;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.52);
          box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.8), 0 1px 5px rgba(0, 0, 0, 0.05);
          transition: transform 0.2s, box-shadow 0.2s, background-color 0.2s;
        }
        .site-footer-mail:hover {
          background: rgba(255, 255, 255, 0.85);
          box-shadow: inset 0 1px 0 #ffffff, 0 3px 10px rgba(0, 0, 0, 0.07);
        }
        .site-footer-mail a {
          flex: 1;
          min-width: 0;
          color: var(--global-text-color, #334155);
          font-weight: 500;
          text-decoration: none;
          overflow-wrap: anywhere;
        }
        .site-footer-mail a:hover {
          color: var(--global-theme-color, #999405);
        }
        .site-footer-copy-btn {
          background: transparent;
          border: 0;
          padding: 2px 4px;
          cursor: pointer;
          color: var(--global-text-color-light, #94a3b8);
          font-size: 0.85rem;
          transition: color 0.2s;
        }
        .site-footer-copy-btn:hover {
          color: var(--global-theme-color, #999405);
        }
        .site-footer-bottom {
          border-top: 1px solid var(--global-divider-color, rgba(0, 0, 0, 0.08));
          padding: 10px 0;
          display: flex;
          justify-content: center;
          align-items: center;
          text-align: center;
          flex-wrap: wrap;
          gap: 8px;
          color: var(--global-text-color-light, #64748b);
          font-size: 0.84rem;
        }
        @media (max-width: 767.98px) {
          .site-footer-grid {
            grid-template-columns: 1fr;
            gap: 16px;
            padding: 18px 0 12px;
          }
          .site-footer-bottom {
            justify-content: center;
            text-align: center;
          }
        }
      `,
        }}
      />
      <div className="container">
        <div className="site-footer-grid">
          {/* Giới thiệu */}
          <div>
            <div className="site-footer-name">{fullName}</div>
            <div className="site-footer-label">{label}</div>
            {location && (
              <div className="site-footer-loc">
                <i
                  className="fas fa-location-dot"
                  style={{ color: 'var(--global-theme-color, #999405)' }}
                  aria-hidden="true"
                ></i>
                <span>{location}</span>
              </div>
            )}
          </div>

          {/* Liên hệ: mỗi email một dòng */}
          <div>
            <div className="site-footer-title">{isEn ? 'Contact' : 'Liên hệ'}</div>
            {emails.map((mail) => (
              <div className="site-footer-mail" key={mail}>
                <i
                  className="fas fa-envelope"
                  style={{ color: 'var(--global-theme-color, #999405)' }}
                  aria-hidden="true"
                ></i>
                <a href={`mailto:${mail}`}>{mail}</a>
                <button
                  type="button"
                  className="site-footer-copy-btn"
                  onClick={() => handleCopy(mail)}
                  title={isEn ? 'Copy email' : 'Sao chép email'}
                  aria-label={isEn ? 'Copy email' : 'Sao chép email'}
                  style={copiedEmail === mail ? { color: '#10b981' } : undefined}
                >
                  <i className={copiedEmail === mail ? 'fas fa-check' : 'far fa-copy'} aria-hidden="true"></i>
                  {copiedEmail === mail && (
                    <span style={{ marginLeft: '4px', fontSize: '0.75rem', fontWeight: 600 }}>
                      {isEn ? 'Copied!' : 'Đã chép!'}
                    </span>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="site-footer-bottom">
          <span>
            &copy; 2026 <strong style={{ color: 'var(--global-text-color, #1e293b)' }}>{fullName}</strong>.{' '}
            {isEn ? 'All rights reserved.' : 'Tất cả các quyền được bảo lưu.'}
          </span>
        </div>
      </div>
    </footer>
  );
}
