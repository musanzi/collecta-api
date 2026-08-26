import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { AbstractController } from '@/shared/abstracts';
import { CurrentUser } from '@/modules/auth/decorators';
import { User } from '@/modules/users/entities/user.entity';
import { CreateSubmission, DeleteSubmission, UpdateSubmission } from '../commands';
import { CreateSubmissionDto, UpdateSubmissionDto } from '../dto';
import { Submission } from '../entities';
import { IFilterSubmissions } from '../interfaces';
import { FindSubmissionById, FindSubmissions } from '../queries';

@Controller('submissions')
export class SubmissionsController extends AbstractController {
  @Post()
  create(@Body() dto: CreateSubmissionDto, @CurrentUser() user: User): Promise<Submission> {
    return this.commandHandler.execute(new CreateSubmission(dto, user.id));
  }

  @Get()
  findAll(@Query() query: IFilterSubmissions): Promise<[Submission[], number]> {
    return this.queryHandler.execute(new FindSubmissions(query));
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Submission> {
    return this.queryHandler.execute(new FindSubmissionById(id));
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSubmissionDto): Promise<Submission> {
    return this.commandHandler.execute(new UpdateSubmission(id, dto));
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.commandHandler.execute(new DeleteSubmission(id));
  }
}
