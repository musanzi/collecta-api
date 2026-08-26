import { Query } from '@nestjs/cqrs';
import { Submission } from '../../entities';
import { IFilterSubmissions } from '../../interfaces';

export class FindSubmissions extends Query<[Submission[], number]> {
  constructor(public readonly params: IFilterSubmissions = {}) {
    super();
  }
}
