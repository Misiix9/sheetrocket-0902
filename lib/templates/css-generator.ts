import { TemplateCustomization } from '@/types/template';

export const generateCustomCSS = (customization: TemplateCustomization): string => {
  const { colors, fonts, layout } = customization;

  const spacingMap = {
    compact: '1rem',
    normal: '2rem',
    spacious: '4rem',
  };

  const alignmentMap = {
    left: 'flex-start',
    center: 'center',
    right: 'flex-end',
  };

  const textAlignMap = {
    left: 'left',
    center: 'center',
    right: 'right',
  };

  return `
    :root {
      --primary-color: ${colors.primary};
      --secondary-color: ${colors.secondary};
      --accent-color: ${colors.accent};
      --background-color: ${colors.background};
      --text-color: ${colors.text};
      
      --heading-font: ${fonts.heading};
      --body-font: ${fonts.body};
      
      --container-spacing: ${spacingMap[layout.spacing]};
      --item-alignment: ${alignmentMap[layout.alignment]};
      --text-alignment: ${textAlignMap[layout.alignment]};
    }

    body {
      background-color: var(--background-color);
      color: var(--text-color);
      font-family: var(--body-font);
    }

    h1, h2, h3, h4, h5, h6 {
      font-family: var(--heading-font);
      color: var(--primary-color);
      text-align: var(--text-alignment);
    }

    .template-container {
      padding: var(--container-spacing);
      max-width: 1200px;
      margin: 0 auto;
    }

    .template-grid {
      display: grid;
      grid-template-columns: repeat(${layout.columns}, minmax(0, 1fr));
      gap: var(--container-spacing);
    }

    @media (max-width: 768px) {
      .template-grid {
        grid-template-columns: 1fr;
      }
    }

    .btn-custom {
      background-color: var(--primary-color);
      color: white;
      padding: 0.5rem 1rem;
      border-radius: 0.375rem;
      transition: opacity 0.2s;
    }

    .btn-custom:hover {
      opacity: 0.9;
    }
  `;
};
