export type TemplateId = 'menu' | 'directory' | 'portfolio';

export interface TemplateField {
  key: string;
  name: string;
  description: string;
  type: 'text' | 'number' | 'image' | 'email' | 'phone' | 'url' | 'date';
  required: boolean;
  example: string;
}

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  description: string;
  preview: string;
  category: 'business' | 'showcase' | 'directory';
  requiredFields: TemplateField[];
  defaultCustomization: TemplateCustomization;
  thumbnailUrl?: string;
}

export interface TemplateCustomization {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  layout: {
    columns: 1 | 2 | 3;
    spacing: 'compact' | 'normal' | 'spacious';
    alignment: 'left' | 'center' | 'right';
  };
}

export interface AdvancedCode {
  html: string;
  css: string;
  js: string;
}

export interface TemplateInstance {
  id: TemplateId;
  customization: TemplateCustomization;
  advancedCode?: AdvancedCode;
}
