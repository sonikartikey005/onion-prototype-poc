import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { TestRun } from '../runs/test-run.entity';

@Entity()
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;

  // simple token auth for POC
  @Column({ unique: true })
  ingestToken: string;

  @OneToMany(() => TestRun, (r) => r.project)
  runs: TestRun[];
}
