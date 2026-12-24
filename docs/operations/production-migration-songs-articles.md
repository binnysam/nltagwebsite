# Production migration: songs, articles and review notes (`0006_songs_articles`)

**Status: applied to production on 24 Dec 2026** with the owner's approval, in the build that deployed PR #70 (backup taken first; `__drizzle_migrations` went from 6 to 7 rows). The temporary build variable was removed afterwards. The steps below are kept as the record.

**Order matters:** this version of the website reads the new column and tables. Apply the migration in the same build that deploys it (the build script migrates before it builds), never deploy without it.

## What changes
| Change | Effect on existing data |
|---|---|
| New tables `song_detail`, `article_detail` | none |
| `content_item.type` gains `SONG` and `ARTICLE` at the end of the list | none; existing values keep their meaning |
| `content_item.review_note`, `varchar(500)`, empty | none |

No row is changed or removed. `__drizzle_migrations` gains 1 row.

## Steps
Follow `production-migration-cms.md` §1 (backup) and §2 (one build with `NLTAG_APPROVED_PRODUCTION_MIGRATION=1`, then remove the variable).

## Check
```sql
SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN ('song_detail','article_detail'); -- 2
SHOW COLUMNS FROM content_item LIKE 'review_note'; -- 1 row
SELECT COUNT(*) FROM __drizzle_migrations; -- one more than before
```

## Going back
The previous version of the website ignores the new column and tables, so redeploying it is enough; leave them in place. Remove songs and articles in the admin first: the previous version does not know those two types.
