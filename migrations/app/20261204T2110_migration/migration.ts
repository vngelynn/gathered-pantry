#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/7c847ed33a673bc6b7bb8dc0c2028c664caba64a75bfffecd4a4e3d0992438e5/contract';
import startContract from '../../snapshots/7c847ed33a673bc6b7bb8dc0c2028c664caba64a75bfffecd4a4e3d0992438e5/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/a6534cad89f4277a4fc50f533a9f0b53540414a08ba9a6f5e49d1091d64bd219/contract';
import endContract from '../../snapshots/a6534cad89f4277a4fc50f533a9f0b53540414a08ba9a6f5e49d1091d64bd219/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'saved_recipes',
        column: col('isFavorite', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
