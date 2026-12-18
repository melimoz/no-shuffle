export const VOTER_COOKIE = "wg_voter";

export function isVoterId(value: string | undefined | null): value is string {
  return !!value && /^[a-f0-9]{32}$/.test(value);
}

export function readCookie(header: string | null, name: string) {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}
