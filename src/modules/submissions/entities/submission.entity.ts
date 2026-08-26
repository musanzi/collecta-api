import { AbstractEntity } from '@/shared/abstracts';
import { Collection } from '@/modules/collections/entities';
import { CollectionVersion } from '@/modules/collection-versions/entities';
import { User } from '@/modules/users/entities/user.entity';
import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { ISubmissionResponses } from '../interfaces';

@Entity()
export class Submission extends AbstractEntity {
  @Column({ type: 'uuid' })
  @Index()
  collectionId: string;

  @ManyToOne(() => Collection, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'collectionId' })
  collection: Collection;

  @Column({ type: 'uuid' })
  @Index()
  collectionVersionId: string;

  @ManyToOne(() => CollectionVersion, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'collectionVersionId' })
  collectionVersion: CollectionVersion;

  @Column({ type: 'uuid' })
  @Index()
  agentId: string;

  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'agentId' })
  agent: User;

  @Column({ type: 'jsonb' })
  responses: ISubmissionResponses;

  @Column({ type: 'timestamptz' })
  clientCreatedAt: Date;

  @Column({ type: 'timestamptz' })
  receivedAt: Date;

  @Column({ type: 'varchar', length: 255 })
  @Index()
  deviceId: string;
}
