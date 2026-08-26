import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { AbstractController } from '@/shared/abstracts';
import { CreateCollectionVersion, DeleteCollectionVersion, UpdateCollectionVersion } from '../commands';
import { CreateCollectionVersionDto, UpdateCollectionVersionDto } from '../dto';
import { CollectionVersion } from '../entities';
import { IFilterCollectionVersions } from '../interfaces';
import { FindCollectionVersionById, FindCollectionVersions } from '../queries';

@Controller('collection-versions')
export class CollectionVersionsController extends AbstractController {
  @Post()
  create(@Body() dto: CreateCollectionVersionDto): Promise<CollectionVersion> {
    return this.commandHandler.execute(new CreateCollectionVersion(dto));
  }

  @Get()
  findAll(@Query() query: IFilterCollectionVersions): Promise<[CollectionVersion[], number]> {
    return this.queryHandler.execute(new FindCollectionVersions(query));
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<CollectionVersion> {
    return this.queryHandler.execute(new FindCollectionVersionById(id));
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCollectionVersionDto): Promise<CollectionVersion> {
    return this.commandHandler.execute(new UpdateCollectionVersion(id, dto));
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.commandHandler.execute(new DeleteCollectionVersion(id));
  }
}
