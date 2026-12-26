// Dependency-free verification of tracked documentation and baseline policy.
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { ROOT, listTrackedFiles, exitOnGitError, runNeutralityTests } from './neutrality.test.mjs';
// Identical copy of a file in standards-hub (ADR 0015). Update the copy, both values and the workflow pin together.
const CHECKER='scripts/file_maintainability.py';
const CHECKER_SHA256='8584f56103ba5f6355952d6d3b9a15f7ad58f7f49e52287758e98b9f32c87ddf';
const CHECKER_COMMIT='22a33539c82c4e66f49b4ea30aa163ed929ef122';
// Identical copy from standards-hub at 705975f76d0bd8beff59539921d80f3ee0844189 (ADR 0016).
const PR_CHECKER='scripts/pr_body_check.py';
const PR_CHECKER_SHA256='1ac9cb6b3101308ee390e3f94fc82f657bea8492853b39c8c2fb6bbfdd84aa36';
function checkSharedChecker(f){
  const errors=[];
  for(const [path,digest] of [[CHECKER,CHECKER_SHA256],[PR_CHECKER,PR_CHECKER_SHA256]]){
    const copy=(f[path]||'').replace(/\r\n/g,'\n'); // A checkout may convert line endings.
    if(createHash('sha256').update(copy).digest('hex')!==digest)errors.push(path+': differs from the shared checker; change it in standards-hub');
  }
  const pins=[...(f['.github/workflows/file-maintainability.yml']||'').matchAll(/standards-hub\/\.github\/workflows\/file-maintainability\.yml@(\S+)/g)].map(m=>m[1]);
  if(pins.length!==1||pins[0]!==CHECKER_COMMIT)errors.push('File-size workflow must be pinned once, to the commit of the shared checker');
  return errors;
}
function verify(f){
  const errors=[]; const has=p=>Object.prototype.hasOwnProperty.call(f,p)||Object.keys(f).some(k=>k.startsWith(p.replace(/\/$/,"")+"/"));
  const clean=s=>s.replace(/<!--[\s\S]*?-->/g,"").replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*\r?$/gm,"");
  const normalize=(p)=>{let a=[];for(const t of p.split("/")){if(t===".." ){if(!a.length)return null;a.pop()}else if(t&&t!==".")a.push(t)}return a.join("/")};
  const anchors=s=>{const a=new Set(), counts={};for(const l of clean(s).split(/\r?\n/)){const h=l.match(/^#{1,6}\s+(.+?)\s*#*\s*$/);if(h){let x=h[1].toLowerCase().replace(/[`*_]/g,"").replace(/[^\p{L}\p{N}\- ]/gu,"").replace(/ /g,"-");let n=counts[x]||0;counts[x]=n+1;a.add(n?x+"-"+n:x)}for(const m of l.matchAll(/\{#([-\w]+)\}|<a\s+(?:name|id)=["']([^"']+)["']/g))a.add(m[1]||m[2])}return a};
  const docs=Object.entries(f).filter(([p])=>/\.md$/i.test(p));
  for(const [p,s] of docs){
    const doc=clean(s).replace(/`[^`\n]+`/g,"");
    const dests=[...doc.matchAll(/!?\[[^\]\n]*\]\(\s*<?([^)\s>]+)>?(?:\s+["'][^"']*["'])?\s*\)/g)].map(m=>m[1]);
    for(const m of doc.matchAll(/^\s{0,3}\[[^\]\n]+\]:\s*<?([^>\s]+)>?/gm))dests.push(m[1]);
    for(const dest of dests){if(/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(dest))continue;let [path,fragment]=dest.split("#",2);try{path=decodeURIComponent(path);if(fragment)fragment=decodeURIComponent(fragment)}catch{errors.push(`${p}: malformed link ${dest}`);continue}const target=path?normalize((path.startsWith("/")?"":p.includes("/")?p.slice(0,p.lastIndexOf("/")+1):"")+path):p;if(target===null||(target&&!has(target))){errors.push(`${p}: broken relative link ${dest}`);continue}if(fragment&&target&&f[target]&&/\.md$/i.test(target)&&!anchors(f[target]).has(fragment))errors.push(`${p}: missing anchor ${dest}`)}
  }
  const a=f["AGENTS.md"]||"";if(!a)errors.push("AGENTS.md missing");if(a.trimEnd().split("\n").length>150)errors.push("AGENTS.md exceeds 150 lines");if(a.length>24000)errors.push("AGENTS.md exceeds 24000 characters");
  for(const p of ["AGENTS.md","ARCHITECTURE.md","CLAUDE.md","GEMINI.md"]){if(!f[p])continue;for(const m of clean(f[p]).matchAll(/`([^`\n]+)`/g)){const q=m[1];if(/^[\w.-]+(?:\/[\w.-]+)*\/?$/.test(q)&&(/\/|\.md$|\.mjs$|\.ya?ml$|\.json$/i.test(q))&&!has(q))errors.push(`${p}: missing quoted path ${q}`)}}
  for(const m of a.matchAll(/(?:AGENTS\.md\s+§|(?:its own|this file)[^\n]*?§)\s*(\d+(?:\.\d+)*)/g)){if(!new RegExp("^#{1,6} "+m[1].replace(/\./g,"\\.")+"(?:[. ]|$)","m").test(a))errors.push("AGENTS.md missing own section "+m[1])}
  const idx=f["docs/adr/README.md"]||"";if(!idx)errors.push("ADR index missing");for(const p of Object.keys(f).filter(p=>/^docs\/adr\/\d{4}-.+\.md$/.test(p))){if(!idx.includes("("+p.split("/").pop()+")"))errors.push("ADR index omits "+p)}
  for(const p of ["CLAUDE.md","GEMINI.md"]){if(f[p]&&!/^\s*@(?:\.\/)?AGENTS\.md\s*$/m.test(f[p]))errors.push(`${p}: shim must import AGENTS.md`)}
  for(const prefix of [".claude/skills/",".gemini/skills/"]){const copies=Object.keys(f).filter(p=>p.startsWith(prefix));if(copies.length)for(const p of new Set([...copies.map(p=>p.slice(prefix.length)),...Object.keys(f).filter(p=>p.startsWith(".agents/skills/")).map(p=>p.slice(15))]))if(f[prefix+p]!==f[".agents/skills/"+p])errors.push("Skill copy differs: "+prefix+p)}
  const owners=f[".github/CODEOWNERS"]||"";for(const p of ["AGENTS.md",".github/","docs/adr/","scripts/"])if(!owners.split("\n").some(l=>l.trim().split(/\s+/)[0]==="/"+p&&l.includes(" @haryirfantri")))errors.push("CODEOWNERS missing R2 path "+p);
  for(const p of Object.keys(f).filter(p=>/^\.github\/workflows\/.*\.ya?ml$/.test(p))){const s=f[p];if(!/^permissions:\s*\n  contents: read\s*$/m.test(s))errors.push(p+": top-level contents read required");if(/^\s+(?:pull_request_target|workflow_run):/m.test(s))errors.push(p+": unapproved elevated event");for(const m of s.matchAll(/^\s*-\s+uses:\s*(\S+)\s*(.*)$/gm)){if(!m[1].startsWith("./")&&(!/@[0-9a-f]{40}$/.test(m[1])||!m[2].trim().startsWith("#")))errors.push(p+": unpinned action "+m[1])}}
  const workflow=f[".github/workflows/ci.yml"]||"";for(const token of ["pull_request:","push:","workflow_dispatch:","verify:","timeout-minutes:","persist-credentials: false","node --check scripts/verify.mjs && node scripts/verify.mjs"])if(!workflow.includes(token))errors.push("Verify workflow missing "+token);
  if(/paths(?:-ignore)?:/.test(workflow))errors.push("Verify workflow must not filter paths");
  if(!f[".github/dependabot.yml"]?.includes('package-ecosystem: "github-actions"'))errors.push("Action dependency updates missing");
  for(const p of Object.keys(f))if(/(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?|package\.json|requirements\.txt|poetry\.lock|uv\.lock)$/.test(p))errors.push("Dependency-free baseline changed; update profile and Verify policy: "+p);
  errors.push(...checkSharedChecker(f));
  return errors;
}
function selfTests(f){
  const tests=[
    ["length",{"AGENTS.md":f["AGENTS.md"]+"\n"+"extra\n".repeat(160)},"exceeds 150"],
    ["size",{"AGENTS.md":f["AGENTS.md"]+"x".repeat(24000)},"exceeds 24000"],
    ["relative link",{"README.md":f["README.md"]+"\n[bad](missing.md)\n"},"broken relative link"],
    ["ADR index",{"docs/adr/README.md":"# Index\n"},"ADR index omits"],
    ["CODEOWNERS", {".github/CODEOWNERS":""},"CODEOWNERS missing"],
    ["action pin",{".github/workflows/ci.yml":f[".github/workflows/ci.yml"].replace(/checkout@[0-9a-f]{40}/,"checkout@v7")},"unpinned action"],
    ["dependency",{ "package.json":"{}"},"Dependency-free baseline changed"],
    ["shim",{"CLAUDE.md":"# Standalone rules\n"},"shim must import"],
    ["quoted path",{"AGENTS.md":f["AGENTS.md"]+"\n`missing/file.md`\n"},"missing quoted path"],
    ["skill copy",{".agents/skills/demo/SKILL.md":"one",".claude/skills/demo/SKILL.md":"two"},"Skill copy differs"],
    ["own section",{"AGENTS.md":f["AGENTS.md"]+"\nAGENTS.md §999\n"},"missing own section"],
    ["anchor",{"README.md":f["README.md"]+"\n[bad](SAF-CORE.md#no-such-heading)\n"},"missing anchor"],
    ["shared checker",{[CHECKER]:f[CHECKER]+"# changed\n"},CHECKER+": differs from the shared checker"],
    ["shared description checker",{[PR_CHECKER]:f[PR_CHECKER]+"# changed\n"},PR_CHECKER+": differs from the shared checker"],
    ["shared workflow pin",{".github/workflows/file-maintainability.yml":f[".github/workflows/file-maintainability.yml"].replace(CHECKER_COMMIT,"0".repeat(40))},"commit of the shared checker"]
  ];
  return tests.filter(([_,patch,needle])=>!verify({...f,...patch}).some(e=>e.includes(needle))).map(([name])=>name);
}
let paths;
try {
  paths = listTrackedFiles();
} catch (error) {
  exitOnGitError(error);
}
const files=Object.fromEntries(paths.map(p=>[p,readFileSync(join(ROOT,p),'utf8')]));
const errors=verify(files);
const failures=selfTests(files);
if(errors.length||failures.length){
  console.error([...errors,...failures.map(x=>'Negative fixture failed: '+x)].join('\n'));
  process.exitCode=1;
}else{
  console.log('Documentation and static policy checks passed; all 15 negative fixtures detected their intended defect.');
  if(process.env.SAF_VERIFY_INNER!=='1'){
    const neutralityFailures=runNeutralityTests(paths);
    if(neutralityFailures.length){
      console.error(neutralityFailures.map(x=>'Neutrality check failed: '+x).join('\n'));
      process.exitCode=1;
    }else{
      console.log('Neutrality paired checks passed (4/4 pairs: relocated-spaces, git-runtime, example-removal, crlf-lf).');
    }
  }
}
