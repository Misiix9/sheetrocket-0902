import { prisma } from '@/lib/prisma';
import { renderTemplate } from './template.service';
import { TemplateCustomization } from '@/types/template';
import { storageService } from '@/lib/storage';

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

  /**
   * Deploys the project to blob storage
   */
  async deploySite(projectId: string, userId: string) {
    // Create a pending deployment record
    const deployment = await prisma.deployment.create({
      data: {
        projectId,
        status: 'PENDING',
      },
    });

    try {
      const bundle = await this.getCompleteBundle(projectId, userId);
      const indexFile = bundle.find((f) => f.path === 'index.html');

      if (!indexFile) {
        throw new Error('Index file not found in bundle');
      }

      // Get the project to get the slug and username for the path
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        include: { user: true },
      });

      if (!project) {
        throw new Error('Project not found');
      }

      // Define the path in blob storage
      const storagePath = `sites/${project.user.username}/${project.slug}/index.html`;

      // Upload to blob storage
      const blob = await storageService.uploadFile(
        storagePath,
        indexFile.content,
        indexFile.type
      );

      // Update the deployment record
      await prisma.deployment.update({
        where: { id: deployment.id },
        data: {
          status: 'SUCCESS',
          url: blob.url,
        },
      });

      // Update the project in the database
      const updatedProject = await prisma.project.update({
        where: { id: projectId },
        data: {
          deployedUrl: blob.url,
          lastDeployedAt: new Date(),
        },
      });

      return {
        project: updatedProject,
        url: blob.url,
        deploymentId: deployment.id,
      };
    } catch (error: any) {
      // Update the deployment record with error
      await prisma.deployment.update({
        where: { id: deployment.id },
        data: {
          status: 'FAILED',
          error: error.message || 'Unknown error occurred during deployment',
        },
      });
      throw error;
    }
  }

  /**
   * Gets the deployment history for a project
   */
  async getDeploymentHistory(projectId: string, userId: string) {
    // Verify project ownership
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId,
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    return prisma.deployment.findMany({
      where: {
        projectId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 10,
    });
  }
}

export const deployService = new DeployService();
