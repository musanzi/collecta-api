import { Provider } from '@nestjs/common';
import { FindSubmissionByIdHandler } from './find-submission-by-id.handler';
import { FindSubmissionsHandler } from './find-submissions.handler';

export const QueryHandlers: Provider[] = [FindSubmissionsHandler, FindSubmissionByIdHandler];
