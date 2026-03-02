import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TestRun } from './test-run.entity';
import { TestCase } from './test-case.entity';
import { CoverageFile } from './coverage-file.entity';

@Injectable()
export class RunsService {
  constructor(
    @InjectRepository(TestRun) private readonly runs: Repository<TestRun>,
    @InjectRepository(TestCase) private readonly cases: Repository<TestCase>,
    @InjectRepository(CoverageFile)
    private readonly cov: Repository<CoverageFile>,
  ) {}

  async listRuns(projectId: string) {
    return this.runs.find({
      where: { project: { id: projectId } as any },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  async failures(runId: string) {
    return this.cases.find({
      where: { run: { id: runId } as any, status: 'failed' },
      order: { suite: 'ASC', name: 'ASC' },
    });
  }

  async coverage(runId: string) {
    const files = await this.cov.find({
      where: { run: { id: runId } as any },
      order: { filePath: 'ASC' },
    });

    const totals = files.reduce(
      (acc, f) => {
        acc.linesTotal += f.linesTotal;
        acc.linesCovered += f.linesCovered;
        return acc;
      },
      { linesTotal: 0, linesCovered: 0 },
    );

    const percent =
      totals.linesTotal === 0
        ? 0
        : (totals.linesCovered / totals.linesTotal) * 100;

    return { totals: { ...totals, percent }, files };
  }
}
