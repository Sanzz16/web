import { NextRequest, NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { readSettings, writeSettings } from "@/lib/settings";
export const runtime = "nodejs";
export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({error:"Unauthorized"},{status:401});
  try { return NextResponse.json(await readSettings()); } catch(e:any) { return NextResponse.json({error:e.message},{status:500}); }
}
export async function POST(req: NextRequest) {
  if (!(await isAuthed())) return NextResponse.json({error:"Unauthorized"},{status:401});
  try { const body=await req.json(); return NextResponse.json(await writeSettings(body)); }
  catch(e:any) { return NextResponse.json({error:e.message||"Gagal menyimpan"},{status:400}); }
}
