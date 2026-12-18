import type { Metadata } from "next";
import { cookies } from "next/headers";
import { SubmitHub } from "@/components/SubmitHub";
import { listNominations } from "@/lib/submissions";
import { nominationTargets } from "@/lib/submission-types";
import { isVoterId, VOTER_COOKIE } from "@/lib/voter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Submit",
  description: "Nominate a song or send Melissa Shain a full mix. Mixes stay private until she posts them.",
};

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const params = await searchParams;
  const jar = await cookies();
  const voter = jar.get(VOTER_COOKIE)?.value ?? null;
  const nominations = await listNominations(isVoterId(voter) ? voter : null);
  return (
    <div className="page">
      <p className="kicker">Send it in</p>
      <h1 className="page-title">Submit</h1>
      <p className="lede">Nominate a song for a mix, or send a whole playlist. I read every mix before it goes up.</p>
      <SubmitHub initialTab={params.tab === "mix" ? "mix" : "song"} nominations={nominations} targets={nominationTargets()} />
    </div>
  );
}
