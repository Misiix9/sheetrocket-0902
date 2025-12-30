import { TEMPLATES } from '@/lib/config/templates';
import { TemplateConfig, TemplateCustomization } from '@/types/template';
import * as fs from 'fs/promises';
import * as path from 'path';

const TEMPLATES_DIR = path.join(process.cwd(), 'lib', 'templates');

export async function getTemplateHtml(templateId: string): Promise<string> {
  try {
    const filePath = path.join(TEMPLATES_DIR, `${templateId}.html`);
    const html = await fs.readFile(filePath, 'utf-8');
    return html;
  } catch (error) {
    console.error(`Failed to load template ${templateId}:`, error);
    throw new Error(`Template ${templateId} not found`);
  }
}

export function getTemplateConfig(templateId: string): TemplateConfig | undefined {
  return TEMPLATES[templateId];
}

export function getAvailableTemplates(): TemplateConfig[] {
  return Object.values(TEMPLATES);
}

export function generateCss(customization: TemplateCustomization): string {
  const { colors, fonts, layout } = customization;

  const columnCount = layout.columns;
  const spacingMap = {
    compact: '1rem',
    normal: '2rem',
    spacious: '3rem',
  };
  const gap = spacingMap[layout.spacing];

  const cssVariables = `
    --color-primary: ${colors.primary};
    --color-secondary: ${colors.secondary};
    --color-accent: ${colors.accent};
    --color-background: ${colors.background};
    --color-text: ${colors.text};
    --font-heading: ${fonts.heading};
    --font-body: ${fonts.body};
    --grid-columns: ${columnCount};
    --grid-gap: ${gap};
  `;

  return `:root {
    ${cssVariables}
  }`;
}

export function injectCustomization(html: string, customization: TemplateCustomization): string {
  const css = generateCss(customization);

  const styleTag = `<style>${css}</style>`;

  const headEndIndex = html.indexOf('</head>');
  if (headEndIndex === -1) {
    return styleTag + html;
  }

  return html.slice(0, headEndIndex) + styleTag + html.slice(headEndIndex);
}

export function injectApiUrl(html: string, apiUrl: string): string {
  const script = `<script>window.SHEET_API_URL = "${apiUrl}";</script>`;

  const headEndIndex = html.indexOf('</head>');
  if (headEndIndex === -1) {
    return html + script;
  }

  return html.slice(0, headEndIndex) + script + html.slice(headEndIndex);
}

export async function renderTemplate(
  templateId: string,
  customization: TemplateCustomization,
  apiUrl: string,
  advancedCode?: string
): Promise<string> {
  let html = await getTemplateHtml(templateId);

  html = injectCustomization(html, customization);
  html = injectApiUrl(html, apiUrl);

  if (advancedCode) {
    const headEndIndex = html.indexOf('</head>');
    if (headEndIndex !== -1) {
      html = html.slice(0, headEndIndex) + `<style>${advancedCode}</style>` + html.slice(headEndIndex);
    }
  }

  return html;
}

export function validateTemplateData(
  templateId: string,
  data: Array<Record<string, string | number | boolean | null>>
): { valid: boolean; errors: string[] } {
  const template = getTemplateConfig(templateId);
  if (!template) {
    return { valid: false, errors: ['Template not found'] };
  }

  const errors: string[] = [];
  const requiredKeys = template.requiredFields.filter((f) => f.required).map((f) => f.key);

  for (const item of data) {
    for (const key of requiredKeys) {
      if (!item[key]) {
        errors.push(`Missing required field: ${key}`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
