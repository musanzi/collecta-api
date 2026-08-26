import { Command } from '@nestjs/cqrs';

export class DeleteCollection extends Command<void> {
  constructor(public readonly id: string) {
    super();
  }
}
