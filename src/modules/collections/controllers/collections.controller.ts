import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { AbstractController } from '@/shared/abstracts';
import { CurrentUser } from '@/modules/auth/decorators';
import { User } from '@/modules/users/entities/user.entity';
import { CreateCollection, DeleteCollection, UpdateCollection } from '../commands';
import { CreateCollectionDto, UpdateCollectionDto } from '../dto';
import { Collection } from '../entities';
import { IFilterCollections } from '../interfaces';
import { FindCollectionById, FindCollections } from '../queries';

@Controller('collections')
export class CollectionsController extends AbstractController {
  @Post()
  create(@Body() dto: CreateCollectionDto, @CurrentUser() user: User): Promise<Collection> {
    return this.commandHandler.execute(new CreateCollection(dto, user.id));
  }

  @Get()
  findAll(@Query() query: IFilterCollections): Promise<[Collection[], number]> {
    return this.queryHandler.execute(new FindCollections(query));
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Collection> {
    return this.queryHandler.execute(new FindCollectionById(id));
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCollectionDto): Promise<Collection> {
    return this.commandHandler.execute(new UpdateCollection(id, dto));
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.commandHandler.execute(new DeleteCollection(id));
  }
}
