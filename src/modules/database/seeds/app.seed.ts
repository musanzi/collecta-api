import { hash } from 'bcryptjs';
import { v5 as uuidv5 } from 'uuid';
import { DataSource, In } from 'typeorm';
import { CollectionVersion } from '@/modules/collection-versions/entities';
import { CollectionStatus } from '@/modules/collections/interfaces';
import { Collection } from '@/modules/collections/entities';
import { Role } from '@/modules/roles/entities/role.entity';
import { Submission } from '@/modules/submissions/entities';
import { ISubmissionResponses } from '@/modules/submissions/interfaces';
import { User } from '@/modules/users/entities/user.entity';
import { IAppCollectionSeed } from '../interfaces';

const collectionSeeds: IAppCollectionSeed[] = [
  {
    name: 'Conditions de vie des ménages',
    slug: 'conditions-de-vie-des-menages',
    description:
      'Recueille des informations sur la composition des ménages, leurs revenus et leur accès aux services de base.',
    status: CollectionStatus.ACTIVE,
    schemas: [
      {
        title: 'Enquête ménage — version 1',
        fields: [
          { key: 'nomComplet', type: 'text', label: 'Nom complet du répondant', required: true },
          { key: 'tailleMenage', type: 'number', label: 'Nombre de personnes dans le ménage', required: true },
          { key: 'revenuMensuel', type: 'number', label: 'Revenu mensuel estimé (CDF)', required: true },
          { key: 'eauPotable', type: 'boolean', label: 'Le ménage a-t-il accès à l’eau potable ?', required: true }
        ]
      },
      {
        title: 'Enquête ménage — version 2',
        fields: [
          { key: 'nomComplet', type: 'text', label: 'Nom complet du répondant', required: true },
          { key: 'commune', type: 'select', label: 'Commune de résidence', required: true },
          { key: 'tailleMenage', type: 'number', label: 'Nombre de personnes dans le ménage', required: true },
          { key: 'revenuMensuel', type: 'number', label: 'Revenu mensuel estimé (CDF)', required: true },
          { key: 'eauPotable', type: 'boolean', label: 'Le ménage a-t-il accès à l’eau potable ?', required: true }
        ]
      }
    ]
  },
  {
    name: 'Suivi des exploitations agricoles',
    slug: 'suivi-des-exploitations-agricoles',
    description:
      'Mesure les productions agricoles, les superficies cultivées et les besoins prioritaires des exploitants.',
    status: CollectionStatus.ACTIVE,
    schemas: [
      {
        title: 'Suivi agricole — version 1',
        fields: [
          { key: 'exploitant', type: 'text', label: 'Nom de l’exploitant', required: true },
          { key: 'culturePrincipale', type: 'select', label: 'Culture principale', required: true },
          { key: 'superficieHectares', type: 'number', label: 'Superficie cultivée (hectares)', required: true },
          { key: 'recolteKg', type: 'number', label: 'Dernière récolte (kg)', required: true }
        ]
      },
      {
        title: 'Suivi agricole — version 2',
        fields: [
          { key: 'exploitant', type: 'text', label: 'Nom de l’exploitant', required: true },
          { key: 'culturePrincipale', type: 'select', label: 'Culture principale', required: true },
          { key: 'superficieHectares', type: 'number', label: 'Superficie cultivée (hectares)', required: true },
          { key: 'recolteKg', type: 'number', label: 'Dernière récolte (kg)', required: true },
          { key: 'besoinPrioritaire', type: 'select', label: 'Besoin prioritaire', required: true }
        ]
      }
    ]
  },
  {
    name: 'Accès aux services essentiels',
    slug: 'acces-aux-services-essentiels',
    description:
      'Évalue la proximité, la disponibilité et la qualité perçue des services essentiels dans les communautés.',
    status: CollectionStatus.ARCHIVED,
    schemas: [
      {
        title: 'Services essentiels — version 1',
        fields: [
          { key: 'repondant', type: 'text', label: 'Nom du répondant', required: true },
          { key: 'commune', type: 'select', label: 'Commune', required: true },
          { key: 'servicePrioritaire', type: 'select', label: 'Service prioritaire', required: true },
          { key: 'distanceKm', type: 'number', label: 'Distance jusqu’au service (km)', required: true }
        ]
      },
      {
        title: 'Services essentiels — version 2',
        fields: [
          { key: 'repondant', type: 'text', label: 'Nom du répondant', required: true },
          { key: 'commune', type: 'select', label: 'Commune', required: true },
          { key: 'servicePrioritaire', type: 'select', label: 'Service prioritaire', required: true },
          { key: 'distanceKm', type: 'number', label: 'Distance jusqu’au service (km)', required: true },
          { key: 'satisfaction', type: 'select', label: 'Niveau de satisfaction', required: true }
        ]
      }
    ]
  }
];

const firstNames = ['Aline', 'Béatrice', 'Cédric', 'Dieudonné', 'Élodie', 'François', 'Grâce', 'Honoré'];
const lastNames = ['Banza', 'Ilunga', 'Kabongo', 'Kalala', 'Kasongo', 'Kipushi', 'Mbuyi', 'Mutombo'];
const communes = ['Annexe', 'Kamalondo', 'Kampemba', 'Katuba', 'Kenya', 'Lubumbashi', 'Ruashi'];
const crops = ['Arachide', 'Haricot', 'Maïs', 'Manioc', 'Riz', 'Soja'];
const agriculturalNeeds = ['Engrais', 'Formation', 'Irrigation', 'Outils agricoles', 'Semences améliorées'];
const essentialServices = ['Centre de santé', 'École', 'Électricité', 'Eau potable', 'Marché'];
const satisfactionLevels = ['Insatisfait', 'Peu satisfait', 'Satisfait', 'Très satisfait'];

export async function seedApp(dataSource: DataSource, admin: User, agentRole: Role): Promise<void> {
  const userRepository = dataSource.getRepository(User);
  const collectionRepository = dataSource.getRepository(Collection);
  const versionRepository = dataSource.getRepository(CollectionVersion);
  const submissionRepository = dataSource.getRepository(Submission);

  const agents: User[] = [];
  for (let number = 1; number <= 10; number += 1) {
    const email = `agent${number}@collecta.com`;
    let agent = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.roles', 'roles')
      .where('user.email = :email', { email })
      .getOne();

    if (!agent) agent = userRepository.create({ email });
    agent.name = `Agent de collecte ${number}`;
    agent.password = await hash(`agent${number}`, 10);
    agent.roles = [agentRole];
    agents.push(await userRepository.save(agent));
  }

  const collections: Collection[] = [];
  const versionsByCollection = new Map<string, CollectionVersion[]>();

  for (const collectionSeed of collectionSeeds) {
    let collection = await collectionRepository.findOne({ where: { slug: collectionSeed.slug } });
    if (!collection) collection = collectionRepository.create({ slug: collectionSeed.slug });
    collection = await collectionRepository.save(
      collectionRepository.merge(collection, {
        name: collectionSeed.name,
        description: collectionSeed.description,
        status: collectionSeed.status,
        createdById: admin.id
      })
    );
    collections.push(collection);

    const versions: CollectionVersion[] = [];
    for (let index = 0; index < collectionSeed.schemas.length; index += 1) {
      const versionNumber = index + 1;
      let version = await versionRepository.findOne({
        where: { collectionId: collection.id, version: versionNumber }
      });
      if (!version) version = versionRepository.create({ collectionId: collection.id, version: versionNumber });
      version = await versionRepository.save(
        versionRepository.merge(version, {
          schema: collectionSeed.schemas[index],
          publishedAt: new Date(Date.now() - (30 - index * 15) * 24 * 60 * 60 * 1000)
        })
      );
      versions.push(version);
    }
    versionsByCollection.set(collection.id, versions);
  }

  const now = Date.now();
  const submissionIds = Array.from({ length: 400 }, (_, index) =>
    uuidv5(`collecta:seed:submission:${index + 1}`, uuidv5.URL)
  );
  const existingSubmissions = await submissionRepository.find({ where: { id: In(submissionIds) } });
  const existingSubmissionsById = new Map(existingSubmissions.map((submission) => [submission.id, submission]));
  const submissions: Submission[] = [];
  for (let index = 0; index < 400; index += 1) {
    const collectionIndex = index % collections.length;
    const collection = collections[collectionIndex];
    const versions = versionsByCollection.get(collection.id);
    if (!versions) throw new Error(`Versions missing for collection "${collection.name}"`);

    const version = versions[index % 4 === 0 ? 0 : 1];
    const agent = agents[index % agents.length];
    const receivedAt = new Date(now - (index % 60) * 24 * 60 * 60 * 1000 - (index % 12) * 60 * 60 * 1000);
    const clientCreatedAt = new Date(receivedAt.getTime() - ((index % 48) + 1) * 60 * 60 * 1000);
    const id = submissionIds[index];
    const existing = existingSubmissionsById.get(id);
    const submission = existing ?? submissionRepository.create({ id });

    submissions.push(
      submissionRepository.merge(submission, {
        collectionId: collection.id,
        collectionVersionId: version.id,
        agentId: agent.id,
        responses: createResponses(collectionIndex, index),
        clientCreatedAt,
        receivedAt,
        deviceId: `collecta-device-${(index % 10) + 1}-${(index % 2) + 1}`
      })
    );
  }

  await submissionRepository.save(submissions, { chunk: 100 });
}

function createResponses(collectionIndex: number, index: number): ISubmissionResponses {
  const fullName = `${firstNames[index % firstNames.length]} ${lastNames[(index * 3) % lastNames.length]}`;
  const commune = communes[(index * 5) % communes.length];

  if (collectionIndex === 0) {
    return {
      nomComplet: fullName,
      commune,
      tailleMenage: (index % 9) + 1,
      revenuMensuel: 75_000 + (index % 20) * 25_000,
      eauPotable: index % 3 !== 0
    };
  }

  if (collectionIndex === 1) {
    return {
      exploitant: fullName,
      culturePrincipale: crops[index % crops.length],
      superficieHectares: Number((0.5 + (index % 20) * 0.25).toFixed(2)),
      recolteKg: 100 + (index % 30) * 45,
      besoinPrioritaire: agriculturalNeeds[index % agriculturalNeeds.length]
    };
  }

  return {
    repondant: fullName,
    commune,
    servicePrioritaire: essentialServices[index % essentialServices.length],
    distanceKm: Number((0.5 + (index % 15) * 0.4).toFixed(1)),
    satisfaction: satisfactionLevels[index % satisfactionLevels.length]
  };
}
