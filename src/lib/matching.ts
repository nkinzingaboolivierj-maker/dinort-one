// Matching engine — evidence-based, never uses protected characteristics, never auto-hires.
export interface MatchInput { requiredSkillIds: string[]; userSkillIds: string[]; verifiedSkillIds: string[]; evidenceCount: number; experienceCount: number; availability?: string; languages?: string[]; requiredLanguages?: string[]; workMode?: string; }
export function computeMatch(input: MatchInput): { score: number; explanation: string[] } {
  const explanation: string[] = [];
  if (!input.requiredSkillIds.length) { explanation.push("No required skills listed — manual review recommended"); return { score: 50, explanation }; }
  const matched = input.requiredSkillIds.filter((id) => input.userSkillIds.includes(id));
  const verified = input.requiredSkillIds.filter((id) => input.verifiedSkillIds.includes(id));
  const skillScore = (matched.length / input.requiredSkillIds.length) * 60;
  const verifiedScore = (verified.length / input.requiredSkillIds.length) * 20;
  const evidenceScore = Math.min(10, input.evidenceCount * 2);
  const expScore = Math.min(10, input.experienceCount * 2);
  if (matched.length) explanation.push(`${matched.length} required skill(s) matched`);
  if (verified.length) explanation.push(`${verified.length} verified skill(s)`);
  if (input.evidenceCount) explanation.push(`${input.evidenceCount} evidence item(s) on file`);
  if (input.experienceCount) explanation.push(`${input.experienceCount} experience record(s)`);
  if (input.requiredLanguages?.length && input.languages?.length) {
    const langMatch = input.requiredLanguages.filter((l) => input.languages!.includes(l));
    if (langMatch.length) explanation.push(`Language match: ${langMatch.join(", ")}`);
  }
  const score = Math.round(Math.min(100, skillScore + verifiedScore + evidenceScore + expScore));
  return { score, explanation: explanation.length ? explanation : ["Limited signals — review profile manually"] };
}
