import React from 'react';
import { TemplateCustomization } from '@/types/template';

interface PortfolioItem {
  title: string;
  category: string;
  description?: string;
  image: string;
  link?: string;
  date?: string;
}

interface PortfolioTemplateProps {
  data: PortfolioItem[];
  customization: TemplateCustomization;
}

function formatDate(dateString?: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
  }).format(date);
}

export function PortfolioTemplate({ data, customization }: PortfolioTemplateProps) {
  const cssVars = {
    '--color-primary': customization.colors.primary,
    '--color-secondary': customization.colors.secondary,
    '--color-accent': customization.colors.accent,
    '--color-background': customization.colors.background,
    '--color-text': customization.colors.text,
    '--font-heading': customization.fonts.heading,
    '--font-body': customization.fonts.body,
    backgroundColor: customization.colors.background,
  } as React.CSSProperties;

  return (
    <div style={cssVars} className="min-h-screen">
      <style>{`
        .portfolio-header { text-align: center; margin-bottom: 3rem; }
        .portfolio-title {
          font-family: ${customization.fonts.heading};
          font-size: 2.5rem;
          color: ${customization.colors.primary};
          margin-bottom: 0.5rem;
        }
        .portfolio-subtitle {
          font-size: 1.125rem;
          color: ${customization.colors.secondary};
        }
        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 2.5rem;
        }
        .portfolio-card {
          overflow: hidden;
          border-radius: 1rem;
          transition: transform 0.3s, box-shadow 0.3s;
          background: white;
        }
        .portfolio-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }
        .card-image {
          width: 100%;
          height: 240px;
          object-fit: cover;
          background-color: #e5e7eb;
          transition: transform 0.3s;
        }
        .portfolio-card:hover .card-image {
          transform: scale(1.05);
        }
        .card-image-placeholder {
          width: 100%;
          height: 240px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          color: rgba(255, 255, 255, 0.3);
          background: linear-gradient(135deg, ${customization.colors.primary}, ${customization.colors.accent});
        }
        .card-content { padding: 1.75rem; }
        .card-category {
          display: inline-block;
          font-size: 0.7rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: white;
          background: linear-gradient(135deg, ${customization.colors.primary}, ${customization.colors.accent});
          padding: 0.5rem 1rem;
          border-radius: 0.375rem;
          margin-bottom: 0.875rem;
        }
        .card-title {
          font-family: ${customization.fonts.heading};
          font-size: 1.5rem;
          font-weight: 700;
          color: ${customization.colors.text};
          margin-bottom: 0.5rem;
          line-height: 1.3;
        }
        .card-description {
          font-size: 0.95rem;
          color: ${customization.colors.secondary};
          line-height: 1.6;
          margin-bottom: 1rem;
        }
        .card-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 1rem;
          border-top: 1px solid #e5e7eb;
        }
        .card-date {
          font-size: 0.85rem;
          color: ${customization.colors.secondary};
        }
        .card-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: ${customization.colors.primary};
          text-decoration: none;
          font-weight: 600;
          font-size: 0.95rem;
          transition: gap 0.2s;
        }
        .card-link:hover {
          gap: 0.75rem;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="portfolio-header">
          <h1 className="portfolio-title">Portfolio</h1>
          <p className="portfolio-subtitle">Check out my work</p>
        </header>

        <div className="portfolio-grid">
          {data.map((item, idx) => (
            <div key={idx} className="portfolio-card">
              {item.image ? (
                <img src={item.image} alt={item.title} className="card-image" onError={(e) => (e.currentTarget.style.display = 'none')} />
              ) : (
                <div className="card-image-placeholder">✨</div>
              )}

              <div className="card-content">
                {item.category && <div className="card-category">{item.category}</div>}
                <div className="card-title">{item.title}</div>
                {item.description && <div className="card-description">{item.description}</div>}

                <div className="card-meta">
                  {item.date && <div className="card-date">{formatDate(item.date)}</div>}
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noopener noreferrer" className="card-link">
                      View →
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
