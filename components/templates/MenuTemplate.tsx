import React from 'react';
import { TemplateCustomization } from '@/types/template';

interface MenuItem {
  category: string;
  name: string;
  description?: string;
  price: number | string;
  image?: string;
}

interface MenuTemplateProps {
  data: MenuItem[];
  customization: TemplateCustomization;
}

export function MenuTemplate({ data, customization }: MenuTemplateProps) {
  const groupedByCategory = data.reduce(
    (acc, item) => {
      const category = item.category || 'Uncategorized';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(item);
      return acc;
    },
    {} as Record<string, MenuItem[]>
  );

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
        .menu-header { text-align: center; margin-bottom: 3rem; }
        .menu-title { 
          font-family: ${customization.fonts.heading};
          font-size: 2.5rem; 
          color: ${customization.colors.primary};
          margin-bottom: 0.5rem;
        }
        .menu-subtitle { 
          font-size: 1.125rem; 
          color: ${customization.colors.secondary};
        }
        .menu-categories { display: flex; flex-direction: column; gap: 3rem; }
        .menu-category { border-top: 2px solid ${customization.colors.accent}; padding-top: 1.5rem; }
        .menu-category-title { 
          font-family: ${customization.fonts.heading};
          font-size: 1.875rem; 
          color: ${customization.colors.primary};
          margin-bottom: 1.5rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .menu-items {
          display: grid;
          gap: 1.5rem;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        }
        .menu-item {
          background: rgba(37, 99, 235, 0.05);
          padding: 1.25rem;
          border-radius: 0.5rem;
          border-left: 3px solid ${customization.colors.accent};
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .menu-item:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }
        .menu-item-header {
          display: flex;
          justify-content: space-between;
          align-items: start;
          margin-bottom: 0.5rem;
          gap: 1rem;
        }
        .menu-item-name {
          font-family: ${customization.fonts.heading};
          font-size: 1.25rem;
          font-weight: 600;
          color: ${customization.colors.text};
          flex: 1;
        }
        .menu-item-price {
          font-size: 1.25rem;
          font-weight: 700;
          color: ${customization.colors.accent};
          white-space: nowrap;
        }
        .menu-item-description {
          font-size: 0.95rem;
          color: ${customization.colors.secondary};
          line-height: 1.5;
        }
        .menu-item-image {
          width: 100%;
          height: 200px;
          object-fit: cover;
          border-radius: 0.375rem;
          margin-top: 0.75rem;
        }
      `}</style>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="menu-header">
          <h1 className="menu-title">Menu</h1>
          <p className="menu-subtitle">Our delicious offerings</p>
        </header>

        <div className="menu-categories">
          {Object.entries(groupedByCategory).map(([category, items]) => (
            <div key={category} className="menu-category">
              <h2 className="menu-category-title">{category}</h2>
              <div className="menu-items">
                {items.map((item, idx) => (
                  <div key={`${category}-${idx}`} className="menu-item">
                    <div className="menu-item-header">
                      <div className="menu-item-name">{item.name}</div>
                      <div className="menu-item-price">
                        ${typeof item.price === 'string' ? parseFloat(item.price).toFixed(2) : item.price.toFixed(2)}
                      </div>
                    </div>
                    {item.description && <div className="menu-item-description">{item.description}</div>}
                    {item.image && <img src={item.image} alt={item.name} className="menu-item-image" onError={(e) => (e.currentTarget.style.display = 'none')} />}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
