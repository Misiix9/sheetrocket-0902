import { TemplateCustomization } from './template';

export type ProjectCustomization = TemplateCustomization;

export interface ProjectSettings {
  name: string;
  slug: string;
  status: 'ACTIVE' | 'PAUSED' | 'DRAFT';
  customDomain?: string;
}
