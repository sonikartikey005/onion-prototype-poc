import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TestRun } from '../runs/test-run.entity';
import { TestCase } from '../runs/test-case.entity';
import { CoverageFile } from '../runs/coverage-file.entity';
import { parseJUnitXml } from './parsers/junit.parser';
import { parseLcov } from './parsers/lcov.parser';
import { Project } from '../projects/project.entity';

@Injectable()
export class IngestService {
  constructor(
    @InjectRepository(TestRun) private readonly runs: Repository<TestRun>,
    @InjectRepository(TestCase) private readonly cases: Repository<TestCase>,
    @InjectRepository(CoverageFile)
    private readonly cov: Repository<CoverageFile>,
  ) {}

  async ingestRun(opts: {
    project: Project;
    commitSha: string;
    branch: string;
    junitXmlText: string;
    lcovText: string;
  }) {
    const parsedTests = parseJUnitXml(opts.junitXmlText);
    const parsedCov = parseLcov(opts.lcovText);

    const totals = parsedTests.reduce(
      (acc, t) => {
        acc.total += 1;
        if (t.status === 'passed') acc.passed += 1;
        if (t.status === 'failed') acc.failed += 1;
        if (t.status === 'skipped') acc.skipped += 1;
        return acc;
      },
      { total: 0, passed: 0, failed: 0, skipped: 0 },
    );

    const covTotals = parsedCov.reduce(
      (acc, f) => {
        acc.linesTotal += f.linesTotal;
        acc.linesCovered += f.linesCovered;
        return acc;
      },
      { linesTotal: 0, linesCovered: 0 },
    );

    const coveragePercent =
      covTotals.linesTotal === 0
        ? 0
        : (covTotals.linesCovered / covTotals.linesTotal) * 100;

    const run = await this.runs.save(
      this.runs.create({
        project: opts.project,
        commitSha: opts.commitSha,
        branch: opts.branch,
        ...totals,
        coveragePercent,
      }),
    );

    // Insert test cases
    await this.cases.save(
      parsedTests.map((t) =>
        this.cases.create({
          run,
          suite: t.suite,
          name: t.name,
          status: t.status,
          durationSec: t.durationSec,
          failureMessage: t.failureMessage ?? null,
          stackTrace: t.stackTrace ?? null,
        }),
      ),
    );

    // Insert coverage files
    await this.cov.save(
      parsedCov.map((f) =>
        this.cov.create({
          run,
          filePath: f.filePath,
          linesTotal: f.linesTotal,
          linesCovered: f.linesCovered,
        }),
      ),
    );

    return {
      runId: run.id,
      totals,
      coverage: { ...covTotals, coveragePercent },
    };
  }
}
