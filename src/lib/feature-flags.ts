import { db } from "./db";
export async function isFeatureEnabled(key: string, userId?: string, country?: string, plan?: string): Promise<boolean> {
  try {
    const flag = await db.featureFlag.findUnique({ where: { key } });
    if (!flag) return false;
    if (!flag.enabled) return false;
    const t: any = flag.targeting ?? {};
    if (t.countries?.length && country && !t.countries.includes(country)) return false;
    if (t.plans?.length && plan && !t.plans.includes(plan)) return false;
    if (t.userIds?.length && userId && !t.userIds.includes(userId)) return false;
    if (flag.rolloutPct > 0 && flag.rolloutPct < 100 && userId) {
      const hash = [...userId].reduce((a, c) => a + c.charCodeAt(0), 0) % 100;
      return hash < flag.rolloutPct;
    }
    return true;
  } catch { return false; }
}
