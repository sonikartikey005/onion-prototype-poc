import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { TestRun } from './test-run.entity';

export type TestStatus = 'passed' | 'failed' | 'skipped';

@Entity()
export class TestCase {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TestRun, (r) => r.testCases)
  run: TestRun;

  @Column()
  suite: string;

  @Column()
  name: string;

  @Column()
  status: TestStatus;

  @Column({ type: 'float', default: 0 })
  durationSec: number;

  @Column({ type: 'text', nullable: true })
  failureMessage: string | null;

  @Column({ type: 'text', nullable: true })
  stackTrace: string | null;
}
