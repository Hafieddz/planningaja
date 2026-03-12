import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IUserProject } from './types/UserProject.type';
import { ProjectModel } from 'prisma/generated/models';
import { Prisma, Project, ProjectMember } from 'prisma/generated/client';
import { IJoinProject } from './types/JoinProject.type';
import { CreateProjectPayload } from './dtos/CreateProject.dto';
import { UpdateProjectDto } from './dtos/UpdateProject.dto';
import { GetProjecsQueryDto } from './dtos/GetProjectsQuery.dto';

@Injectable()
export class ProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  async userProject(
    userId: string,
    query?: GetProjecsQueryDto,
  ): Promise<ProjectModel[] | null> {
    const projects = await this.prisma.project.findMany({
      where: {
        projectMembers: {
          some: {
            userId: userId,
          },
        },
      },
      include: {
        projectMembers: {
          select: {
            user: {
              select: {
                name: true,
              },
            },
            role: true,
            joinedAt: true,
          },
        },
      },
    });

    return projects;
  }

  async createProject(
    createProjectPayload: CreateProjectPayload,
  ): Promise<Project> {
    const { userId, ...projectData } = createProjectPayload;
    const createdProject = await this.prisma.project.create({
      data: {
        ...projectData,
        projectMembers: {
          create: {
            role: 'OWNER',
            userId: userId,
          },
        },
      },
    });

    return createdProject;
  }

  async joinProject(userId: string, projectId: string): Promise<ProjectMember> {
    const joinedProject = await this.prisma.projectMember.create({
      data: {
        role: 'MEMBER',
        userId: userId,
        projectId: projectId,
      },
    });

    return joinedProject;
  }

  async projectById(projectId: string): Promise<Project | null> {
    const project = await this.prisma.project.findUnique({
      where: {
        id: projectId,
      },
    });
    return project;
  }

  async isProjectMember(
    userId: string,
    projectId: string,
  ): Promise<ProjectMember | null> {
    const project = await this.prisma.projectMember.findUnique({
      where: {
        userId_projectId: {
          userId,
          projectId,
        },
      },
    });

    return project;
  }

  async leaveProject(
    userId: string,
    projectId: string,
  ): Promise<ProjectMember> {
    const leaveProject = await this.prisma.projectMember.delete({
      where: {
        userId_projectId: {
          projectId,
          userId,
        },
      },
    });

    return leaveProject;
  }

  async updateProject(
    updateProjectDto: UpdateProjectDto,
    projectId: string,
  ): Promise<Project> {
    const update = await this.prisma.project.update({
      data: {
        ...updateProjectDto,
      },
      where: {
        id: projectId,
      },
    });

    return update;
  }

  async testingDynamicFiltering() {
    const testing = await this.prisma.project.findMany({
      orderBy: {},
    });
  }

  async deleteProject(projectId: string): Promise<Project> {
    const deleteProject = await this.prisma.project.delete({
      where: {
        id: projectId,
      },
    });

    return deleteProject;
  }
}
