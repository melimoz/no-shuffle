import "server-only";
import {
  BACKUP_FORMAT,
  BACKUP_TABLES,
  BACKUP_VERSION,
  type BackupCounts,
  type BackupTable,
} from "./backup-format";
import { withTransaction, type Sql } from "./db";

export { BACKUP_FILENAME, BACKUP_FORMAT, BACKUP_TABLES, BACKUP_VERSION } from "./backup-format";
export type { BackupCounts, BackupTable } from "./backup-format";

type DocRow = { id: string; kind: string; slug: string; body: unknown; seeded: boolean; updated_at: string };
type LyricRow = {
  id: string;
  lyric: string;
  artist: string;
  song: string;
  year: string;
  listen_url: string;
  pinned: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
};
type SubscriberRow = { email: string; created_at: string };
type CommentRow = {
  id: string;
  target: string;
  name: string;
  body: string;
  verdict: string | null;
  label: string;
  created_at: string;
};
type NominationRow = {
  id: string;
  playlist: string;
  artist: string;
  title: string;
  spotify_url: string | null;
  submitter: string;
  note: string;
  added: boolean;
  created_at: string;
};
type CosignRow = { nomination_id: string; voter_hash: string; created_at: string };
type MixRow = {
  id: string;
  title: string;
  spotify_url: string;
  spotify_id: string;
  submitter: string;
  pitch: string;
  status: "pending" | "approved";
  created_at: string;
};
type VoteRow = { poll_id: string; option_id: string; voter_hash: string; updated_at: string };
type MediaRow = { id: string; content_type: string; bytes: string; updated_at: string };

export type BackupFile = {
  format: typeof BACKUP_FORMAT;
  version: typeof BACKUP_VERSION;
  exportedAt: string;
  tables: {
    studio_docs: DocRow[];
    lyrics: LyricRow[];
    subscribers: SubscriberRow[];
    comments: CommentRow[];
    nominations: NominationRow[];
    nomination_cosigns: CosignRow[];
    guest_mixes: MixRow[];
    votes: VoteRow[];
    site_media: MediaRow[];
  };
};

export class BackupError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

const ROW_CAP = 20_000;
const TEXT_CAP = 200_000;
const BODY_CAP = 2_000_000;
const MEDIA_CAP = 8_000_000;
const IDENT = /^[a-z_][a-z0-9_]*$/;

function fail(message: string, status = 400): never {
  throw new BackupError(message, status);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stamp(value: unknown, field: string) {
  const date = value instanceof Date ? value : typeof value === "string" ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) fail(`${field} needs a time.`);
  return date.toISOString();
}

function flag(value: unknown, field: string) {
  if (typeof value === "boolean") return value;
  fail(`${field} needs a true or false.`);
}

function text(value: unknown, field: string, max = TEXT_CAP, required = false) {
  if (typeof value !== "string" || value.length > max || (required && value.length === 0)) {
    fail(`${field} is missing or too long.`);
  }
  return value;
}

function optionalText(value: unknown, field: string, max = TEXT_CAP) {
  if (value === null) return null;
  if (typeof value !== "string" || value.length > max) fail(`${field} is too long.`);
  return value;
}

function rowsOf(value: unknown, table: BackupTable) {
  if (!Array.isArray(value)) fail(`${table} needs a list of rows.`);
  if (value.length > ROW_CAP) fail(`${table} has too many rows.`);
  return value;
}

function unique(keys: string[], table: string) {
  if (new Set(keys).size !== keys.length) fail(`${table} has a repeated id.`);
}

function asJson(value: unknown) {
  if (typeof value === "string") {
    if (value.length > BODY_CAP) fail("studio_docs body is too long.");
    try {
      return JSON.parse(value) as unknown;
    } catch {
      fail("studio_docs body is not JSON.");
    }
  }
  if (value === null || value === undefined) fail("studio_docs body is missing.");
  const encoded = JSON.stringify(value);
  if (!encoded || encoded.length > BODY_CAP) fail("studio_docs body is too long.");
  return value;
}

function toBase64(value: unknown) {
  if (value instanceof Uint8Array) return Buffer.from(value).toString("base64");
  if (typeof value === "string" && value.startsWith("\\x")) {
    const hex = value.slice(2);
    if (!hex || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
    return Buffer.from(hex, "hex").toString("base64");
  }
  return null;
}

function fromBase64(value: unknown) {
  if (typeof value !== "string" || value.length === 0 || value.length % 4 !== 0) fail("site_media bytes must be base64.");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) fail("site_media bytes must be base64.");
  const bytes = Buffer.from(value, "base64");
  if (bytes.length === 0 || bytes.length > MEDIA_CAP || bytes.toString("base64") !== value) {
    fail("site_media bytes must be base64.");
  }
  return bytes;
}

function parseDocs(value: unknown): DocRow[] {
  const rows = rowsOf(value, "studio_docs").map((row) => {
    if (!isRecord(row)) fail("studio_docs has a row this desk can't read.");
    return {
      id: text(row.id, "studio_docs id", 200, true),
      kind: text(row.kind, "studio_docs kind", 40, true),
      slug: text(row.slug, "studio_docs slug", 200, true),
      body: asJson(row.body),
      seeded: flag(row.seeded, "studio_docs seeded"),
      updated_at: stamp(row.updated_at, "studio_docs updated_at"),
    };
  });
  unique(rows.map((row) => row.id), "studio_docs");
  return rows;
}

function parseLyrics(value: unknown): LyricRow[] {
  const rows = rowsOf(value, "lyrics").map((row) => {
    if (!isRecord(row)) fail("lyrics has a row this desk can't read.");
    return {
      id: text(row.id, "lyrics id", 200, true),
      lyric: text(row.lyric, "lyrics lyric"),
      artist: text(row.artist, "lyrics artist", 300),
      song: text(row.song, "lyrics song", 300),
      year: typeof row.year === "string" && row.year.length <= 20 ? row.year : fail("lyrics year is missing or too long."),
      listen_url: typeof row.listen_url === "string" && row.listen_url.length <= 2000 ? row.listen_url : fail("lyrics listen_url is missing or too long."),
      pinned: flag(row.pinned, "lyrics pinned"),
      active: flag(row.active, "lyrics active"),
      created_at: stamp(row.created_at, "lyrics created_at"),
      updated_at: stamp(row.updated_at, "lyrics updated_at"),
    };
  });
  unique(rows.map((row) => row.id), "lyrics");
  return rows;
}

function parseSubscribers(value: unknown): SubscriberRow[] {
  const rows = rowsOf(value, "subscribers").map((row) => {
    if (!isRecord(row)) fail("subscribers has a row this desk can't read.");
    return {
      email: text(row.email, "subscribers email", 254, true),
      created_at: stamp(row.created_at, "subscribers created_at"),
    };
  });
  unique(rows.map((row) => row.email), "subscribers");
  return rows;
}

function parseComments(value: unknown): CommentRow[] {
  const rows = rowsOf(value, "comments").map((row) => {
    if (!isRecord(row)) fail("comments has a row this desk can't read.");
    return {
      id: text(row.id, "comments id", 200, true),
      target: text(row.target, "comments target", 300, true),
      name: text(row.name, "comments name", 200),
      body: text(row.body, "comments body"),
      verdict: optionalText(row.verdict, "comments verdict", 80),
      label: typeof row.label === "string" && row.label.length <= 200 ? row.label : fail("comments label is missing or too long."),
      created_at: stamp(row.created_at, "comments created_at"),
    };
  });
  unique(rows.map((row) => row.id), "comments");
  return rows;
}

function parseNominations(value: unknown): NominationRow[] {
  const rows = rowsOf(value, "nominations").map((row) => {
    if (!isRecord(row)) fail("nominations has a row this desk can't read.");
    return {
      id: text(row.id, "nominations id", 200, true),
      playlist: text(row.playlist, "nominations playlist", 80),
      artist: text(row.artist, "nominations artist", 300),
      title: text(row.title, "nominations title", 300),
      spotify_url: optionalText(row.spotify_url, "nominations spotify_url", 2000),
      submitter: text(row.submitter, "nominations submitter", 200),
      note: text(row.note, "nominations note"),
      added: flag(row.added, "nominations added"),
      created_at: stamp(row.created_at, "nominations created_at"),
    };
  });
  unique(rows.map((row) => row.id), "nominations");
  return rows;
}

function parseCosigns(value: unknown, nominationIds: Set<string>): CosignRow[] {
  const rows = rowsOf(value, "nomination_cosigns").map((row) => {
    if (!isRecord(row)) fail("nomination_cosigns has a row this desk can't read.");
    const nomination_id = text(row.nomination_id, "nomination_cosigns nomination_id", 200, true);
    if (!nominationIds.has(nomination_id)) fail("nomination_cosigns points at a nomination that is not in the backup.");
    return {
      nomination_id,
      voter_hash: text(row.voter_hash, "nomination_cosigns voter_hash", 200, true),
      created_at: stamp(row.created_at, "nomination_cosigns created_at"),
    };
  });
  unique(rows.map((row) => `${row.nomination_id}\n${row.voter_hash}`), "nomination_cosigns");
  return rows;
}

function parseMixes(value: unknown): MixRow[] {
  const rows = rowsOf(value, "guest_mixes").map((row) => {
    if (!isRecord(row)) fail("guest_mixes has a row this desk can't read.");
    let status: "pending" | "approved";
    if (row.status === "pending" || row.status === "approved") status = row.status;
    else fail("guest_mixes status has to be pending or approved.");
    return {
      id: text(row.id, "guest_mixes id", 200, true),
      title: text(row.title, "guest_mixes title", 300),
      spotify_url: text(row.spotify_url, "guest_mixes spotify_url", 2000),
      spotify_id: text(row.spotify_id, "guest_mixes spotify_id", 80),
      submitter: text(row.submitter, "guest_mixes submitter", 200),
      pitch: text(row.pitch, "guest_mixes pitch"),
      status,
      created_at: stamp(row.created_at, "guest_mixes created_at"),
    };
  });
  unique(rows.map((row) => row.id), "guest_mixes");
  return rows;
}

function parseVotes(value: unknown): VoteRow[] {
  const rows = rowsOf(value, "votes").map((row) => {
    if (!isRecord(row)) fail("votes has a row this desk can't read.");
    return {
      poll_id: text(row.poll_id, "votes poll_id", 200, true),
      option_id: text(row.option_id, "votes option_id", 200, true),
      voter_hash: text(row.voter_hash, "votes voter_hash", 200, true),
      updated_at: stamp(row.updated_at, "votes updated_at"),
    };
  });
  unique(rows.map((row) => `${row.poll_id}\n${row.voter_hash}`), "votes");
  return rows;
}

function parseMedia(value: unknown): MediaRow[] {
  const rows = rowsOf(value, "site_media").map((row) => {
    if (!isRecord(row)) fail("site_media has a row this desk can't read.");
    const content_type = text(row.content_type, "site_media content_type", 100, true);
    if (!/^[\w.+-]+\/[\w.+-]+$/.test(content_type)) fail("site_media content_type is not a media type.");
    fromBase64(row.bytes);
    return {
      id: text(row.id, "site_media id", 200, true),
      content_type,
      bytes: row.bytes as string,
      updated_at: stamp(row.updated_at, "site_media updated_at"),
    };
  });
  unique(rows.map((row) => row.id), "site_media");
  return rows;
}

export function parseBackup(input: unknown): BackupFile {
  if (!isRecord(input) || input.format !== BACKUP_FORMAT || input.version !== BACKUP_VERSION) {
    fail("That file is not a No Shuffle backup.");
  }
  if ("studio_meta" in input) fail("That file is not a No Shuffle backup.");
  if (!isRecord(input.tables)) fail("That file is not a No Shuffle backup.");
  if ("studio_meta" in input.tables) fail("That backup includes the studio sign-in key. Leave that table out.");
  for (const table of BACKUP_TABLES) {
    if (!(table in input.tables)) fail(`That backup is missing ${table}.`);
  }
  const nominations = parseNominations(input.tables.nominations);
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: stamp(input.exportedAt, "exportedAt"),
    tables: {
      studio_docs: parseDocs(input.tables.studio_docs),
      lyrics: parseLyrics(input.tables.lyrics),
      subscribers: parseSubscribers(input.tables.subscribers),
      comments: parseComments(input.tables.comments),
      nominations,
      nomination_cosigns: parseCosigns(input.tables.nomination_cosigns, new Set(nominations.map((row) => row.id))),
      guest_mixes: parseMixes(input.tables.guest_mixes),
      votes: parseVotes(input.tables.votes),
      site_media: parseMedia(input.tables.site_media),
    },
  };
}

async function syncSequences(query: Sql) {
  const sequences = await query<{
    schema_name: string;
    sequence_name: string;
    table_name: string;
    column_name: string;
    type_name: string;
  }>(
    `select n.nspname as schema_name, s.relname as sequence_name, c.relname as table_name,
            a.attname as column_name, t.typname as type_name
     from pg_class s
     join pg_namespace n on n.oid = s.relnamespace
     join pg_depend d on d.objid = s.oid and d.deptype = 'a'
     join pg_class c on c.oid = d.refobjid
     join pg_attribute a on a.attrelid = c.oid and a.attnum = d.refobjsubid
     join pg_type t on t.oid = a.atttypid
     where s.relkind = 'S'`,
  );
  const tables = new Set<string>(BACKUP_TABLES);
  for (const sequence of sequences) {
    if (!tables.has(sequence.table_name)) continue;
    if (!["int2", "int4", "int8"].includes(sequence.type_name)) continue;
    const names = [sequence.schema_name, sequence.sequence_name, sequence.table_name, sequence.column_name];
    if (!names.every((name) => IDENT.test(name))) continue;
    await query(
      `select setval('"${sequence.schema_name}"."${sequence.sequence_name}"',
        coalesce((select max("${sequence.column_name}") from "${sequence.table_name}"), 1),
        (select count(*) > 0 from "${sequence.table_name}"))`,
    );
  }
}

export async function exportBackup(): Promise<BackupFile> {
  return withTransaction(async (query) => {
    const docs = await query<Omit<DocRow, "body" | "updated_at"> & { body: unknown; updated_at: unknown }>(
      "select id, kind, slug, body, seeded, updated_at from studio_docs order by id",
    );
    const lyrics = await query<Record<string, unknown>>(
      "select id, lyric, artist, song, year, listen_url, pinned, active, created_at, updated_at from lyrics order by id",
    );
    const subscribers = await query<Record<string, unknown>>(
      "select email, created_at from subscribers order by email",
    );
    const comments = await query<Record<string, unknown>>(
      "select id, target, name, body, verdict, label, created_at from comments order by id",
    );
    const nominations = await query<Record<string, unknown>>(
      "select id, playlist, artist, title, spotify_url, submitter, note, added, created_at from nominations order by id",
    );
    const cosigns = await query<Record<string, unknown>>(
      "select nomination_id, voter_hash, created_at from nomination_cosigns order by nomination_id, voter_hash",
    );
    const mixes = await query<Record<string, unknown>>(
      "select id, title, spotify_url, spotify_id, submitter, pitch, status, created_at from guest_mixes order by id",
    );
    const votes = await query<Record<string, unknown>>(
      "select poll_id, option_id, voter_hash, updated_at from votes order by poll_id, voter_hash",
    );
    const media = await query<{ id: string; content_type: string; bytes: unknown; updated_at: unknown }>(
      "select id, content_type, bytes, updated_at from site_media order by id",
    );
    const file: BackupFile = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      tables: {
        studio_docs: docs.map((row) => ({
          id: String(row.id),
          kind: String(row.kind),
          slug: String(row.slug),
          body: asJson(row.body),
          seeded: flag(row.seeded, "studio_docs seeded"),
          updated_at: stamp(row.updated_at, "studio_docs updated_at"),
        })),
        lyrics: parseLyrics(lyrics),
        subscribers: parseSubscribers(subscribers),
        comments: parseComments(comments),
        nominations: parseNominations(nominations),
        nomination_cosigns: parseCosigns(cosigns, new Set(nominations.map((row) => String(row.id)))),
        guest_mixes: parseMixes(mixes),
        votes: parseVotes(votes),
        site_media: media.map((row) => {
          const bytes = toBase64(row.bytes);
          if (!bytes) fail("site_media bytes could not be read.");
          return {
            id: row.id,
            content_type: row.content_type,
            bytes,
            updated_at: stamp(row.updated_at, "site_media updated_at"),
          };
        }),
      },
    };
    return file;
  });
}

export async function restoreBackup(input: unknown): Promise<BackupCounts> {
  const backup = parseBackup(input);
  const counts = await withTransaction(async (query) => {
    await query("delete from nomination_cosigns");
    await query("delete from nominations");
    await query("delete from guest_mixes");
    await query("delete from votes");
    await query("delete from comments");
    await query("delete from subscribers");
    await query("delete from lyrics");
    await query("delete from site_media");
    await query("delete from studio_docs");
    for (const row of backup.tables.studio_docs) {
      await query(
        `insert into studio_docs (id, kind, slug, body, seeded, updated_at)
         values ($1, $2, $3, $4::jsonb, $5, $6)`,
        [row.id, row.kind, row.slug, JSON.stringify(row.body), row.seeded, row.updated_at],
      );
    }
    for (const row of backup.tables.lyrics) {
      await query(
        `insert into lyrics (id, lyric, artist, song, year, listen_url, pinned, active, created_at, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [row.id, row.lyric, row.artist, row.song, row.year, row.listen_url, row.pinned, row.active, row.created_at, row.updated_at],
      );
    }
    for (const row of backup.tables.subscribers) {
      await query("insert into subscribers (email, created_at) values ($1, $2)", [row.email, row.created_at]);
    }
    for (const row of backup.tables.comments) {
      await query(
        `insert into comments (id, target, name, body, verdict, label, created_at)
         values ($1, $2, $3, $4, $5, $6, $7)`,
        [row.id, row.target, row.name, row.body, row.verdict, row.label, row.created_at],
      );
    }
    for (const row of backup.tables.nominations) {
      await query(
        `insert into nominations (id, playlist, artist, title, spotify_url, submitter, note, added, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [row.id, row.playlist, row.artist, row.title, row.spotify_url, row.submitter, row.note, row.added, row.created_at],
      );
    }
    for (const row of backup.tables.nomination_cosigns) {
      await query(
        `insert into nomination_cosigns (nomination_id, voter_hash, created_at) values ($1, $2, $3)`,
        [row.nomination_id, row.voter_hash, row.created_at],
      );
    }
    for (const row of backup.tables.guest_mixes) {
      await query(
        `insert into guest_mixes (id, title, spotify_url, spotify_id, submitter, pitch, status, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [row.id, row.title, row.spotify_url, row.spotify_id, row.submitter, row.pitch, row.status, row.created_at],
      );
    }
    for (const row of backup.tables.votes) {
      await query(
        `insert into votes (poll_id, option_id, voter_hash, updated_at) values ($1, $2, $3, $4)`,
        [row.poll_id, row.option_id, row.voter_hash, row.updated_at],
      );
    }
    for (const row of backup.tables.site_media) {
      await query(
        `insert into site_media (id, content_type, bytes, updated_at) values ($1, $2, $3, $4)`,
        [row.id, row.content_type, fromBase64(row.bytes), row.updated_at],
      );
    }
    await syncSequences(query);
    return Object.fromEntries(BACKUP_TABLES.map((table) => [table, backup.tables[table].length])) as BackupCounts;
  });
  return counts;
}
