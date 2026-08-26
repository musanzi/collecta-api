import { Provider } from '@nestjs/common';
import { CreateSubmissionHandler } from './create-submission.handler';
import { DeleteSubmissionHandler } from './delete-submission.handler';
import { UpdateSubmissionHandler } from './update-submission.handler';

export const CommandHandlers: Provider[] = [CreateSubmissionHandler, UpdateSubmissionHandler, DeleteSubmissionHandler];
