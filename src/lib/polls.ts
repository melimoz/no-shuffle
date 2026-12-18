import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { POLLS } from "./content";
import { sql } from "./db";
import { percentages } from "./format";
import type { PollView } from "./poll-types";
import { isVoterId } from "./voter";

export type { PollView };

export function hashVoter(id: string) {
  return createHash("sha256").update(id).digest("hex");
}

export function newVoterId() {
  return randomBytes(16).toString("hex");
}

export function findChoice(pollId: string, optionId: string) {
  const poll = POLLS.find((item) => item.id === pollId);
  const option = poll?.options.find((item) => item.id === optionId);
  if (!poll || !option) return null;
  return { poll, option };
}

function asInt(value: unknown) {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? number : 0;
}

export async function pollViews(voterId: string | null): Promise<PollView[]> {
  const hash = isVoterId(voterId) ? hashVoter(voterId) : null;
  const counts = await sql<{ poll_id: string; option_id: string; votes: number | string }>(
    "select poll_id, option_id, count(*)::int as votes from votes group by poll_id, option_id",
  );
  const mineRows = hash
    ? await sql<{ poll_id: string; option_id: string }>(
        "select poll_id, option_id from votes where voter_hash = $1",
        [hash],
      )
    : [];
  const mine = new Map(mineRows.map((row) => [row.poll_id, row.option_id]));
  const byPoll = new Map<string, Map<string, number>>();
  for (const row of counts) {
    const bucket = byPoll.get(row.poll_id) ?? new Map<string, number>();
    bucket.set(row.option_id, asInt(row.votes));
    byPoll.set(row.poll_id, bucket);
  }

  return POLLS.map((poll) => {
    const bucket = byPoll.get(poll.id) ?? new Map<string, number>();
    const votes = poll.options.map((option) => bucket.get(option.id) ?? 0);
    const pcts = percentages(votes);
    const total = votes.reduce((sum, count) => sum + count, 0);
    const picked = mine.get(poll.id) ?? null;
    return {
      id: poll.id,
      kicker: poll.kicker,
      question: poll.question,
      dek: poll.dek,
      total,
      mine: picked && poll.options.some((option) => option.id === picked) ? picked : null,
      options: poll.options.map((option, index) => ({
        id: option.id,
        label: option.label,
        detail: option.detail,
        votes: votes[index] ?? 0,
        pct: pcts[index] ?? 0,
      })),
    };
  });
}

export async function castVote(voterId: string, pollId: string, optionId: string) {
  if (!findChoice(pollId, optionId) || !isVoterId(voterId)) return null;
  await sql(
    `insert into votes (poll_id, option_id, voter_hash)
     values ($1, $2, $3)
     on conflict (poll_id, voter_hash)
     do update set option_id = excluded.option_id, updated_at = now()`,
    [pollId, optionId, hashVoter(voterId)],
  );
  return pollViews(voterId);
}
