/** A skill on a passport: what was demonstrated, never a self-score. */
export function serializeUserSkill(us: any) {
  if (!us) return null;
  return {
    skill: us.skill?.name ?? us.skill?.slug ?? null,
    level: us.level ?? null,
    status: us.status ?? null,
    verifiedAt: us.verifiedAt ?? null,
  };
}
