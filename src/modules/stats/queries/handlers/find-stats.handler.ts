import { BadRequestException, Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DataSource } from 'typeorm';
import { CollectionVersion } from '@/modules/collection-versions/entities';
import { Collection } from '@/modules/collections/entities';
import { CollectionStatus } from '@/modules/collections/interfaces';
import { Submission } from '@/modules/submissions/entities';
import { ICollectionStatsRow, ICollectionVersionStatsRow, IStatItem, ISubmissionStatsRow } from '../../interfaces';
import { FindStats } from '../impl';

@QueryHandler(FindStats)
export class FindStatsHandler implements IQueryHandler<FindStats, IStatItem[]> {
  private readonly logger = new Logger(FindStatsHandler.name);

  constructor(private readonly dataSource: DataSource) {}

  async execute(): Promise<IStatItem[]> {
    try {
      const [collectionStats, versionStats, submissionStats] = await Promise.all([
        this.findCollectionStats(),
        this.findCollectionVersionStats(),
        this.findSubmissionStats()
      ]);

      return [
        { label: 'Collections', total: Number(collectionStats.total) },
        { label: 'Collections actives', total: Number(collectionStats.active) },
        { label: 'Versions', total: Number(versionStats.total) },
        { label: 'Versions publiées', total: Number(versionStats.published) },
        { label: 'Soumissions', total: Number(submissionStats.total) },
        { label: 'Soumissions (24 h)', total: Number(submissionStats.recent) },
        { label: 'Agents actifs (30 j)', total: Number(submissionStats.activeAgents) },
        { label: 'Appareils actifs (30 j)', total: Number(submissionStats.activeDevices) },
        {
          label: 'Délai moyen de synchronisation (min, 30 j)',
          total: Number(submissionStats.averageSyncDelay)
        }
      ];
    } catch (error) {
      this.logger.error(`Find stats failed: ${error instanceof Error ? error.message : String(error)}`);
      throw new BadRequestException('Statistiques introuvables');
    }
  }

  private async findCollectionStats(): Promise<ICollectionStatsRow> {
    return this.dataSource
      .getRepository(Collection)
      .createQueryBuilder('collection')
      .select('COUNT(*)', 'total')
      .addSelect('COUNT(*) FILTER (WHERE collection.status = :activeStatus)', 'active')
      .setParameter('activeStatus', CollectionStatus.ACTIVE)
      .getRawOne<ICollectionStatsRow>();
  }

  private async findCollectionVersionStats(): Promise<ICollectionVersionStatsRow> {
    return this.dataSource
      .getRepository(CollectionVersion)
      .createQueryBuilder('version')
      .select('COUNT(*)', 'total')
      .addSelect('COUNT(*) FILTER (WHERE version."publishedAt" IS NOT NULL)', 'published')
      .getRawOne<ICollectionVersionStatsRow>();
  }

  private async findSubmissionStats(): Promise<ISubmissionStatsRow> {
    return this.dataSource
      .getRepository(Submission)
      .createQueryBuilder('submission')
      .select('COUNT(*)', 'total')
      .addSelect(
        `COUNT(*) FILTER (
          WHERE submission."receivedAt" >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
        )`,
        'recent'
      )
      .addSelect(
        `COUNT(DISTINCT submission."agentId") FILTER (
          WHERE submission."receivedAt" >= CURRENT_TIMESTAMP - INTERVAL '30 days'
        )`,
        'activeAgents'
      )
      .addSelect(
        `COUNT(DISTINCT submission."deviceId") FILTER (
          WHERE submission."receivedAt" >= CURRENT_TIMESTAMP - INTERVAL '30 days'
        )`,
        'activeDevices'
      )
      .addSelect(
        `COALESCE(ROUND(AVG(
          GREATEST(0, EXTRACT(EPOCH FROM (submission."receivedAt" - submission."clientCreatedAt")) / 60)
        ) FILTER (
          WHERE submission."receivedAt" >= CURRENT_TIMESTAMP - INTERVAL '30 days'
        ), 2), 0)`,
        'averageSyncDelay'
      )
      .getRawOne<ISubmissionStatsRow>();
  }
}
