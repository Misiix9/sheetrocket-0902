/* eslint-disable @typescript-eslint/no-explicit-any */
import { TEMPLATES } from '@/lib/config/templates';
import { TemplateConfig, TemplateCustomization, AdvancedCode } from '@/types/template';
import * as fs from 'fs/promises';
import * as path from 'path';
import Handlebars from 'handlebars';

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
  advancedCode?: string | AdvancedCode
): Promise<string> {
  let html = '';
  let customCss = '';
  let customJs = '';

  if (advancedCode) {
    if (typeof advancedCode === 'string') {
      try {
        const parsed = JSON.parse(advancedCode) as AdvancedCode;
        html = parsed.html || (await getTemplateHtml(templateId));
        customCss = parsed.css || '';
        customJs = parsed.js || '';
      } catch (_e) {
        // Fallback to treating it as CSS for backward compatibility
        html = await getTemplateHtml(templateId);
        customCss = advancedCode;
      }
    } else {
      html = advancedCode.html || (await getTemplateHtml(templateId));
      customCss = advancedCode.css || '';
      customJs = advancedCode.js || '';
    }
  } else {
    html = await getTemplateHtml(templateId);
  }

  html = injectCustomization(html, customization);
  html = injectApiUrl(html, apiUrl);

  if (customCss) {
    const headEndIndex = html.indexOf('</head>');
    if (headEndIndex !== -1) {
      html = html.slice(0, headEndIndex) + `<style>${customCss}</style>` + html.slice(headEndIndex);
    }
  }

  if (customJs) {
    const bodyEndIndex = html.indexOf('</body>');
    if (bodyEndIndex !== -1) {
      html = html.slice(0, bodyEndIndex) + `<script>${customJs}</script>` + html.slice(bodyEndIndex);
    } else {
      html = html + `<script>${customJs}</script>`;
    }
  }

  return html;
}

export async function renderTemplateWithData(
  templateId: string,
  data: Array<Record<string, string | number | boolean | null>>,
  customization: TemplateCustomization,
  advancedCode?: string | AdvancedCode
): Promise<string> {
  let html = '';
  let customCss = '';
  let customJs = '';

  if (advancedCode) {
    if (typeof advancedCode === 'string') {
      try {
        const parsed = JSON.parse(advancedCode) as AdvancedCode;
        html = parsed.html || (await getTemplateHtml(templateId));
        customCss = parsed.css || '';
        customJs = parsed.js || '';
      } catch (_e) {
        // Fallback to treating it as CSS
        html = await getTemplateHtml(templateId);
        customCss = advancedCode;
      }
    } else {
      html = advancedCode.html || (await getTemplateHtml(templateId));
      customCss = advancedCode.css || '';
      customJs = advancedCode.js || '';
    }
  } else {
    html = await getTemplateHtml(templateId);
  }

  const template = Handlebars.compile(html);
  const rendered = template({ data, customization });

  let finalHtml = injectCustomization(rendered, customization);

  if (customCss) {
    const headEndIndex = finalHtml.indexOf('</head>');
    if (headEndIndex !== -1) {
      finalHtml = finalHtml.slice(0, headEndIndex) + `<style>${customCss}</style>` + finalHtml.slice(headEndIndex);
    }
  }

  if (customJs) {
    const bodyEndIndex = finalHtml.indexOf('</body>');
    if (bodyEndIndex !== -1) {
      finalHtml = finalHtml.slice(0, bodyEndIndex) + `<script>${customJs}</script>` + finalHtml.slice(bodyEndIndex);
    } else {
      finalHtml = finalHtml + `<script>${customJs}</script>`;
    }
  }

  return finalHtml;
}

export function registerHandlebarsHelpers(): void {
  Handlebars.registerHelper('groupBy', function (arr: any[], key: string) {
    const grouped: Record<string, any[]> = {};
    arr.forEach((item: any) => {
      const groupKey = item[key] || 'Uncategorized';
      if (!grouped[groupKey]) {
        grouped[groupKey] = [];
      }
      grouped[groupKey].push(item);
    });
    return Object.entries(grouped).map(([groupName, items]) => ({
      name: groupName,
      items,
    }));
  });

  Handlebars.registerHelper('formatPrice', function (price: number | string) {
    const num = typeof price === 'string' ? parseFloat(price) : price;
    return new Handlebars.SafeString(`$${num.toFixed(2)}`);
  });

  Handlebars.registerHelper('formatDate', function (date: string | Date) {
    if (!date) return '';
    const d = new Date(date);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
    }).format(d);
  });

  Handlebars.registerHelper('eq', function (a: any, b: any) {
    return a === b;
  });

  Handlebars.registerHelper('if', function (this: any, condition: any, options: any) {
    if (condition) {
      return options.fn(this);
    } else {
      return options.inverse(this);
    }
  });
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
