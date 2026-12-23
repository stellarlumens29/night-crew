import fs from 'node:fs';import path from 'node:path';import {execSync} from 'node:child_process';
const root=process.cwd();const runs=path.join(root,'runs');fs.mkdirSync(runs,{recursive:true});
const stateFile=path.join(runs,'state.json');const logFile=path.join(runs,'night-shift.log');
let state=fs.existsSync(stateFile)?JSON.parse(fs.readFileSync(stateFile,'utf8')):{startedAt:new Date().toISOString(),cycle:0,findings:[]};
const resumed=state.cycle>0;
function log(agent,msg){const line=`${new Date().toISOString()} [${agent}] ${msg}`;fs.appendFileSync(logFile,line+'\n');console.log(line);}
function save(){fs.writeFileSync(stateFile,JSON.stringify(state,null,2));}
function scan(){
 const files=[];const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){if(['node_modules','.git','runs'].includes(e.name))continue;const p=path.join(d,e.name);e.isDirectory()?walk(p):files.push(p);}};walk(root);
 const issues=[];
 for(const f of files.filter(f=>/\.(md|json|ts|mjs)$/.test(f))){
   const t=fs.readFileSync(f,'utf8');const rel=path.relative(root,f);
   if(/TOD\x4f|FIX\x4dE/.test(t))issues.push(`${rel}: TODO/FIXME marker`);
   if(t.includes('hello from night\x2dcrew'))issues.push(`${rel}: scaffold placeholder text`);
   for(const m of t.matchAll(/\]\(([^)]+)\)/g)){const link=m[1];if(!/^(https?:|#|mailto:)/.test(link)&&!fs.existsSync(path.resolve(path.dirname(f),link.split('#')[0])))issues.push(`${rel}: broken local link ${link}`);}
 }
 return {files:files.length,issues:[...new Set(issues)]};
}
async function omegaRun(input){
 try{return execSync(`./node_modules/.bin/omega run --spec omega.agent.json --input ${JSON.stringify(input)}`,{cwd:root,timeout:60000,encoding:'utf8'}).trim().split('\n').slice(-2).join(' | ');}
 catch(e){return 'omega run failed: '+(e.stdout||e.message).toString().slice(0,200);}
}
log('crew',resumed?`RESUMED from saved state cycle=${state.cycle} startedAt=${state.startedAt} (pull-the-plug recovery, no repeated finished work)`:`START night shift startedAt=${state.startedAt}`);
save();
const intervalMs=Number(process.env.CYCLE_MS||300000);
while(true){
 state.cycle++;const c=state.cycle;
 log('scout',`cycle ${c} scanning repo for docs drift`);
 const r=scan();
 log('scout',`cycle ${c} scanned ${r.files} files, ${r.issues.length} issue(s): ${r.issues.join('; ')||'none'}`);
 const handoff=await omegaRun(`scout handoff cycle ${c}: ${r.issues.length} docs drift issues`);
 log('omega',`cycle ${c} agent handoff via OmegaRuntime echo spec: ${handoff}`);
 state.findings.push({cycle:c,at:new Date().toISOString(),files:r.files,issues:r.issues});
 state.lastCycleAt=new Date().toISOString();save();
 const report=`# Morning Report\n\nStarted: ${state.startedAt}\nLast cycle: ${c} at ${state.lastCycleAt}\nFiles scanned: ${r.files}\nIssues: ${r.issues.length}\n${r.issues.map(i=>'- '+i).join('\n')||'- none'}\n`;
 fs.writeFileSync(path.join(runs,'morning-report.md'),report);
 log('reporter',`cycle ${c} morning report updated, state saved, sleeping ${intervalMs/1000}s`);
 if(process.env.ONCE)break;
 await new Promise(res=>setTimeout(res,intervalMs));
}
