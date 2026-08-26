import { Command } from '@nestjs/cqrs';
import { UpdateSubmissionDto } from '../../dto';
import { Submission } from '../../entities';

export class UpdateSubmission extends Command<Submission> {
  constructor(
    public readonly id: string,
    public readonly dto: UpdateSubmissionDto
  ) {
    super();
  }
}
