"use client";
import { useEffect, useState } from "react";
type Status = {name:string;status:string;pid:number|null;memory:number;cpu:number;restarts:number;error?:string};
const fmt = (n:number) => n >= 1024*1024 ? `${(n/1024/1024).toFixed(1)} MB` : `${Math.round(n/1024)} KB`;
export default function Home() {
  const [authed,setAuthed]=useState<boolean|null>(null), [password,setPassword]=useState("");
  const [status,setStatus]=useState<Status|null>(null), [logs,setLogs]=useState("");
  const [busy,setBusy]=useState(false), [tab,setTab]=useState("console"), [message,setMessage]=useState("");
  const [settings,setSettings]=useState<Record<string,any>>({});
  async function check(){ const r=await fetch("/api/status"); setAuthed(r.status!==401); if(r.ok){const d=await r.json();setStatus(d);}}
  async function refresh(){ const r=await fetch("/api/status"); if(r.ok)setStatus(await r.json()); const l=await fetch("/api/logs"); if(l.ok){const d=await l.json();setLogs(d.logs||"");}}
  useEffect(()=>{check();},[]);
  useEffect(()=>{if(authed){refresh();const t=setInterval(refresh,5000);return()=>clearInterval(t);}},[authed]);
  async function login(e:React.FormEvent){e.preventDefault();const r=await fetch("/api/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({password})});if(r.ok){setAuthed(true);setMessage("");}else setMessage("Password salah.");}
  async function action(action:string){setBusy(true);setMessage("");try{const r=await fetch("/api/action",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Aksi gagal");setMessage(d.message||"Berhasil");await refresh();}catch(e:any){setMessage(e.message)}finally{setBusy(false)}}
  async function loadSettings(){const r=await fetch("/api/settings");if(r.ok){setSettings(await r.json());setTab("settings");}}
  async function saveSettings(){setBusy(true);try{const r=await fetch("/api/settings",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(settings)});const d=await r.json();if(!r.ok)throw new Error(d.error);setMessage("Pengaturan tersimpan. Restart bot agar diterapkan.");}catch(e:any){setMessage(e.message)}finally{setBusy(false)}}
  if(authed===null)return <main className="center"><div className="card">Memeriksa sesi panel...</div></main>;
  if(!authed)return <main className="center"><form className="login card" onSubmit={login}><div className="brand">✦ SANZ PANEL</div><p className="muted">Masuk ke panel pengelolaan bot</p><label>Password panel</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Masukkan password" required/><button className="primary">Masuk</button>{message&&<p className="error">{message}</p>}</form></main>;
  const online=status?.status==="online";
  return <main className="shell">
    <aside className="sidebar"><div className="brand">✦ SANZ PANEL</div><div className="muted small">BOT MANAGEMENT</div><button className={tab==="console"?"nav active":"nav"} onClick={()=>setTab("console")}>▣ Overview</button><button className={tab==="settings"?"nav active":"nav"} onClick={loadSettings}>⚙ Settings</button><div className="sidefoot">Private server panel<br/>Node.js · PM2</div></aside>
    <section className="content"><header><div><div className="muted small">SERVER / WHATSAPP BOT</div><h1>Bot Console</h1></div><button className="ghost" onClick={refresh}>↻ Refresh</button></header>
      {message&&<div className="notice">{message}</div>}
      {tab==="console"?<>
        <div className="stats">
          <div className="stat"><span className="muted">Process status</span><strong className={online?"green":"red"}>{status?.status?.toUpperCase()||"UNKNOWN"}</strong><small>{status?.name||"vanxone"}</small></div>
          <div className="stat"><span className="muted">Memory</span><strong>{fmt(status?.memory||0)}</strong><small>PM2 monitor</small></div>
          <div className="stat"><span className="muted">CPU</span><strong>{status?.cpu||0}%</strong><small>Current usage</small></div>
          <div className="stat"><span className="muted">Restarts</span><strong>{status?.restarts??0}</strong><small>Process count</small></div>
        </div>
        <div className="card controls"><div><h2>Power controls</h2><p className="muted">Kelola proses bot melalui PM2.</p></div><div className="actions"><button disabled={busy} className="start" onClick={()=>action("start")}>▶ Start</button><button disabled={busy} className="stop" onClick={()=>action("stop")}>■ Stop</button><button disabled={busy} className="restart" onClick={()=>action("restart")}>↻ Restart</button></div></div>
        <div className="card"><div className="cardhead"><div><h2>Live console</h2><p className="muted">Log terbaru, diperbarui otomatis setiap 5 detik.</p></div><button className="ghost" onClick={refresh}>Refresh logs</button></div><pre className="console">{logs||"Belum ada log. Jalankan bot dari panel."}</pre></div>
      </>:<div className="card"><h2>Bot settings</h2><p className="muted">Nilai ini dibaca dari settings.js. Simpan lalu restart bot.</p>
        {Object.entries(settings).map(([k,v])=><label className="setting" key={k}><span>{k}</span>{typeof v==="boolean"?<input type="checkbox" checked={v} onChange={e=>setSettings({...settings,[k]:e.target.checked})}/>:<input value={String(v??"")} onChange={e=>setSettings({...settings,[k]:e.target.value})}/>}</label>)}
        <button className="primary" disabled={busy} onClick={saveSettings}>Save settings</button><p className="muted tiny">Panel hanya mengizinkan pengaturan yang sudah di-whitelist. Backup settings.js dibuat otomatis setiap penyimpanan.</p>
      </div>}
    </section>
  </main>;
}
