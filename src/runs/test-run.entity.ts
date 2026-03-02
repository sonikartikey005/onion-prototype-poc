import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Project } from '../projects/project.entity';
import { TestCase } from './test-case.entity';
import { CoverageFile } from './coverage-file.entity';

@Entity()
export class TestRun {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Project, (p) => p.runs, { eager: true })
  project: Project;

  @Column()
  branch: string;

  @Column()
  commitSha: string;

  @Column({ default: 0 })
  total: number;

  @Column({ default: 0 })
  passed: number;

  @Column({ default: 0 })
  failed: number;

  @Column({ default: 0 })
  skipped: number;

  @Column({ type: 'float', nullable: true })
  coveragePercent: number | null;

  @OneToMany(() => TestCase, (tc) => tc.run, { cascade: true })
  testCases: TestCase[];

  @OneToMany(() => CoverageFile, (cf) => cf.run, { cascade: true })
  coverageFiles: CoverageFile[];

  @Column({ type: 'timestamptz', default: () => 'now()' })
  createdAt: Date;
}
