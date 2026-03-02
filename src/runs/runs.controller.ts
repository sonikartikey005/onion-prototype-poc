import { Controller, Get, Param } from '@nestjs/common';
import { RunsService } from './runs.service';

@Controller()
export class RunsController {
  constructor(private readonly runs: RunsService) {}

  @Get('projects/:projectId/runs')
  list(@Param('projectId') projectId: string) {
    return this.runs.listRuns(projectId);
  }

  @Get('runs/:runId/failures')
  failures(@Param('runId') runId: string) {
    return this.runs.failures(runId);
  }

  @Get('runs/:runId/coverage')
  coverage(@Param('runId') runId: string) {
    return this.runs.coverage(runId);
  }
}
