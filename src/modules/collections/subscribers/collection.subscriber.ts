import slugify from 'slugify';
import { EntitySubscriberInterface, EventSubscriber, InsertEvent, UpdateEvent } from 'typeorm';
import { Collection } from '../entities';

@EventSubscriber()
export class CollectionSubscriber implements EntitySubscriberInterface<Collection> {
  listenTo(): typeof Collection {
    return Collection;
  }

  beforeInsert(event: InsertEvent<Collection>): void {
    event.entity.slug = this.slugify(event.entity.slug || event.entity.name);
  }

  beforeUpdate(event: UpdateEvent<Collection>): void {
    if (!event.entity) return;
    event.entity.slug = this.slugify(event.entity.slug || event.entity.name);
  }

  private slugify(value: string): string {
    return slugify(value, { lower: true, strict: true, trim: true });
  }
}
