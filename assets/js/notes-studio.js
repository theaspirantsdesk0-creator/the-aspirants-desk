(function(){
"use strict";
const root=document.getElementById("notesStudio");if(!root)return;
const $=s=>root.querySelector(s),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let pack=null,filter="All",query="",expanded=null;
function progressState(){const v=state().notesStudioProgress;return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}
let progress=progressState();
function saveProgress(){window.dispatchEvent(new CustomEvent("tad:notesStudioProgressChange",{detail:progress}))}
function progressSummary(){if(!pack)return;const ids=pack.chapters.map(c=>c.id),done=ids.filter(id=>progress[id]?.status==="complete").length,revise=ids.filter(id=>progress[id]?.status==="revision").length,started=ids.filter(id=>progress[id]?.status==="started").length,pct=ids.length?Math.round(done/ids.length*100):0,now=Date.now(),due=ids.filter(id=>progress[id]?.nextReviewAt&&new Date(progress[id].nextReviewAt).getTime()<=now),attempts=ids.reduce((n,id)=>n+Object.values(progress[id]?.recall||{}).reduce((m,v)=>m+Number(v.attempts||0),0),0),confident=ids.reduce((n,id)=>n+Object.values(progress[id]?.recall||{}).reduce((m,v)=>m+Number(v.confident||0),0),0);$("#nsProgressPercent").textContent=pct+"%";$("#nsProgressBar").style.width=pct+"%";$("#nsProgressCounts").textContent=done+" complete · "+started+" in progress · "+revise+" flagged for revision · "+(ids.length-done-started-revise)+" not started · Active recall: "+confident+"/"+attempts+" confident · "+due.length+" topic revisions due"}
function setProgress(id,status){const old=progress[id]||{};progress={...progress,[id]:{...old,status,updatedAt:new Date().toISOString(),completedAt:status==="complete"?(old.completedAt||new Date().toISOString()):null}};saveProgress();render();progressSummary()}
function recordRecall(id,index,confident){const old=progress[id]||{},recall={...(old.recall||{})},key=String(index),item=recall[key]||{attempts:0,confident:0,review:0};item.attempts++;if(confident)item.confident++;else item.review++;item.lastAttemptAt=new Date().toISOString();recall[key]=item;const intervals=[1,3,7,14,30],days=confident?intervals[Math.min(Number(old.recallIntervalIndex||0),4)]:1;const nextReviewAt=new Date(Date.now()+days*86400000).toISOString();progress={...progress,[id]:{...old,recall,recallIntervalIndex:confident?Math.min(Number(old.recallIntervalIndex||0)+1,4):0,nextReviewAt,status:confident?(old.status==="complete"?"complete":"started"):"revision",updatedAt:new Date().toISOString()}};saveProgress();render();progressSummary();$("#nsStatus").textContent=confident?"Recall marked confident. Topic review due in "+days+" day"+(days===1?"":"s")+".":"Marked for another look. A revision is due tomorrow."}
function state(){try{return JSON.parse(localStorage.getItem("tad_state_v5")||"{}")}catch(_){return {}}}
let notes=Array.isArray(state().notesStudio)?state().notesStudio.slice():[];
function changed(){window.TAD_NOTES_STUDIO=notes;window.dispatchEvent(new CustomEvent("tad:notesStudioChange",{detail:notes}));renderVault()}
window.addEventListener("tad:userStateSyncStatus",event=>{const detail=event?.detail;if(detail?.key!=="notesStudio")return;const status=$("#nsStatus");if(status)status.textContent=detail.synced?"Saved and synced to your account. Your notes are available on your other signed-in devices.":"Saved on this device. Sign in and connect to the internet to sync notes across devices.";});
window.addEventListener("tad:learningHubLoaded",()=>{const restored=state().notesStudio;notes=Array.isArray(restored)?restored.slice():[];progress=progressState();window.TAD_NOTES_STUDIO=notes;renderVault();render();progressSummary()});
function editNote(n){$("#nsTitle").value=n?.title||"";$("#nsSubject").value=n?.subject||"Indian Polity";$("#nsType").value=n?.type||"Revision summary";$("#nsTags").value=n?.tags||"";$("#nsBody").value=n?.body||"";$("#nsEditor").scrollIntoView({behavior:"smooth",block:"center"});$("#nsTitle").focus()}
function renderVault(){const now=Date.now(),q=$("#nsVaultSearch").value.toLowerCase().trim(),items=notes.filter(n=>!q||(n.title+" "+n.subject+" "+n.tags+" "+n.body).toLowerCase().includes(q)),due=notes.filter(n=>new Date(n.nextReviewAt||n.createdAt||n.updatedAt||now).getTime()<=now).sort((a,b)=>new Date(a.nextReviewAt||a.createdAt||a.updatedAt||0)-new Date(b.nextReviewAt||b.createdAt||b.updatedAt||0));$("#nsVaultCount").textContent=notes.length+" saved notes";$("#nsDueCount").textContent=due.length+" due";$("#nsRevisionQueue").innerHTML=due.length?due.slice(0,8).map(n=>'<article class="ns-due-item"><div><b>'+esc(n.title)+'</b><small>'+esc(n.subject)+' · '+esc(n.type)+'</small></div><button class="btn primary" data-review="'+esc(n.id)+'">Reviewed</button></article>').join(""):'<p class="muted">You are caught up. Your next revisions will appear here when due.</p>';$("#nsVaultList").innerHTML=items.length?items.slice().sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt))).map(n=>'<article class="ns-vault-item"><div><span class="ns-tag">'+esc(n.subject)+'</span><span class="ns-tag">'+esc(n.type)+'</span><h4>'+esc(n.title)+'</h4><p>'+esc(n.body.slice(0,180))+'</p><details class="ns-note-full"><summary>Read full saved note</summary><div class="ns-note-content" style="white-space:pre-wrap;overflow-wrap:anywhere;padding:.75rem;margin-top:.5rem;border-radius:9px;background:var(--surface);color:var(--ink)">'+esc(n.body)+'</div></details><small>'+esc(n.tags||"No tags")+'</small></div><div class="btn-row"><button class="btn" data-edit="'+esc(n.id)+'">Edit</button><button class="btn" data-delete="'+esc(n.id)+'">Delete</button></div></article>').join(""):'<p class="muted">No saved notes yet.</p>'}
function render(){if(!pack)return;const list=pack.chapters.filter(n=>(filter==="All"||n.subject===filter)&&(!query||(n.title+" "+n.summary+" "+JSON.stringify(n.sections)).toLowerCase().includes(query)));$("#nsSeriesMeta").textContent=list.length+" of "+pack.chapters.length+" chapters";$("#nsChapterGrid").innerHTML=list.map(n=>{const isOpen=expanded===n.id,p=progress[n.id]||{},status=p.status||"not-started",statusLabel=status==="complete"?"Completed":status==="revision"?"Needs revision":status==="started"?"In progress":"Not started";return '<article class="ns-chapter"><header class="ns-chapter-head"><div><span class="ns-tag">'+esc(n.paper)+'</span><span class="ns-tag">'+esc(n.level)+'</span><span class="ns-progress-tag ns-status-'+esc(status)+'">'+statusLabel+'</span><h3>'+esc(n.title)+'</h3><p>'+esc(n.summary)+'</p><small>'+n.minutes+' min · '+esc(n.subject)+'</small>'+(p.nextReviewAt?'<small class="ns-next-review">Next topic review: '+esc(new Date(p.nextReviewAt).toLocaleDateString())+'</small>':'')+'</div><button class="btn" data-open="'+esc(n.id)+'">'+(isOpen?"Close":"Study notes")+'</button></header>'+(isOpen?'<div class="ns-chapter-body">'+n.sections.map(s=>'<section class="ns-section"><h4>'+esc(s.heading)+'</h4>'+(s.body||[]).map(p=>'<p>'+esc(p)+'</p>').join("")+(s.bullets?'<ul>'+s.bullets.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':"")+'</section>').join("")+'<aside class="ns-tamil"><b>தமிழ் சுருக்கம்</b><p>'+esc(n.tamil)+'</p></aside><div class="ns-columns"><section><h4>Prelims quick facts</h4><ul>'+n.prelims.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section><section><h4>Mains answer angles</h4><ul>'+n.mains.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></section></div><section class="ns-recall"><h4>Active recall</h4>'+n.recall.map((x,i)=>{const r=p.recall?.[String(i)]||{};return '<details class="ns-recall-card"><summary>'+esc(x.q)+'</summary><p>'+esc(x.a)+'</p><small class="muted">'+Number(r.confident||0)+' confident · '+Number(r.review||0)+' revisit</small><div class="ns-recall-actions"><button type="button" class="btn" data-recall="review" data-topic="'+esc(n.id)+'" data-recall-index="'+i+'">Review again</button><button type="button" class="btn primary" data-recall="confident" data-topic="'+esc(n.id)+'" data-recall-index="'+i+'">I recalled it</button></div></details>'}).join("")+'</section><div class="ns-progress-actions"><button class="btn" data-progress="started" data-topic="'+esc(n.id)+'">In progress</button><button class="btn" data-progress="revision" data-topic="'+esc(n.id)+'">Needs revision</button><button class="btn primary" data-progress="complete" data-topic="'+esc(n.id)+'">Mark complete</button><button class="btn" data-save-chapter="'+esc(n.id)+'">Add chapter to notebook</button></div></div>':"")+'</article>'}).join("")||'<p class="muted">No matching chapters.</p>'}
root.addEventListener("input",e=>{if(e.target.id==="nsSearch"){query=e.target.value.trim().toLowerCase();render()}if(e.target.id==="nsVaultSearch")renderVault()});
root.addEventListener("click",e=>{
const recallBtn=e.target.closest("[data-recall][data-topic][data-recall-index]");if(recallBtn){recordRecall(recallBtn.dataset.topic,Number(recallBtn.dataset.recallIndex),recallBtn.dataset.recall==="confident");return}
const progressBtn=e.target.closest("[data-progress][data-topic]");if(progressBtn){setProgress(progressBtn.dataset.topic,progressBtn.dataset.progress);$("#nsStatus").textContent="Topic progress saved to your study account.";return}
const f=e.target.closest("[data-filter]");if(f){filter=f.dataset.filter;root.querySelectorAll("[data-filter]").forEach(b=>b.setAttribute("aria-pressed",String(b===f)));render();return}
const o=e.target.closest("[data-open]");if(o){expanded=expanded===o.dataset.open?null:o.dataset.open;render();return}
const s=e.target.closest("[data-save-chapter]");if(s){const n=pack.chapters.find(x=>x.id===s.dataset.saveChapter);editNote({title:n.title,subject:n.subject,type:"Chapter brief",tags:n.paper,body:n.summary+"\n\n"+n.sections.map(x=>x.heading+"\n"+(x.body||[]).join("\n")+(x.bullets?"\n"+x.bullets.join("\n"):"")).join("\n\n")+"\n\nPrelims: "+n.prelims.join("; ")+"\n\nMains: "+n.mains.join("; ")+"\n\nதமிழ்: "+n.tamil});return}
const ed=e.target.closest("[data-edit]");if(ed){const n=notes.find(x=>x.id===ed.dataset.edit);if(n){editNote(n);$("#nsSave").dataset.edit=n.id}return}
const review=e.target.closest("[data-review]");if(review){const n=notes.find(x=>x.id===review.dataset.review);if(n){const intervals=[1,3,7,14,30],idx=Math.min(Number(n.intervalIndex||0),intervals.length-1),days=intervals[idx];n.intervalIndex=Math.min(idx+1,intervals.length-1);n.reviewCount=Number(n.reviewCount||0)+1;n.lastReviewedAt=new Date().toISOString();n.nextReviewAt=new Date(Date.now()+days*86400000).toISOString();n.updatedAt=new Date().toISOString();changed();$("#nsStatus").textContent="Revision recorded. Next review in "+days+" day"+(days===1?"":"s")+"."}return}const del=e.target.closest("[data-delete]");if(del){notes=notes.filter(n=>n.id!==del.dataset.delete);changed();return}
if(e.target.id==="nsNew"){delete $("#nsSave").dataset.edit;editNote({subject:"Indian Polity"})}
if(e.target.id==="nsCapture"){const h=document.querySelector("#ngrid .nbody");editNote({title:h?.querySelector("h3")?.textContent||"Study note",subject:"General Studies",type:"Chapter capture",tags:"GS",body:h?.innerText||""})}
if(e.target.id==="nsExport"){const md=["# My Aspirant's Desk Notebook","",...notes.flatMap(n=>["## "+n.title,"","Subject: "+n.subject+" | "+n.type,"",n.body,""])].join("\n"),url=URL.createObjectURL(new Blob([md],{type:"text/markdown"})),a=document.createElement("a");a.href=url;a.download="aspirants-desk-notebook.md";a.click();URL.revokeObjectURL(url)}
});
$("#nsSave").addEventListener("click",()=>{const title=$("#nsTitle").value.trim(),body=$("#nsBody").value.trim();if(!title||!body){$("#nsStatus").textContent="Enter a title and note.";return}const id=$("#nsSave").dataset.edit||"note-"+Date.now(),old=notes.find(n=>n.id===id);notes=[...notes.filter(n=>n.id!==id),{id,title,subject:$("#nsSubject").value,type:$("#nsType").value,tags:$("#nsTags").value.trim(),body,createdAt:old?.createdAt||new Date().toISOString(),nextReviewAt:old?.nextReviewAt||new Date(Date.now()+86400000).toISOString(),intervalIndex:old?.intervalIndex||0,reviewCount:old?.reviewCount||0,updatedAt:new Date().toISOString()}].slice(-300);delete $("#nsSave").dataset.edit;changed();$("#nsStatus").textContent="Saved locally. Sign in to sync notes across devices.";$("#nsTitle").value="";$("#nsTags").value="";$("#nsBody").value=""});
function slug(value){return String(value||"exam").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function activeExam(){return document.getElementById("globalExamSelector")?.value||localStorage.getItem("tad_exam")||"UPSC CSE"}
function makeExamPack(exam){
 const catalogue=window.TAD?.NOTES||{},allowed=window.TAD_GET_EXAM_SUBJECTS?.()||Object.keys(catalogue);
 const chapters=[];
 allowed.forEach(subject=>{
  const rows=Array.isArray(catalogue[subject])?catalogue[subject]:[];
  rows.forEach((row,index)=>{
   if(!Array.isArray(row)||row.length<2)return;
   const title=String(row[0]||"Study topic"),body=String(row[1]||"");
   const paragraphs=body.split(/\n\s*\n/).map(part=>part.trim()).filter(Boolean);
   chapters.push({
    id:"exam-"+slug(exam)+"-"+slug(subject)+"-"+index,
    subject,title,summary:(paragraphs[0]||body).replace(/\s+/g," ").slice(0,240),
    paper:subject,level:"Foundation",minutes:10,
    sections:paragraphs.map((part,i)=>({heading:i===0?"Core explanation":"Further detail",body:part.split("\n").map(line=>line.trim()).filter(Boolean)})),
    tamil:"",prelims:[],mains:[],recall:[]
   });
  });
 });
 return {
  title:exam+" · Exam-specific learning library",
  description:"Only chapters mapped to "+exam+" are shown here. These are foundation study notes; use the current official notification and original sources to confirm complete syllabus coverage.",
  exam,chapters
 };
}
function publishPack(data,exam){
 pack={...data,exam};
 window.TAD_NOTE_PACK=pack;
 progress=progressState();filter="All";query="";expanded=null;
 $("#nsSearch").value="";
 $("#nsPackTitle").textContent=pack.title;
 $("#nsPackDesc").textContent=pack.description;
 $("#nsFilters").innerHTML='<button class="chip" data-filter="All" aria-pressed="true">All</button>'+[...new Set(pack.chapters.map(n=>n.subject))].map(subject=>'<button class="chip" data-filter="'+esc(subject)+'" aria-pressed="false">'+esc(subject)+'</button>').join("");
 render();progressSummary();
 window.dispatchEvent(new CustomEvent("tad:notesStudioPackChange",{detail:{exam,chapters:pack.chapters.length}}));
}
let loadingExam=null;
async function loadPack(requestedExam){
 const exam=String(requestedExam||activeExam()).trim()||"UPSC CSE";
 if(loadingExam===exam)return;
 loadingExam=exam;
 try{
  if(exam==="UPSC CSE"){
   const response=await fetch("data/notes/gs-foundations.json",{cache:"no-store"});
   if(!response.ok)throw Error("HTTP "+response.status);
   const data=await response.json();
   if(activeExam()!==exam)return;
   publishPack(data,exam);
  }else{
   const data=makeExamPack(exam);
   if(activeExam()!==exam)return;
   publishPack(data,exam);
   if(!data.chapters.length)$("#nsChapterGrid").innerHTML='<p class="muted">No chapter notes are currently mapped to this exam. The syllabus outline remains available in the Syllabus Tracker.</p>';
  }
 }catch(err){if(activeExam()===exam)$("#nsChapterGrid").textContent="Could not load notes: "+err.message}
 finally{if(loadingExam===exam)loadingExam=null}
}
window.addEventListener("tad:examChanged",event=>loadPack(event?.detail?.exam));
// Keep Notes Studio in sync even when the exam selector changes independently of
// the main app event bridge (for example, automated tests and embedded views).
const examSelector=document.getElementById("globalExamSelector");
if(examSelector)examSelector.addEventListener("change",()=>loadPack(examSelector.value));

renderVault();
})();