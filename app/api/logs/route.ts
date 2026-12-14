import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { BOT_NAME, runPM2 } from "@/lib/pm2";
export const runtime = "nodejs";
export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({error:"Unauthorized"},{status:401});
  try { const {stdout,stderr}=await runPM2(["logs",BOT_NAME,"--lines","100","--nostream"]); return NextResponse.json({logs:(stdout+"\n"+stderr).slice(-18000)}); }
  catch(e:any) { return NextResponse.json({logs:e.stderr||e.message||"Log belum tersedia"}); }
}
