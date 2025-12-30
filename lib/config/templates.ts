import { TemplateConfig, TemplateCustomization } from '@/types/template';

const defaultCustomization: TemplateCustomization = {
  colors: {
    primary: '#2563eb',
    secondary: '#64748b',
    accent: '#f59e0b',
    background: '#ffffff',
    text: '#1f2937',
  },
  fonts: {
    heading: 'Inter, system-ui, sans-serif',
    body: 'Inter, system-ui, sans-serif',
  },
  layout: {
    columns: 2,
    spacing: 'normal',
    alignment: 'center',
  },
};

export const TEMPLATES: Record<string, TemplateConfig> = {
  menu: {
    id: 'menu',
    name: 'Restaurant Menu',
    description: 'Display your restaurant menu with items, descriptions, and prices',
    preview: 'Classic menu layout with categories and pricing',
    category: 'business',
    requiredFields: [
      {
        key: 'category',
        name: 'Category',
        description: 'Menu category (e.g., Appetizers, Entrees)',
        type: 'text',
        required: true,
        example: 'Appetizers',
      },
      {
        key: 'name',
        name: 'Item Name',
        description: 'Name of the menu item',
        type: 'text',
        required: true,
        example: 'Grilled Salmon',
      },
      {
        key: 'description',
        name: 'Description',
        description: 'Short description of the item',
        type: 'text',
        required: false,
        example: 'Fresh Atlantic salmon with lemon butter sauce',
      },
      {
        key: 'price',
        name: 'Price',
        description: 'Price of the item',
        type: 'number',
        required: true,
        example: '24.99',
      },
      {
        key: 'image',
        name: 'Image URL',
        description: 'URL to item image',
        type: 'image',
        required: false,
        example: 'https://example.com/salmon.jpg',
      },
    ],
    defaultCustomization: {
      ...defaultCustomization,
      colors: {
        ...defaultCustomization.colors,
        primary: '#8b4513',
        accent: '#d4af37',
      },
    },
  },

  directory: {
    id: 'directory',
    name: 'Business Directory',
    description: 'Showcase businesses, professionals, or service providers in a directory format',
    preview: 'Card-based layout for listings with contact information',
    category: 'directory',
    requiredFields: [
      {
        key: 'name',
        name: 'Business/Professional Name',
        description: 'Name of the business or professional',
        type: 'text',
        required: true,
        example: 'Jane Smith Realty',
      },
      {
        key: 'category',
        name: 'Category',
        description: 'Business category',
        type: 'text',
        required: true,
        example: 'Real Estate',
      },
      {
        key: 'description',
        name: 'Description',
        description: 'Business description or specialties',
        type: 'text',
        required: false,
        example: 'Specializing in residential properties',
      },
      {
        key: 'phone',
        name: 'Phone',
        description: 'Contact phone number',
        type: 'phone',
        required: true,
        example: '(555) 123-4567',
      },
      {
        key: 'email',
        name: 'Email',
        description: 'Contact email address',
        type: 'email',
        required: false,
        example: 'jane@example.com',
      },
      {
        key: 'website',
        name: 'Website',
        description: 'Business website URL',
        type: 'url',
        required: false,
        example: 'https://example.com',
      },
      {
        key: 'image',
        name: 'Photo URL',
        description: 'URL to business photo or logo',
        type: 'image',
        required: false,
        example: 'https://example.com/photo.jpg',
      },
    ],
    defaultCustomization: {
      ...defaultCustomization,
      layout: {
        columns: 3,
        spacing: 'normal',
        alignment: 'center',
      },
    },
  },

  portfolio: {
    id: 'portfolio',
    name: 'Portfolio / Showcase',
    description: 'Showcase your work, projects, or creative portfolio',
    preview: 'Grid-based layout for displaying projects and work samples',
    category: 'showcase',
    requiredFields: [
      {
        key: 'title',
        name: 'Project Title',
        description: 'Title of the project or work',
        type: 'text',
        required: true,
        example: 'Website Redesign',
      },
      {
        key: 'category',
        name: 'Category',
        description: 'Project category',
        type: 'text',
        required: true,
        example: 'Web Design',
      },
      {
        key: 'description',
        name: 'Description',
        description: 'Project description and details',
        type: 'text',
        required: false,
        example: 'Redesigned company website with modern aesthetics',
      },
      {
        key: 'image',
        name: 'Project Image URL',
        description: 'URL to project image or screenshot',
        type: 'image',
        required: true,
        example: 'https://example.com/project.jpg',
      },
      {
        key: 'link',
        name: 'Project Link',
        description: 'Link to live project or case study',
        type: 'url',
        required: false,
        example: 'https://example.com/project',
      },
      {
        key: 'date',
        name: 'Date',
        description: 'Project completion date',
        type: 'date',
        required: false,
        example: '2024-01-15',
      },
    ],
    defaultCustomization: {
      ...defaultCustomization,
      layout: {
        columns: 3,
        spacing: 'spacious',
        alignment: 'center',
      },
    },
  },
};

export function getTemplate(templateId: string): TemplateConfig | undefined {
  return TEMPLATES[templateId];
}

export function getAllTemplates(): TemplateConfig[] {
  return Object.values(TEMPLATES);
}

export function getTemplatesByCategory(category: string): TemplateConfig[] {
  return Object.values(TEMPLATES).filter((t) => t.category === category);
}
