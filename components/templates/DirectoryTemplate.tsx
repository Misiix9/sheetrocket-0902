import React from 'react';
import { TemplateCustomization } from '@/types/template';

interface DirectoryItem {
  name: string;
  category: string;
  description?: string;
  phone: string;
  email?: string;
  website?: string;
  image?: string;
}

interface DirectoryTemplateProps {
  data: DirectoryItem[];
  customization: TemplateCustomization;
}

function createContactIcon(type: 'phone' | 'email' | 'website'): string {
  const icons = {
    phone: '☎',
    email: '✉',
    website: '🌐',
  };
  return icons[type];
}

export function DirectoryTemplate({ data, customization }: DirectoryTemplateProps) {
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
        .directory-header { text-align: center; margin-bottom: 3rem; }
        .directory-title {
          font-family: ${customization.fonts.heading};
          font-size: 2.5rem;
          color: ${customization.colors.primary};
          margin-bottom: 0.5rem;
        }
        .directory-subtitle {
          font-size: 1.125rem;
          color: ${customization.colors.secondary};
        }
        .directory-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 2rem;
        }
        .directory-card {
          background: white;
          border-radius: 0.75rem;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          transition: transform 0.2s, box-shadow 0.2s;
          border-top: 4px solid ${customization.colors.accent};
        }
        .directory-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 24px rgba(0, 0, 0, 0.15);
        }
        .card-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
          background-color: ${customization.colors.primary};
        }
        .card-image-placeholder {
          width: 100%;
          height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 3rem;
          color: rgba(255, 255, 255, 0.3);
          background-color: ${customization.colors.primary};
        }
        .card-content { padding: 1.5rem; }
        .card-category {
          display: inline-block;
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: white;
          background-color: ${customization.colors.primary};
          padding: 0.375rem 0.75rem;
          border-radius: 9999px;
          margin-bottom: 0.75rem;
        }
        .card-name {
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
          margin-bottom: 1.25rem;
        }
        .card-contact {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .contact-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
          color: ${customization.colors.text};
        }
        .contact-icon {
          width: 20px;
          height: 20px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: ${customization.colors.primary};
          flex-shrink: 0;
        }
        .contact-link {
          color: ${customization.colors.primary};
          text-decoration: none;
          word-break: break-all;
        }
        .contact-link:hover {
          text-decoration: underline;
        }
      `}</style>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <header className="directory-header">
          <h1 className="directory-title">Directory</h1>
          <p className="directory-subtitle">Find businesses and services</p>
        </header>

        <div className="directory-grid">
          {data.map((item, idx) => (
            <div key={idx} className="directory-card">
              {item.image ? (
                <img src={item.image} alt={item.name} className="card-image" onError={(e) => (e.currentTarget.style.display = 'none')} />
              ) : (
                <div className="card-image-placeholder">📋</div>
              )}

              <div className="card-content">
                {item.category && <div className="card-category">{item.category}</div>}
                <div className="card-name">{item.name}</div>
                {item.description && <div className="card-description">{item.description}</div>}

                <div className="card-contact">
                  {item.phone && (
                    <div className="contact-item">
                      <span className="contact-icon">{createContactIcon('phone')}</span>
                      <a href={`tel:${item.phone}`} className="contact-link">
                        {item.phone}
                      </a>
                    </div>
                  )}
                  {item.email && (
                    <div className="contact-item">
                      <span className="contact-icon">{createContactIcon('email')}</span>
                      <a href={`mailto:${item.email}`} className="contact-link">
                        {item.email}
                      </a>
                    </div>
                  )}
                  {item.website && (
                    <div className="contact-item">
                      <span className="contact-icon">{createContactIcon('website')}</span>
                      <a href={item.website} target="_blank" rel="noopener noreferrer" className="contact-link">
                        Visit Website
                      </a>
                    </div>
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
