import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { IngestGuard } from './ingest.guard';
import { IngestService } from './ingest.service';

@Controller('ingest')
export class IngestController {
  constructor(private readonly ingest: IngestService) {}

  @Post('runs')
  @UseGuards(IngestGuard)
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'junit', maxCount: 1 },
      { name: 'lcov', maxCount: 1 },
    ]),
  )
  async upload(@Req() req: any, @Body() body: any) {
    const project = req.project;
    if (!project) throw new BadRequestException('Missing project');

    const commitSha = body.commitSha || 'local';
    const branch = body.branch || 'main';

    const junitFile = req.files?.junit?.[0];
    const lcovFile = req.files?.lcov?.[0];

    if (!junitFile) throw new BadRequestException('Missing junit file');
    if (!lcovFile) throw new BadRequestException('Missing lcov file');

    const junitXmlText = junitFile.buffer.toString('utf-8');
    const lcovText = lcovFile.buffer.toString('utf-8');

    return this.ingest.ingestRun({
      project,
      commitSha,
      branch,
      junitXmlText,
      lcovText,
    });
  }
}
