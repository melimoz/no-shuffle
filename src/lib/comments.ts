import "server-only";
import { randomBytes } from "node:crypto";
import { getArchivePost } from "./archive";
import { LISTICLES } from "./catalog";
import {
  cleanComment,
  cleanName,
  readerScale,
  type ReaderComment,
} from "./comment-types";
import { sql } from "./db";
import { publishedPlaylist, publishedPost } from "./published";
import { isVerdict, type Verdict } from "./verdicts";

type Row = {
  id: string;
  target: string;
  name: string;
  body: string;
  verdict: string | null;
  label: string;
  created_at: Date | string;
};

function stamp(value: Date | string) {
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

function fromRow(row: Row): ReaderComment {
  return {
    id: row.id,
    target: row.target,
    name: row.name,
    body: row.body,
    verdict: row.verdict && isVerdict(row.verdict) ? row.verdict : null,
    label: row.label,
    createdAt: stamp(row.created_at),
  };
}

const COLUMNS = "id, target, name, body, verdict, label, created_at";

export async function listComments(target: string) {
  const rows = await sql<Row>(
    `select ${COLUMNS} from comments where target = $1 order by created_at desc, id desc`,
    [target],
  );
  return rows.map(fromRow);
}

export async function listRecentComments(limit = 80) {
  const rows = await sql<Row>(
    `select ${COLUMNS} from comments order by created_at desc, id desc limit $1`,
    [limit],
  );
  return rows.map(fromRow);
}

export async function commentTarget(target: string): Promise<{ label: string; verdicts: Verdict[] | null } | null> {
  if (target === "sotd:page") return { label: "Song of the Day", verdicts: null };
  const match = /^(post|listicle|playlist|archive):([a-z0-9-]{1,120})$/.exec(target);
  if (!match) return null;
  const [, kind, slug] = match;
  if (kind === "post") {
    const post = await publishedPost(slug);
    if (!post) return null;
    const album = post.media?.kind === "album" || Boolean(post.rating.skips);
    return { label: post.title, verdicts: post.category === "review" ? readerScale(album) : null };
  }
  if (kind === "listicle") {
    const piece = LISTICLES.find((item) => item.slug === slug);
    return piece ? { label: piece.title, verdicts: null } : null;
  }
  if (kind === "playlist") {
    const piece = await publishedPlaylist(slug);
    return piece ? { label: piece.title, verdicts: null } : null;
  }
  const archived = getArchivePost(slug);
  return archived ? { label: archived.title, verdicts: null } : null;
}

export async function addComment(input: {
  target: string;
  name: unknown;
  body: unknown;
  verdict: unknown;
}) {
  const place = await commentTarget(input.target);
  if (!place) return { error: "That page isn’t open for comments.", status: 404 as const };
  const name = cleanName(input.name);
  if (!name) {
    const tooLong = typeof input.name === "string" && input.name.trim().length > 60;
    return { error: tooLong ? "That name is too long." : "Add your name.", status: 400 as const };
  }
  const body = cleanComment(input.body);
  if (!body) {
    const tooLong = typeof input.body === "string" && input.body.trim().length > 1500;
    return { error: tooLong ? "That comment is too long." : "Write a comment.", status: 400 as const };
  }
  let verdict: Verdict | null = null;
  if (typeof input.verdict === "string" && input.verdict.trim()) {
    if (!place.verdicts || !place.verdicts.includes(input.verdict as Verdict)) {
      return { error: "That verdict isn’t on this page.", status: 400 as const };
    }
    verdict = input.verdict as Verdict;
  }
  const count = await sql<{ n: string }>("select count(*)::text as n from comments");
  if (Number(count[0]?.n ?? 0) >= 2000) {
    return { error: "The comment box is full right now.", status: 503 as const };
  }
  const id = `cmt_${randomBytes(9).toString("base64url")}`;
  await sql(
    `insert into comments (id, target, name, body, verdict, label) values ($1, $2, $3, $4, $5, $6)`,
    [id, input.target, name, body, verdict, place.label],
  );
  return { comments: await listComments(input.target) };
}

export async function deleteComment(id: string) {
  if (!/^cmt_[A-Za-z0-9_-]{8,40}$/.test(id)) return false;
  const rows = await sql<{ id: string }>("delete from comments where id = $1 returning id", [id]);
  return rows.length > 0;
}
