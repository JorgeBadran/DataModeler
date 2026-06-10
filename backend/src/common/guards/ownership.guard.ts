import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ProjectsService } from '../../modulos/projects/projects.service';

@Injectable()
export class ProjectOwnershipGuard implements CanActivate {
  constructor(private projectsService: ProjectsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const userId = req.user?.id;
    const projectId = req.params?.projectId || req.params?.id;

    if (!projectId) return true;

    const project = await this.projectsService.findOne(projectId);
    if (!project || project.userId !== userId) throw new ForbiddenException();
    return true;
  }
}
