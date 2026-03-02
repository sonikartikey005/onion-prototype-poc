import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomBytes } from 'crypto';
import { Project } from './project.entity';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project) private readonly repo: Repository<Project>,
  ) {}

  async create(name: string) {
    if (!name?.trim()) throw new BadRequestException('name is required');

    const exists = await this.repo.findOne({ where: { name } });
    if (exists) throw new BadRequestException('project name already exists');

    const ingestToken = randomBytes(24).toString('hex');
    const project = this.repo.create({ name, ingestToken });
    return this.repo.save(project);
  }

  async findByToken(token: string) {
    return this.repo.findOne({ where: { ingestToken: token } });
  }

  async findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }
}
