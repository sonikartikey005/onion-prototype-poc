import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { TestRun } from './test-run.entity';

@Entity()
export class CoverageFile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => TestRun, (r) => r.coverageFiles)
  run: TestRun;

  @Column()
  filePath: string;

  @Column({ default: 0 })
  linesTotal: number;

  @Column({ default: 0 })
  linesCovered: number;
}
