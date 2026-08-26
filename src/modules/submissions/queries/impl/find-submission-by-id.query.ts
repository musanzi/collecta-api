import { Query } from '@nestjs/cqrs';
import { Submission } from '../../entities';

export class FindSubmissionById extends Query<Submission> {
  constructor(public readonly id: string) {
    super();
  }
}
