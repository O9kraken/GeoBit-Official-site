import { sql, type MigrateUpArgs, type MigrateDownArgs } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs) {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS post_readers (
      post_id integer NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      reader char(64) NOT NULL,
      PRIMARY KEY(post_id, reader)
    )
  `)
}
export async function down({ db }: MigrateDownArgs) {
  await db.execute(sql`DROP TABLE IF EXISTS post_readers`)
}
