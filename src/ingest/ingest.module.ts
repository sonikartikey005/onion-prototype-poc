import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IngestController } from './ingest.controller';
import { IngestService } from './ingest.service';
import { TestRun } from '../runs/test-run.entity';
import { TestCase } from '../runs/test-case.entity';
import { CoverageFile } from '../runs/coverage-file.entity';
import { ProjectsModule } from '../projects/projects.module';
import { IngestGuard } from './ingest.guard';

@Module({
  imports: [
    TypeOrmModule.forFeature([TestRun, TestCase, CoverageFile]),
    ProjectsModule,
  ],
  controllers: [IngestController],
  providers: [IngestService, IngestGuard],
})
export class IngestModule {}
