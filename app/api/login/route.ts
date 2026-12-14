import { NextRequest, NextResponse } from "next/server";
import { makeToken, cookieName } from "@/lib/auth";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  const { password } = await req.json().catch(()=>({}));
  if (!process.env.PANEL_PASSWORD || !process.env.PANEL_SECRET) return NextResponse.json({error:"Panel belum dikonfigurasi"}, {status:503});
  if (typeof password !== "string" || password !== process.env.PANEL_PASSWORD) return NextResponse.json({error:"Password salah"}, {status:401});
  const res = NextResponse.json({ok:true});
  res.cookies.set(cookieName, makeToken(), {httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:7*24*60*60});
  return res;
}
