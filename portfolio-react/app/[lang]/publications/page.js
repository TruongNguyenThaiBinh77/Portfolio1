export const dynamic = 'force-dynamic';
import { getPageContent, getAllArticles, getConfig } from '../../../lib/config';
import ReactMarkdown from 'react-markdown';
import PublicationsClient from './PublicationsClient';

export default async function Publications({ params }) {
  const resolvedParams = await params;
  const lang = resolvedParams.lang || 'vi';
  const config = getConfig(lang);
  const { data: fm, content } = getPageContent('publications.md', lang);

  // Lấy danh sách đầy đủ tất cả bài báo / ấn phẩm từ nguồn dữ liệu dùng chung (Full bài)
  const allArticles = getAllArticles(lang);

  // Clean up markdown content: remove liquid tags and HTML comments
  const cleanContent = content
    .replace(/{%.*?%}/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<div.*?>/g, '')
    .replace(/<\/div>/g, '')
    .trim();

  // Capitalize title
  const rawPageTitle = (lang === 'en' ? fm.title_en : fm.title) || (lang === 'vi' ? 'Ấn phẩm khoa học' : 'Publications');
  const pageTitle = rawPageTitle
    ? rawPageTitle.charAt(0).toUpperCase() + rawPageTitle.slice(1)
    : lang === 'vi'
      ? 'Ấn phẩm khoa học'
      : 'Publications';

  const yearTitleBold = fm.year_title_bold !== false;
  const yearTitleColor = fm.year_title_color || '#64748b';

  const articleTitleBold = fm.article_title_bold !== false;
  const articleTitleColor = fm.article_title_color || '#1e293b';

  const ownerName = [config.first_name, config.middle_name, config.last_name].filter(Boolean).join(' ');
  const reversedOwnerName = [config.last_name, config.middle_name, config.first_name].filter(Boolean).join(' ');
  const ownerNames = [ownerName, reversedOwnerName, 'Trương Nguyễn Thái Bình', 'Truong Nguyen Thai Binh'].filter(Boolean);

  return (
    <div className="container mt-5" role="main" style={{ maxWidth: '1120px', margin: '0 auto' }}>
      <div className="post">
        <header className="post-header mb-4 text-center">
          <h1
            className="title-nexa-rust star-title post-title"
            style={{
              fontSize: 'clamp(30px, 4.2vw, 50px)',
              lineHeight: '1.25',
              marginBottom: '16px',
            }}
          >
            <span className="star-icon">★</span>
            <span>{pageTitle}</span>
            <span className="star-icon">★</span>
          </h1>
          <p className="post-description mb-0 text-center" style={{ fontSize: '1.05rem', color: '#57534e' }}>
            {fm.description ||
              (lang === 'vi'
                ? 'Danh sách đầy đủ các bài báo, nghiên cứu và ấn phẩm khoa học đã được công bố.'
                : 'Full list of published papers, research and scientific publications.')}
          </p>
          <div style={{ width: '60px', height: '4px', backgroundColor: '#6f3706', margin: '16px auto', borderRadius: '2px' }}></div>
        </header>

        <article>
          {cleanContent && <ReactMarkdown>{cleanContent}</ReactMarkdown>}

          <PublicationsClient
            articles={allArticles}
            lang={lang}
            sectionTitlesColor={config.section_titles_color || '#8c0303'}
            yearTitleBold={yearTitleBold}
            yearTitleColor={yearTitleColor}
            articleTitleBold={articleTitleBold}
            articleTitleColor={articleTitleColor}
            ownerNames={ownerNames}
          />
        </article>
      </div>
    </div>
  );
}
