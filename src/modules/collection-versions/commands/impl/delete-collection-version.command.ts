import { Command } from '@nestjs/cqrs';

export class DeleteCollectionVersion extends Command<void> {
  constructor(public readonly id: string) {
    super();
  }
}
