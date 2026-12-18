export const BACKUP_FORMAT = "no-shuffle-backup";
export const BACKUP_VERSION = 1;
export const BACKUP_FILENAME = "no-shuffle-backup.json";

export const BACKUP_TABLES = [
  "studio_docs",
  "lyrics",
  "subscribers",
  "comments",
  "nominations",
  "nomination_cosigns",
  "guest_mixes",
  "votes",
  "site_media",
] as const;

export type BackupTable = (typeof BACKUP_TABLES)[number];
export type BackupCounts = Record<BackupTable, number>;
