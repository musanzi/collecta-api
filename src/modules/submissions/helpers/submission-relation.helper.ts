import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Collection } from '@/modules/collections/entities';
import { CollectionVersion } from '@/modules/collection-versions/entities';

export async function validateSubmissionRelations(
  collectionId: string,
  collectionVersionId: string,
  collectionRepository: Repository<Collection>,
  versionRepository: Repository<CollectionVersion>
): Promise<void> {
  if (!(await collectionRepository.exists({ where: { id: collectionId } }))) {
    throw new NotFoundException('Collection introuvable');
  }
  const version = await versionRepository.findOne({ where: { id: collectionVersionId } });
  if (!version) throw new NotFoundException('Version de collection introuvable');
  if (version.collectionId !== collectionId) {
    throw new BadRequestException("La version n'appartient pas à la collection");
  }
}
