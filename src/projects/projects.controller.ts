import { Body, Controller, Post } from '@nestjs/common';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projects: ProjectsService) {}

  @Post()
  async create(@Body() body: { name: string }) {
    const p = await this.projects.create(body.name);
    return {
      id: p.id,
      name: p.name,
      ingestToken: p.ingestToken, // show token for POC
    };
  }
}
