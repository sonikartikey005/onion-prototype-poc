import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class IngestGuard implements CanActivate {
  constructor(private readonly projects: ProjectsService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();

    const auth = req.headers['authorization'] as string | undefined;
    if (!auth?.startsWith('Bearer '))
      throw new UnauthorizedException('Missing bearer token');

    const token = auth.replace('Bearer ', '').trim();
    const project = await this.projects.findByToken(token);
    if (!project) throw new UnauthorizedException('Invalid token');

    req.project = project; // attach for controller/service
    return true;
  }
}
