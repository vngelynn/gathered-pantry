#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/a6534cad89f4277a4fc50f533a9f0b53540414a08ba9a6f5e49d1091d64bd219/contract';
import startContract from '../../snapshots/a6534cad89f4277a4fc50f533a9f0b53540414a08ba9a6f5e49d1091d64bd219/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ecb133b7686eb34184da4ac40d20d41d6a3eca5d75ba6878999b3c13dbba5add/contract';
import endContract from '../../snapshots/ecb133b7686eb34184da4ac40d20d41d6a3eca5d75ba6878999b3c13dbba5add/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'collection_recipes',
        columns: [
          col('collectionId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('savedRecipeId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'collections',
        columns: [
          col('createdAt', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-temporal@1' },
          }),
          col('userId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'collection_recipes',
        constraint: 'collection_recipes_collectionId_savedRecipeId_key',
        columns: ['collectionId', 'savedRecipeId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'collections',
        constraint: 'collections_userId_name_key',
        columns: ['userId', 'name'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
