import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ProjectRepository } from './project.repository';
import { Project, ProjectMember, ProjectRole } from 'prisma/generated/client';
import { CreateProjectPayload } from './dtos/CreateProject.dto';
import { UpdateProjectDto } from './dtos/UpdateProject.dto';
import { GetProjecsQueryDto } from './dtos/GetProjectsQuery.dto';
import { InviteMemberData } from './dtos/InviteMember.dto';
import { UpdateRoleData, UpdateRoleDto } from './dtos/UpdateRole.dto';

/**
NOTE : 
UBAH SEMUA INPUT TYPE MENJADI DTO DAN RETURN TYPE MENJADI RESPONSE DTO
*/

@Injectable()
export class ProjectService {
  constructor(private projectRepository: ProjectRepository) {}

  async getUserProject(userId: string, query?: GetProjecsQueryDto) {
    const userProject = await this.projectRepository.userProject(userId, query);

    return userProject;
  }

  async createProject(
    createProjectPayload: CreateProjectPayload,
  ): Promise<Project> {
    const createdProject =
      await this.projectRepository.createProject(createProjectPayload);

    console.log(createdProject);

    return createdProject;
  }

  async joinProject(userId: string, projectId: string): Promise<ProjectMember> {
    // make sure project is exist first
    const project = await this.projectRepository.projectById(projectId);

    if (project === null) {
      throw new NotFoundException('Project is not exist');
    }

    // if project exist proceed
    const join = await this.projectRepository.joinProject(userId, projectId);

    return join;
  }

  async getProjectById(
    userId: string,
    projectId: string,
  ): Promise<Project | null> {
    // Check if user is part of the project
    const isMember = await this.projectRepository.isProjectMember(
      userId,
      projectId,
    );

    if (!isMember) {
      throw new NotFoundException(
        'Project is not exist / You are not the part of this project',
      );
    }

    const project = await this.projectRepository.projectById(projectId);

    if (project === null) {
      throw new NotFoundException('Project is not exist');
    }

    return project;
  }

  async leaveProject(
    userId: string,
    projectId: string,
  ): Promise<ProjectMember> {
    const project = await this.projectRepository.projectById(projectId);

    if (project === null) {
      throw new NotFoundException('Project is not exist');
    }

    const isMember = await this.projectRepository.isProjectMember(
      userId,
      projectId,
    );

    if (!isMember) {
      throw new UnauthorizedException(
        'Project is not exist / You are not the part of the project',
      );
    }
    const leaveProject = await this.projectRepository.leaveProject(
      userId,
      projectId,
    );

    return leaveProject;
  }

  async updateProject(
    updateProjectDto: UpdateProjectDto,
    projectId: string,
    userId: string,
  ): Promise<Project> {
    const project = await this.projectRepository.projectById(projectId);

    if (project === null) {
      throw new NotFoundException('Project is not exist');
    }

    const isMember = await this.projectRepository.isProjectMember(
      userId,
      projectId,
    );

    if (!isMember) {
      throw new UnauthorizedException(
        'Project is not exist / You are not the part of the project',
      );
    }

    const authorizedRole = ['ADMIN', 'OWNER'];

    if (!authorizedRole.includes(isMember.role)) {
      throw new UnauthorizedException(
        'You have no access to modify this project',
      );
    }

    console.log(updateProjectDto);

    const update = await this.projectRepository.updateProject(
      updateProjectDto,
      projectId,
    );

    console.log(update);

    return update;
  }

  async deleteProject(projectId: string, userId: string): Promise<Project> {
    const isExist = await this.projectRepository.projectById(projectId);

    if (!isExist) {
      throw new NotFoundException('Project is not exist');
    }

    const isMember = await this.projectRepository.isProjectMember(
      userId,
      projectId,
    );

    if (!isMember) {
      throw new UnauthorizedException(
        'Project is not exist / You are not the part of the project',
      );
    }

    if (isMember.role !== 'OWNER') {
      throw new UnauthorizedException(
        'You have no access to delete this project',
      );
    }

    const deleteProject = await this.projectRepository.deleteProject(projectId);

    return deleteProject;
  }

  // -----------------------------
  // HANDLE PROJECT MEMBER SECTION
  // -----------------------------

  async inviteMember(inviteMemberData: InviteMemberData) {
    if (inviteMemberData.userId === inviteMemberData.invitedBy) {
      throw new BadRequestException('You cannot invite yourself.');
    }

    const project = await this.projectRepository.projectById(
      inviteMemberData.projectId,
    );

    if (!project) {
      throw new NotFoundException('Project is not exist');
    }

    const isMember = await this.projectRepository.isProjectMember(
      inviteMemberData.invitedBy,
      inviteMemberData.projectId,
    );

    if (!isMember) {
      throw new UnauthorizedException(
        'Project is not exist / You are not the part of the project',
      );
    }

    if (!['OWNER', 'ADMIN'].includes(isMember.role)) {
      throw new UnauthorizedException(
        'You have no access to delete this project',
      );
    }

    const invite = await this.projectRepository.inviteMember(inviteMemberData);

    return invite;
  }

  async getMembers(userId: string, projectId: string) {
    const project = await this.projectRepository.projectById(projectId);

    if (!project) {
      throw new NotFoundException('Project is not exist');
    }

    const isMember = await this.projectRepository.isProjectMember(
      userId,
      projectId,
    );

    if (!isMember) {
      throw new UnauthorizedException(
        'Project is not exist / You are not the part of the project',
      );
    }

    const projectMember = await this.projectRepository.getMembers(projectId);

    return projectMember;
  }

  async updateRole(
    userId: string,
    updateRoleData: UpdateRoleData,
  ): Promise<ProjectMember> {
    const project = await this.projectRepository.projectById(
      updateRoleData.projectId,
    );

    if (!project) {
      throw new NotFoundException('Project is not exist');
    }

    // Check the user role
    const isMember = await this.projectRepository.isProjectMember(
      userId,
      updateRoleData.projectId,
    );

    if (!isMember) {
      throw new UnauthorizedException(
        'Project is not exist / You are not the part of the project',
      );
    }

    if (!['OWNER', 'ADMIN'].includes(isMember.role)) {
      throw new UnauthorizedException(
        'You have no access to modify this project',
      );
    }

    // Check target role
    const isTargetMember = await this.projectRepository.isProjectMember(
      updateRoleData.userId,
      updateRoleData.projectId,
    );

    if (!isTargetMember) {
      throw new BadRequestException('User is not the part of this project');
    }

    if (isTargetMember.role === 'OWNER') {
      throw new ForbiddenException('Cannot update OWNER role');
    }

    if (updateRoleData.role === 'OWNER') {
      throw new ForbiddenException('Cannot update role to OWNER');
    }

    const update = await this.projectRepository.updateRole(updateRoleData);

    return update;
  }

  async removeMember(
    projectId: string,
    userId: string,
    removedUserId: string,
  ): Promise<ProjectMember> {
    const project = await this.projectRepository.projectById(projectId);

    if (!project) {
      throw new NotFoundException('Project is not exist');
    }

    const isMember = await this.projectRepository.isProjectMember(
      userId,
      projectId,
    );

    if (!isMember) {
      throw new UnauthorizedException(
        'Project is not exist / You are not the part of this project',
      );
    }

    if (!['ADMIN', 'OWNER'].includes(isMember.role)) {
      throw new UnauthorizedException(
        'You have no access to remove someone from this project',
      );
    }

    const checkTarget = await this.projectRepository.isProjectMember(
      removedUserId,
      projectId,
    );

    if (!checkTarget) {
      throw new BadRequestException('User is not the part of this project');
    }

    if (checkTarget.role === 'OWNER') {
      throw new ForbiddenException('Cannot remove OWNER');
    }

    const removeUser = await this.projectRepository.leaveProject(
      removedUserId,
      projectId,
    );

    return removeUser;
  }
}
