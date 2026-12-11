import { requireSession, ok, fail } from "@/lib/api";
import { withUserTenant } from "@/lib/tenant";
export async function GET() {
  const session=await requireSession(); if(!session) return fail("Sign in to see lessons",401,"UNAUTHORIZED");
  const id=(session.user as any).id as string;
  try {
    const rows=await withUserTenant(id,(tx)=>tx.lesson.findMany({where:{module:{course:{status:"PUBLISHED"}},OR:[{isFree:true},{module:{course:{enrollments:{some:{userId:id}}}}}]},select:{id:true,title:true,module:{select:{course:{select:{title:true,slug:true}}}}},take:100,orderBy:{title:"asc"}}));
    return ok(rows.map(l=>({id:l.id,title:l.title,course:l.module.course.title,slug:l.module.course.slug})));
  } catch {return fail("Could not load lessons. Try again later.",503,"UNAVAILABLE");}
}
