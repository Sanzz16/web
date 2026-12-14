import { NextRequest, NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { BOT_DIR, BOT_NAME, runPM2 } from "@/lib/pm2";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  if (!(await isAuthed())) return NextResponse.json({error:"Unauthorized"},{status:401});
  const { action } = await req.json().catch(()=>({}));
  try {
    if (action === "start") {
      const { stdout } = await runPM2(["jlist"]);
      const list = JSON.parse(stdout);
      if (list.some((x:any)=>x.name===BOT_NAME)) await runPM2(["restart", BOT_NAME]);
      else await runPM2(["start","index.js","--name",BOT_NAME,"--cwd",BOT_DIR]);
    } else if (action === "stop") await runPM2(["stop", BOT_NAME]);
    else if (action === "restart") await runPM2(["restart", BOT_NAME]);
    else return NextResponse.json({error:"Aksi tidak dikenal"},{status:400});
    return NextResponse.json({ok:true,message:`Perintah ${action} dikirim ke PM2.`});
  } catch(e:any) { return NextResponse.json({error:e.stderr||e.message||"PM2 error"},{status:500}); }
}
