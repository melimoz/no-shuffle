import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PollBoard } from "@/components/PollBoard";
import { pollViews } from "@/lib/polls";
import { isVoterId, VOTER_COOKIE } from "@/lib/voter";

export const metadata: Metadata = {
  title: "Polls",
  description: "Music polls on Words and Guitar. Vote, watch the bars move, come back and the vote is still there.",
};

export const dynamic = "force-dynamic";

export default async function PollsPage() {
  const jar = await cookies();
  const voter = jar.get(VOTER_COOKIE)?.value ?? null;
  const polls = await pollViews(isVoterId(voter) ? voter : null);

  return (
    <div className="page">
      <p className="kicker">The jar</p>
      <h1 className="page-title">Polls</h1>
      <p className="lede">
        One vote per browser, and you can move it. The counts live in the site’s database, so a reload does not empty
        the jar. No accounts. No guilt. Pick a side.
      </p>
      <PollBoard polls={polls} />
    </div>
  );
}
