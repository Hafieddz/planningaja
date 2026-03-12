import {
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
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
    console.log(session);

    const join = await this.projectService.joinProject({
      projectId: id,
      userId: session.user.id,
    });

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

    // console.log(session);

    const updateProject = await this.projectService.updateProject(
      updateProjectDto,
      id,
      userId,
    );

    console.log(updateProject);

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
}
