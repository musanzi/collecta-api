import { AbstractEntity } from '@/shared/abstracts';
import { Collection } from '@/modules/collections/entities';
import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { ICollectionSchema } from '../interfaces';

@Entity()
@Unique(['collectionId', 'version'])
export class CollectionVersion extends AbstractEntity {
  @Column({ type: 'uuid' })
  @Index()
  collectionId: string;

  @ManyToOne(() => Collection, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'collectionId' })
  collection: Collection;

  @Column({ type: 'integer' })
  version: number;

  @Column({ type: 'jsonb' })
  schema: ICollectionSchema;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt?: Date;
}
