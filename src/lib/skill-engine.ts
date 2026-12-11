// Skill graph helpers: gap analysis, learning path ordering (prereqs first)
export function skillGaps(required: { id: string; name: string }[], current: { skillId: string; level: string }[]) {
  const have = new Set(current.map((c) => c.skillId));
  return required.filter((r) => !have.has(r.id));
}
export function orderByPrerequisites<T extends { id: string; prerequisites?: { id: string }[] }>(skills: T[]): T[] {
  const map = new Map(skills.map((s) => [s.id, s]));
  const visited = new Set<string>(); const result: T[] = [];
  function visit(s: T) {
    if (visited.has(s.id)) return; visited.add(s.id);
    s.prerequisites?.forEach((p) => { const dep = map.get(p.id); if (dep) visit(dep); });
    result.push(s);
  }
  skills.forEach(visit);
  return result;
}
