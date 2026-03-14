import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { ResponseInterceptor } from 'src/common/interceptors/response.interceptor';
import { Session } from '@thallesp/nestjs-better-auth';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { CreateProjectDto } from './dtos/CreateProject.dto';
import { UpdateProjectDto } from './dtos/UpdateProject.dto';
import { GetProjecsQueryDto } from './dtos/GetProjectsQuery.dto';
import { InviteMemberDto } from './dtos/InviteMember.dto';
import { UpdateRoleDto } from './dtos/UpdateRole.dto';
import { ProjectMember } from 'prisma/generated/browser';

@UseInterceptors(ResponseInterceptor)
@Controller('project')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  async getUserProject(
    @Session() session: UserSession,
    @Query() getProjectsQueryDto?: GetProjecsQueryDto,
  ) {
    const userId = session.user.id;
    const projects = await this.projectService.getUserProject(
      userId,
      getProjectsQueryDto,
    );

    return projects;
  }

  @Post()
  async createNewProject(
    @Session() session: UserSession,
    @Body() createProjectDto: CreateProjectDto,
  ) {
    const create = await this.projectService.createProject({
      ...createProjectDto,
      userId: session.user.id,
    });

    return create;
  }

  @Post('/join/:id')
  async joinProject(@Param('id') id: string, @Session() session: UserSession) {
    const userId = session.user.id;

    const join = await this.projectService.joinProject(userId, id);

    return join;
  }

  @Get('/:id')
  async getProjectById(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    const userId = session.user.id;
    const project = await this.projectService.getProjectById(userId, id);

    return project;
  }

  @Delete('/leave/:id')
  async leaveProject(@Param('id') id: string, @Session() session: UserSession) {
    const userId = session.user.id;

    const leaveProject = await this.projectService.leaveProject(userId, id);

    return leaveProject;
  }

  @Put('/:id')
  async updateProject(
    @Param('id') id: string,
    @Session() session: UserSession,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    const userId = session.user.id;

    const updateProject = await this.projectService.updateProject(
      updateProjectDto,
      id,
      userId,
    );

    return updateProject;
  }

  @Delete('/:id')
  async deleteProject(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    const userId = session.user.id;

    const deleteProject = await this.projectService.deleteProject(id, userId);

    return deleteProject;
  }

  // -----------------------------
  // HANDLE PROJECT MEMBER SECTION
  // -----------------------------

  @Post('/invite/:id')
  async inviteMember(
    @Param('id') id: string,
    @Session() session: UserSession,
    @Body() inviteMemberDto: InviteMemberDto,
  ) {
    const userId = session.user.id;

    const invite = await this.projectService.inviteMember({
      ...inviteMemberDto,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      invitedBy: userId,
      projectId: id,
      userId: inviteMemberDto.userId,
    });

    return invite;
  }

  @Get('/:id/members')
  async projectMember(
    @Param('id') id: string,
    @Session() session: UserSession,
  ) {
    const userId = session.user.id;

    const members = await this.projectService.getMembers(userId, id);

    return members;
  }

  @Put('/:id/member/role')
  async updateRole(
    @Param('id') id: string,
    @Session() session: UserSession,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<ProjectMember> {
    const userId = session.user.id;

    const updateRole = await this.projectService.updateRole(userId, {
      ...updateRoleDto,
      projectId: id,
    });

    return updateRole;
  }

  @Delete('/:id/member/:userId')
  async removeMember(
    @Param('id') id: string,
    @Param('userId') removedUserId: string,
    @Session() session: UserSession,
  ): Promise<ProjectMember> {
    const userId = session.user.id;

    const removeMember = await this.projectService.removeMember(
      id,
      userId,
      removedUserId,
    );

    return removeMember;
  }
}
