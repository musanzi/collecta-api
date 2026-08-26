import { Command } from '@nestjs/cqrs';
import { CreateSubmissionDto } from '../../dto';
import { Submission } from '../../entities';

export class CreateSubmission extends Command<Submission> {
  constructor(
    public readonly dto: CreateSubmissionDto,
    public readonly agentId: string
  ) {
    super();
  }
}
