import { prisma } from '@/lib/prisma';
import { renderTemplate } from './template.service';
import { TemplateCustomization } from '@/types/template';

export class DeployService {
  /**
   * Generates the static HTML for a project
   */
  async generateStaticSite(projectId: string, userId: string) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId,
      },
      include: {
        user: true,
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    const username = project.user.username;
    
    // Determine the public API URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const apiUrl = `${baseUrl}/api/public/${username}/${project.slug}`;

    const customization = project.customization as unknown as TemplateCustomization;
    
    // Generate the HTML using the template service
    // advancedCode can be a string (JSON) or undefined
    const html = await renderTemplate(
      project.templateId,
      customization,
      apiUrl,
      project.advancedCode || undefined
    );

    return {
      html,
      project,
      filename: 'index.html',
    };
  }

  /**
   * Creates a complete bundle of files for the static site
   */
  async getCompleteBundle(projectId: string, userId: string) {
    const site = await this.generateStaticSite(projectId, userId);
    
    // Currently, our templates are self-contained HTML files with embedded CSS/JS
    // This makes the bundle very simple: just an index.html file
    return [
      {
        path: 'index.html',
        content: site.html,
        type: 'text/html',
      },
    ];
  }
}

export const deployService = new DeployService();
