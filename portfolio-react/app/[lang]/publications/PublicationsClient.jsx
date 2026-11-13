'use client';

import { useState, useMemo } from 'react';

const PUB_TYPE_OPTIONS = [
  { id: 'all', vi: 'Tất cả ấn phẩm', en: 'All publications' },
  { id: 'journal', vi: 'Bài báo tạp chí', en: 'Journal articles' },
  { id: 'working', vi: 'Công trình đang nghiên cứu', en: 'Working papers' },
  { id: 'conference', vi: 'Kỷ yếu hội thảo', en: 'Conference papers' },
  { id: 'chapter', vi: 'Chương sách', en: 'Book chapters' },
  { id: 'review', vi: 'Bài tổng quan', en: 'Reviews' },
];

export default function PublicationsClient({
  articles = [],
  lang = 'vi',
  sectionTitlesColor = '#8c0303',
  yearTitleBold = true,
  yearTitleColor = '#64748b',
  articleTitleBold = true,
  articleTitleColor = '#1e293b',
  ownerNames = [],
}) {
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // Count publications per type
  const typeCounts = useMemo(() => {
    const counts = { all: articles.length };
    articles.forEach((a) => {
      const t = a.pub_type || 'journal';
      counts[t] = (counts[t] || 0) + 1;
    });
    return counts;
  }, [articles]);

  // Extract all categories sorted alphabetically with counts
  const categoryList = useMemo(() => {
    const map = new Map();
    articles.forEach((a) => {
      const cats = Array.isArray(a.categories) ? a.categories : [];
      cats.forEach((cat) => {
        const key = cat.trim();
        if (!key) return;
        map.set(key, (map.get(key) || 0) + 1);
      });
    });
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name, lang === 'vi' ? 'vi' : 'en'));
  }, [articles, lang]);

  // Filter articles by type, category, and search query
  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((pub) => {
      if (selectedType !== 'all' && (pub.pub_type || 'journal') !== selectedType) {
        return false;
      }
      if (selectedCategory !== 'all') {
        const cats = Array.isArray(pub.categories) ? pub.categories : [];
        if (!cats.some((c) => c.toLowerCase() === selectedCategory.toLowerCase())) {
          return false;
        }
      }
      if (q) {
        const haystack = [
          pub.title,
          pub.journal,
          pub.author,
          pub.abstract,
          ...(pub.categories || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [articles, selectedType, selectedCategory, searchQuery]);

  // Group filtered articles by year
  const { pubsByYear, sortedYears } = useMemo(() => {
    const grouped = {};
    filteredArticles.forEach((pub) => {
      const year = pub.year || '2026';
      if (!grouped[year]) grouped[year] = [];
      grouped[year].push(pub);
    });
    const years = Object.keys(grouped).sort((a, b) => {
      if (a === 'Unknown') return 1;
      if (b === 'Unknown') return -1;
      return parseInt(b, 10) - parseInt(a, 10);
    });
    return { pubsByYear: grouped, sortedYears: years };
  }, [filteredArticles]);

  const handleCopyBibtex = async (id, bibtex) => {
    if (!bibtex) return;
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const resetFilters = () => {
    setSelectedType('all');
    setSelectedCategory('all');
    setSearchQuery('');
  };

  const hasActiveFilter = selectedType !== 'all' || selectedCategory !== 'all' || searchQuery.trim() !== '';

  const formatAuthors = (authorStr) => {
    if (!authorStr) return '';
    let formatted = authorStr;
    if (authorStr.includes(' and ')) {
      const authorsList = authorStr.split(' and ').map((a) => {
        if (a.includes(',')) {
          const parts = a.split(',').map((p) => p.trim());
          return `${parts[1]} ${parts[0]}`;
        }
        return a.trim();
      });
      formatted = authorsList.join(', ').replace(/, ([^,]*)$/, ', and $1');
    }

    if (!ownerNames || ownerNames.length === 0) return formatted;
    const escaped = ownerNames
      .filter(Boolean)
      .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (escaped.length === 0) return formatted;

    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = formatted.split(regex);
    return parts.map((part, idx) =>
      regex.test(part) ? (
        <span key={idx} style={{ color: sectionTitlesColor, fontWeight: 600 }}>
          {part}
        </span>
      ) : (
        part
      )
    );
  };

  const renderSearchBox = (extraStyle = {}) => (
    <div style={{ position: 'relative', width: '100%', ...extraStyle }}>
      <i
        className="fa-solid fa-magnifying-glass"
        style={{
          position: 'absolute',
          left: '12px',
          top: '50%',
          transform: 'translateY(-50%)',
          fontSize: '0.74rem',
          color: '#78716c',
          pointerEvents: 'none',
        }}
      ></i>
      <input
        type="text"
        className="pub-search-input"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder={lang === 'vi' ? 'Tìm bài báo, tạp chí, từ khóa...' : 'Search papers, journals, keywords...'}
        aria-label={lang === 'vi' ? 'Tìm kiếm ấn phẩm' : 'Search publications'}
      />
      {searchQuery && (
        <button
          type="button"
          onClick={() => setSearchQuery('')}
          aria-label={lang === 'vi' ? 'Xóa từ khóa tìm kiếm' : 'Clear search'}
          style={{
            position: 'absolute',
            right: '8px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            padding: '0 4px',
            fontSize: '0.82rem',
            lineHeight: 1,
            color: '#78716c',
            cursor: 'pointer',
          }}
        >
          ×
        </button>
      )}
    </div>
  );

  return (
    <>
      <style>{`
        .publications-layout-root {
          display: grid;
          grid-template-columns: 240px minmax(0, 1fr);
          gap: 2.25rem;
          align-items: start;
          margin-top: 1.5rem;
        }
        .pub-filter-sidebar {
          position: sticky;
          top: 84px;
          align-self: start;
          max-height: calc(100vh - 104px);
          overflow-y: auto;
          padding-right: 0.5rem;
          scrollbar-width: thin;
        }
        .pub-sidebar-heading {
          font-size: 0.92rem;
          font-weight: 700;
          color: #1f1a17;
          margin: 0 0 0.55rem 0;
          letter-spacing: 0.1px;
        }
        .pub-sidebar-rail {
          list-style: none;
          margin: 0;
          padding: 0;
          border-left: 1.5px solid #dccab8;
        }
        .pub-sidebar-btn {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          width: 100%;
          text-align: left;
          background: transparent;
          border: none;
          border-left: 2.5px solid transparent;
          margin-left: -1.5px;
          padding: 5px 8px 5px 12px;
          font-size: 0.875rem;
          line-height: 1.4;
          color: #475569;
          cursor: pointer;
          transition: color 0.15s ease, border-color 0.15s ease, background-color 0.15s ease;
        }
        .pub-sidebar-btn:hover {
          color: #9e0000;
          border-left-color: rgba(158, 0, 0, 0.35);
        }
        .pub-sidebar-btn.is-active {
          color: #c2410c;
          font-weight: 600;
          border-left-color: #c2410c;
        }
        .pub-sidebar-btn.is-empty {
          color: #94a3b8;
        }
        .pub-sidebar-count {
          font-size: 0.8rem;
          color: #57534e;
          font-weight: 400;
          margin-left: 6px;
          font-variant-numeric: tabular-nums;
        }
        .pub-sidebar-btn.is-active .pub-sidebar-count {
          color: #c2410c;
          font-weight: 500;
        }

        /* Borderless, transparent publication cards revealing #FFF1E5 parchment with liquid-glass hover */
        .pub-card-elevated {
          background-color: transparent;
          border: none;
          border-radius: 18px;
          padding: 16px 18px;
          box-shadow: none;
          transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), background 0.25s ease, box-shadow 0.25s ease;
        }
        .pub-card-elevated:hover {
          background: linear-gradient(135deg, rgba(255, 255, 255, 0.44) 0%, rgba(255, 248, 242, 0.20) 100%);
          backdrop-filter: blur(12px) saturate(140%);
          -webkit-backdrop-filter: blur(12px) saturate(140%);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.75),
            0 10px 28px rgba(111, 55, 6, 0.06);
          transform: translateY(-2px);
        }

        /* Borderless Apple Liquid Glass Action Pills */
        .pub-card-elevated .btn-subtle-action,
        .pub-glass-btn {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.68) 0%, rgba(255, 255, 255, 0.34) 100%) !important;
          backdrop-filter: blur(12px) saturate(160%);
          -webkit-backdrop-filter: blur(12px) saturate(160%);
          border: none !important;
          border-radius: 9999px !important;
          padding: 5px 14px !important;
          color: #3f2e24 !important;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.88),
            inset 0 -1px 0 rgba(111, 55, 6, 0.05),
            0 2px 8px rgba(111, 55, 6, 0.07),
            0 1px 2px rgba(0, 0, 0, 0.04) !important;
          transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease, box-shadow 0.2s ease, color 0.2s ease !important;
        }
        .pub-card-elevated .btn-subtle-action:hover,
        .pub-glass-btn:hover {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 245, 238, 0.64) 100%) !important;
          color: #8c0303 !important;
          transform: translateY(-1px);
          box-shadow:
            inset 0 1px 0 #ffffff,
            0 6px 16px rgba(140, 3, 3, 0.12),
            0 2px 4px rgba(0, 0, 0, 0.04) !important;
        }

        .pub-title-link,
        .pub-title-link:hover,
        .pub-card-elevated a,
        .pub-card-elevated a:hover {
          text-decoration: none !important;
        }
        .pub-title-link:hover {
          color: var(--global-hover-color, #8c0303) !important;
        }

        /* Borderless Liquid Glass Capsule Search Input */
        .pub-search-input {
          width: 100%;
          height: 36px;
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.50) 100%);
          backdrop-filter: blur(14px) saturate(160%);
          -webkit-backdrop-filter: blur(14px) saturate(160%);
          border: none;
          border-radius: 9999px;
          padding: 6px 28px 6px 32px;
          font-size: 0.78rem;
          color: #1e293b;
          outline: none;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.95),
            inset 0 -1px 0 rgba(111, 55, 6, 0.04),
            0 2px 10px rgba(111, 55, 6, 0.07),
            0 1px 2px rgba(0, 0, 0, 0.04);
          transition: background 0.2s ease, box-shadow 0.2s ease;
        }
        .pub-search-input::placeholder {
          color: #6b7280;
        }
        .pub-search-input:hover {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.88) 0%, rgba(255, 255, 255, 0.62) 100%);
          box-shadow:
            inset 0 1px 0 #ffffff,
            0 4px 14px rgba(111, 55, 6, 0.09);
        }
        .pub-search-input:focus {
          background: rgba(255, 255, 255, 0.94);
          box-shadow:
            inset 0 1px 0 #ffffff,
            0 4px 16px rgba(140, 3, 3, 0.14),
            0 0 0 2.5px rgba(140, 3, 3, 0.18);
        }

        /* Borderless Liquid Glass Topic / Filter Pills */
        .pub-cat-chip {
          background: linear-gradient(180deg, rgba(255, 255, 255, 0.58) 0%, rgba(255, 255, 255, 0.28) 100%);
          backdrop-filter: blur(10px) saturate(150%);
          -webkit-backdrop-filter: blur(10px) saturate(150%);
          color: #5c4438;
          border: none;
          border-radius: 9999px;
          padding: 4px 11px;
          font-size: 0.73rem;
          font-weight: 500;
          cursor: pointer;
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.82),
            0 1px 5px rgba(111, 55, 6, 0.05);
          transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .pub-cat-chip:hover,
        .pub-cat-chip.is-active {
          background: linear-gradient(135deg, rgba(140, 3, 3, 0.88) 0%, rgba(185, 28, 28, 0.94) 100%);
          color: #ffffff;
          transform: translateY(-1px);
          box-shadow:
            inset 0 1px 0 rgba(255, 255, 255, 0.35),
            0 4px 14px rgba(140, 3, 3, 0.24);
        }

        /* Mobile / Tablet filter strip */
        .pub-mobile-filters {
          display: none;
        }
        @media (max-width: 991px) {
          .publications-layout-root {
            grid-template-columns: 1fr;
            gap: 1.25rem;
          }
          .pub-filter-sidebar {
            display: none;
          }
          .pub-mobile-filters {
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
        }
      `}</style>

      <div className="publications-layout-root">
        {/* Left Sticky Academic Sidebar (Search + Contents + Categories) */}
        <aside className="pub-filter-sidebar" aria-label={lang === 'vi' ? 'Bộ lọc ấn phẩm' : 'Publication filters'}>
          <div style={{ marginBottom: '1.25rem' }}>
            {renderSearchBox()}
          </div>

          <div>
            <h2 className="pub-sidebar-heading">{lang === 'vi' ? 'Mục lục' : 'Contents'}</h2>
          <ul className="pub-sidebar-rail">
            {PUB_TYPE_OPTIONS.map((opt) => {
              const count = typeCounts[opt.id] || 0;
              const isActive = selectedType === opt.id;
              return (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedType(opt.id)}
                    className={`pub-sidebar-btn ${isActive ? 'is-active' : ''} ${opt.id !== 'all' && count === 0 ? 'is-empty' : ''}`}
                  >
                    <span>{lang === 'vi' ? opt.vi : opt.en}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div style={{ marginTop: '1.75rem' }}>
          <h2 className="pub-sidebar-heading">{lang === 'vi' ? 'Chủ đề' : 'Categories'}</h2>
          <ul className="pub-sidebar-rail">
            <li>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`pub-sidebar-btn ${selectedCategory === 'all' ? 'is-active' : ''}`}
              >
                <span>
                  {lang === 'vi' ? 'Tất cả' : 'All'}
                  <span className="pub-sidebar-count">({articles.length})</span>
                </span>
              </button>
            </li>
            {categoryList.map((cat) => {
              const isActive = selectedCategory.toLowerCase() === cat.name.toLowerCase();
              return (
                <li key={cat.name}>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(isActive ? 'all' : cat.name)}
                    className={`pub-sidebar-btn ${isActive ? 'is-active' : ''}`}
                  >
                    <span>
                      {cat.name}
                      <span className="pub-sidebar-count">({cat.count})</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </aside>

      {/* Right Main Column */}
      <div style={{ minWidth: 0 }}>
        {/* Mobile Filters */}
        <div className="pub-mobile-filters mb-3">
          {renderSearchBox({ maxWidth: '280px' })}
          <div className="d-flex flex-wrap gap-2">
            {PUB_TYPE_OPTIONS.filter((o) => o.id === 'all' || (typeCounts[o.id] || 0) > 0).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSelectedType(opt.id)}
                className={`pub-cat-chip ${selectedType === opt.id ? 'is-active' : ''}`}
              >
                {lang === 'vi' ? opt.vi : opt.en}
              </button>
            ))}
          </div>
          {categoryList.length > 0 && (
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`pub-cat-chip ${selectedCategory === 'all' ? 'is-active' : ''}`}
              >
                {lang === 'vi' ? `Tất cả (${articles.length})` : `All (${articles.length})`}
              </button>
              {categoryList.map((cat) => {
                const isActive = selectedCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setSelectedCategory(isActive ? 'all' : cat.name)}
                    className={`pub-cat-chip ${isActive ? 'is-active' : ''}`}
                  >
                    {cat.name} ({cat.count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Filter Summary Bar */}
        <div className="d-flex align-items-center justify-content-end gap-2 mb-2" style={{ fontSize: '0.8rem', color: '#57534e' }}>
          <span>
            {lang === 'vi'
              ? `Hiển thị ${filteredArticles.length} / ${articles.length} ấn phẩm`
              : `Showing ${filteredArticles.length} of ${articles.length} publications`}
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="pub-glass-btn"
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#8c0303',
                cursor: 'pointer',
              }}
            >
              {lang === 'vi' ? 'Xóa lọc' : 'Clear'}
            </button>
          )}
        </div>

        {/* Publications Grouped by Year */}
        <div className="publications">
          {sortedYears.length > 0 ? (
            sortedYears.map((year, yearIndex) => (
              <div key={year} className="mb-5">
                <div
                  className="year-divider d-flex align-items-center w-100"
                  style={{
                    marginTop: yearIndex === 0 ? '0.75rem' : '2.75rem',
                    marginBottom: '1.25rem',
                    gap: '16px',
                  }}
                >
                  <div
                    style={{
                      flexGrow: 1,
                      height: '1.5px',
                      backgroundColor: '#dccab8',
                      borderRadius: '2px',
                    }}
                  />
                  <h2
                    style={{
                      margin: 0,
                      fontSize: '1.35rem',
                      fontWeight: yearTitleBold ? '700' : '400',
                      color: yearTitleColor,
                      lineHeight: 1,
                      letterSpacing: '0.5px',
                      fontVariantNumeric: 'tabular-nums',
                      userSelect: 'none',
                    }}
                  >
                    {year}
                  </h2>
                </div>

                <div className="w-100 pub-list-container">
                  <ol className="bibliography" style={{ listStyleType: 'none', paddingLeft: 0, margin: 0 }}>
                    {pubsByYear[year].map((pub, index) => {
                      const title = pub.title;
                      const authorStr = pub.author || '';
                      const journal = pub.journal;
                      const volume = pub.volume;
                      const pages = pub.pages;
                      const url = pub.url;
                      const pdfUrl = pub.pdf;
                      const preview = pub.preview;
                      const abstractText = pub.abstract;
                      const badgeName = pub.badge_name;
                      const badgeColor = pub.badge_color || '#1e3a8a';
                      const badgeTextColor = pub.badge_text_color || '#ffffff';
                      const categories = Array.isArray(pub.categories) ? pub.categories : [];
                      const itemId = pub.id || `${year}-${index}`;

                      // Hide placeholder "Chưa có data" badges
                      const visibleBadges = (Array.isArray(pub.metric_badges) ? pub.metric_badges : []).filter((b) => {
                        if (typeof b === 'string') return !b.toLowerCase().includes('chưa có data');
                        if (b && typeof b === 'object') {
                          const valStr = String(b.value ?? '').trim().toLowerCase();
                          return valStr !== '' && !valStr.includes('chưa có data');
                        }
                        return false;
                      });

                      return (
                        <li
                          key={itemId}
                          className="pub-card-elevated mb-3 d-flex flex-column flex-md-row w-100"
                          style={{
                            gap: '0.95rem',
                            alignItems: 'flex-start',
                          }}
                        >
                          {/* Left Cover Thumbnail & Badge */}
                          {(preview || badgeName) && (
                            <div
                              className="pub-sidebar w-100"
                              style={{
                                maxWidth: '88px',
                                flexShrink: 0,
                                display: 'flex',
                                flexDirection: 'column',
                                borderRadius: '10px',
                                overflow: 'hidden',
                                border: 'none',
                                backgroundColor: 'rgba(255, 255, 255, 0.3)',
                                minHeight: '98px',
                                boxShadow: '0 4px 14px rgba(111, 55, 6, 0.08)',
                              }}
                            >
                              {preview ? (
                                <div
                                  style={{
                                    width: '100%',
                                    flexGrow: 1,
                                    backgroundImage: `url(/assets/img/${preview})`,
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    minHeight: '72px',
                                  }}
                                />
                              ) : (
                                <div style={{ width: '100%', flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.5 }}>
                                  <i className="fas fa-book-open fa-lg"></i>
                                </div>
                              )}
                              <div
                                style={{
                                  backgroundColor: badgeColor,
                                  color: badgeTextColor,
                                  fontSize: '0.64rem',
                                  padding: '3px 2px',
                                  textAlign: 'center',
                                  fontWeight: 'bold',
                                  textTransform: 'uppercase',
                                  minHeight: '20px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {badgeName || (lang === 'vi' ? 'TẠP CHÍ' : 'JOURNAL')}
                              </div>
                            </div>
                          )}

                          {/* Right Card Content */}
                          <div className="pub-content" style={{ flexGrow: 1, minWidth: 0 }}>
                            <h3 style={{ fontSize: '1.02rem', fontWeight: articleTitleBold ? '700' : '400', lineHeight: '1.4', margin: '0 0 4px 0' }}>
                              {url ? (
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="pub-title-link"
                                  style={{
                                    color: articleTitleColor,
                                    textDecoration: 'none',
                                    display: 'inline-flex',
                                    alignItems: 'baseline',
                                    gap: '5px',
                                  }}
                                >
                                  <span style={{ color: articleTitleColor || 'inherit' }}>{title}</span>
                                  <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '0.7rem', opacity: 0.65 }}></i>
                                </a>
                              ) : (
                                <span style={{ color: articleTitleColor || 'inherit' }}>{title}</span>
                              )}
                            </h3>

                            <div className="author" style={{ color: '#475569', marginTop: '0.1rem', fontSize: '0.84rem' }}>
                              <i className="fa-solid fa-user-pen me-1" style={{ opacity: 0.7 }}></i>
                              {formatAuthors(authorStr)}
                            </div>

                            <div className="periodical d-flex flex-wrap align-items-center gap-2" style={{ marginTop: '0.35rem', fontSize: '0.8rem' }}>
                              {journal && (
                                <span
                                  style={{
                                    background: pub.journal_bg_color || 'linear-gradient(180deg, rgba(254, 226, 226, 0.65) 0%, rgba(254, 202, 202, 0.36) 100%)',
                                    backdropFilter: 'blur(8px)',
                                    WebkitBackdropFilter: 'blur(8px)',
                                    color: pub.journal_color || '#8c0303',
                                    border: 'none',
                                    fontSize: '0.72rem',
                                    fontWeight: '600',
                                    padding: '3px 10px',
                                    borderRadius: '9999px',
                                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 1px 4px rgba(140, 3, 3, 0.07)',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                  }}
                                >
                                  <span
                                    style={{
                                      display: 'inline-block',
                                      width: '13px',
                                      height: '13px',
                                      backgroundColor: 'currentColor',
                                      maskImage: 'url(/assets/img/journal-icon.webp)',
                                      WebkitMaskImage: 'url(/assets/img/journal-icon.webp)',
                                      maskSize: 'contain',
                                      WebkitMaskSize: 'contain',
                                      maskRepeat: 'no-repeat',
                                      WebkitMaskRepeat: 'no-repeat',
                                      maskPosition: 'center',
                                      WebkitMaskPosition: 'center',
                                      verticalAlign: '-1px',
                                      flexShrink: 0,
                                    }}
                                  />
                                  {journal}
                                </span>
                              )}
                              <span style={{ color: '#475569', fontVariantNumeric: 'tabular-nums' }}>
                                {volume ? `Số ${volume}` : ''}
                                {pages ? `${volume ? ', ' : ''}Tr. ${pages}` : ''}
                                {year ? ` (${year})` : ''}
                              </span>
                            </div>

                            {abstractText && (
                              <p
                                style={{
                                  fontSize: '0.83rem',
                                  lineHeight: '1.6',
                                  color: '#475569',
                                  marginTop: '8px',
                                  marginBottom: '8px',
                                  padding: '4px 10px',
                                  borderRadius: '4px',
                                  borderLeft: `2.5px solid ${sectionTitlesColor}`,
                                  textAlign: 'justify',
                                }}
                              >
                                <strong style={{ color: sectionTitlesColor }}>
                                  {lang === 'vi' ? 'Tóm tắt: ' : 'Abstract: '}
                                </strong>
                                {abstractText}
                              </p>
                            )}

                            {/* Populated Metric Badges */}
                            {visibleBadges.length > 0 && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', alignItems: 'center', marginTop: '6px', marginBottom: '6px' }}>
                                {visibleBadges.map((b, bIdx) => {
                                  let text = '';
                                  if (typeof b === 'string') {
                                    text = b;
                                  } else if (b && typeof b === 'object') {
                                    const lbl = b.label || b.name || '';
                                    const val = b.value !== undefined ? String(b.value) : '';
                                    if (lbl && val) {
                                      text = val.startsWith('(') || lbl.endsWith(':') ? `${lbl} ${val}`.trim() : `${lbl}: ${val}`;
                                    } else {
                                      text = lbl || val;
                                    }
                                  }
                                  if (!text) return null;
                                  return (
                                    <span
                                      key={bIdx}
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        padding: '3px 10px',
                                        background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.56) 0%, rgba(255, 248, 240, 0.30) 100%)',
                                        backdropFilter: 'blur(8px)',
                                        WebkitBackdropFilter: 'blur(8px)',
                                        color: '#4a3728',
                                        border: 'none',
                                        borderRadius: '9999px',
                                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.78), 0 1px 4px rgba(111, 55, 6, 0.05)',
                                        fontSize: '0.72rem',
                                        fontWeight: '600',
                                        lineHeight: '1.2',
                                        fontVariantNumeric: 'tabular-nums',
                                        whiteSpace: 'nowrap',
                                      }}
                                    >
                                      {text}
                                    </span>
                                  );
                                })}
                              </div>
                            )}

                            {/* Clickable Category Tags */}
                            {categories.length > 0 && (
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '6px', marginBottom: '6px' }}>
                                {categories.map((cat) => {
                                  const isCatActive = selectedCategory.toLowerCase() === cat.toLowerCase();
                                  return (
                                    <button
                                      key={cat}
                                      type="button"
                                      onClick={() => setSelectedCategory(isCatActive ? 'all' : cat)}
                                      className={`pub-cat-chip ${isCatActive ? 'is-active' : ''}`}
                                    >
                                      #{cat}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            {/* Actions Row */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                              {pdfUrl && (
                                <a
                                  href={pdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-subtle-action"
                                >
                                  <i className="fa-regular fa-file-pdf" style={{ opacity: 0.7 }}></i>
                                  <span>{lang === 'vi' ? 'Xem file PDF' : 'View PDF'}</span>
                                </a>
                              )}
                              {url && (
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn-subtle-action"
                                >
                                  <i className="fa-solid fa-arrow-up-right-from-square" style={{ fontSize: '0.75rem', opacity: 0.65 }}></i>
                                  <span>{lang === 'vi' ? 'Đọc bài báo gốc' : 'Read original article'}</span>
                                </a>
                              )}
                              {pub.bibtex && (
                                <button
                                  type="button"
                                  onClick={() => handleCopyBibtex(itemId, pub.bibtex)}
                                  className="btn-subtle-action"
                                  style={{ cursor: 'pointer' }}
                                >
                                  <i className={copiedId === itemId ? 'fa-solid fa-check' : 'fa-solid fa-quote-right'} style={{ fontSize: '0.75rem', opacity: 0.75 }}></i>
                                  <span>
                                    {copiedId === itemId
                                      ? (lang === 'vi' ? 'Đã sao chép BibTeX' : 'Copied BibTeX')
                                      : 'BibTeX'}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            ))
          ) : (
            <div className="pub-card-elevated text-center py-5">
              <p className="mb-3" style={{ color: '#475569', fontSize: '0.92rem' }}>
                {lang === 'vi'
                  ? 'Không tìm thấy ấn phẩm nào phù hợp với bộ lọc hiện tại.'
                  : 'No publications match the selected filters.'}
              </p>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-subtle-action"
                  style={{ cursor: 'pointer' }}
                >
                  {lang === 'vi' ? 'Hiển thị tất cả ấn phẩm' : 'Show all publications'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}

