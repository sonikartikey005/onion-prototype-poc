import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TestRun } from './test-run.entity';
import { TestCase } from './test-case.entity';
import { CoverageFile } from './coverage-file.entity';
import { RunsService } from './runs.service';
import { RunsController } from './runs.controller';

@Module({
  imports: [TypeOrmModule.forFeature([TestRun, TestCase, CoverageFile])],
  providers: [RunsService],
  controllers: [RunsController],
})
export class RunsModule {}
