import { prisma } from '@/lib/prisma';
import { ProjectStatus, SheetConnectionType, Prisma } from '@prisma/client';

export type CreateProjectInput = {
  name: string;
  slug: string;
  sheetConnectionType: SheetConnectionType;
  sheetId: string;
  sheetName?: string;
  sheetRange?: string;
  googleAccessToken?: string;
  googleRefreshToken?: string;
  templateId: string;
  customization?: Prisma.InputJsonValue;
};

export type UpdateProjectInput = {
  name?: string;
  slug?: string;
  status?: ProjectStatus;
  sheetId?: string;
  sheetName?: string;
  sheetRange?: string;
  googleAccessToken?: string;
  googleRefreshToken?: string;
  templateId?: string;
  customization?: Prisma.InputJsonValue;
  advancedCode?: string;
  deployedUrl?: string;
  customDomain?: string;
  lastDeployedAt?: Date;
};

export class ProjectService {
  async createProject(userId: string, data: CreateProjectInput) {
    const existingSlug = await prisma.project.findUnique({
      where: {
        userId_slug: {
          userId,
          slug: data.slug,
        },
      },
    });

    if (existingSlug) {
      throw new Error('A project with this slug already exists');
    }

    const project = await prisma.project.create({
      data: {
        userId,
        name: data.name,
        slug: data.slug,
        sheetConnectionType: data.sheetConnectionType,
        sheetId: data.sheetId,
        sheetName: data.sheetName,
        sheetRange: data.sheetRange,
        googleAccessToken: data.googleAccessToken,
        googleRefreshToken: data.googleRefreshToken,
        templateId: data.templateId,
        customization: data.customization || {},
        status: ProjectStatus.DRAFT,
      },
    });

    return project;
  }

  async getProjects(userId: string) {
    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return projects;
  }

  async getProjectById(projectId: string, userId: string) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId,
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  async getProjectBySlug(userId: string, slug: string) {
    const project = await prisma.project.findUnique({
      where: {
        userId_slug: {
          userId,
          slug,
        },
      },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    return project;
  }

  async updateProject(projectId: string, userId: string, data: UpdateProjectInput) {
    const project = await this.getProjectById(projectId, userId);

    if (data.slug && data.slug !== project.slug) {
      const existingSlug = await prisma.project.findUnique({
        where: {
          userId_slug: {
            userId,
            slug: data.slug,
          },
        },
      });

      if (existingSlug) {
        throw new Error('A project with this slug already exists');
      }
    }

    const updateInput: Prisma.ProjectUpdateInput = {};
    
    if (data.name !== undefined) updateInput.name = data.name;
    if (data.slug !== undefined) updateInput.slug = data.slug;
    if (data.status !== undefined) updateInput.status = data.status;
    if (data.sheetId !== undefined) updateInput.sheetId = data.sheetId;
    if (data.sheetName !== undefined) updateInput.sheetName = data.sheetName;
    if (data.sheetRange !== undefined) updateInput.sheetRange = data.sheetRange;
    if (data.googleAccessToken !== undefined) updateInput.googleAccessToken = data.googleAccessToken;
    if (data.googleRefreshToken !== undefined) updateInput.googleRefreshToken = data.googleRefreshToken;
    if (data.templateId !== undefined) updateInput.templateId = data.templateId;
    if (data.customization !== undefined) updateInput.customization = data.customization;
    if (data.advancedCode !== undefined) updateInput.advancedCode = data.advancedCode;
    if (data.deployedUrl !== undefined) updateInput.deployedUrl = data.deployedUrl;
    if (data.customDomain !== undefined) updateInput.customDomain = data.customDomain;
    if (data.lastDeployedAt !== undefined) updateInput.lastDeployedAt = data.lastDeployedAt;

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: updateInput,
    });

    return updated;
  }

  async deleteProject(projectId: string, userId: string) {
    await this.getProjectById(projectId, userId);

    await prisma.project.delete({
      where: { id: projectId },
    });

    return { success: true };
  }

  async incrementApiCalls(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    const now = new Date();
    const lastReset = new Date(project.lastViewReset);
    const daysSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));

    const shouldResetDaily = daysSinceReset >= 1;

    await prisma.project.update({
      where: { id: projectId },
      data: {
        apiCallsToday: shouldResetDaily ? 1 : { increment: 1 },
        apiCallsTotal: { increment: 1 },
        lastViewReset: shouldResetDaily ? now : undefined,
      },
    });
  }

  async incrementViews(projectId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new Error('Project not found');
    }

    const now = new Date();
    const lastReset = new Date(project.lastViewReset);
    const daysSinceReset = Math.floor((now.getTime() - lastReset.getTime()) / (1000 * 60 * 60 * 24));

    const shouldResetDaily = daysSinceReset >= 1;

    await prisma.project.update({
      where: { id: projectId },
      data: {
        viewsToday: shouldResetDaily ? 1 : { increment: 1 },
        viewsTotal: { increment: 1 },
        lastViewReset: shouldResetDaily ? now : undefined,
      },
    });
  }
}

export const projectService = new ProjectService();
