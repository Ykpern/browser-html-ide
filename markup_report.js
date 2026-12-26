function baseAnalyze({html,css}){
  const tags={},ids={},warnings=[];
  for(const match of html.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)){
    const name=match[1].toLowerCase(),attrs=match[2];tags[name]=(tags[name]||0)+1;
    const id=attrs.match(/\bid\s*=\s*["']([^"']+)["']/i);
    if(id)ids[id[1]]=(ids[id[1]]||0)+1;
    if(name==="img"&&!/\balt\s*=/i.test(attrs))warnings.push("Image without alt attribute");
  }
  const duplicates=Object.keys(ids).filter(k=>ids[k]>1);
  if(duplicates.length)warnings.push("Duplicate element IDs");
  return {tags,elementCount:Object.values(tags).reduce((a,b)=>a+b,0),duplicateIds:duplicates,ruleBlocks:(css.match(/\{/g)||[]).length,warnings};
}
function analyze(data) {
  const inspect = typeof module !== "undefined" ? require("./accessibility_audit.js").inspect : globalThis.projectInsight;
  return {...baseAnalyze(data), engineeringAnalysis: inspect(data)};
}
function readData(){return {html:document.getElementById("html").value,css:document.getElementById("css").value};}

if(typeof module!=="undefined") module.exports={analyze};
if(typeof document!=="undefined"){
  const output=document.getElementById("advanced-report");
  const status=document.getElementById("advanced-status");
  const generate=document.getElementById("advanced-run");
  const download=document.getElementById("advanced-export");
  const history = typeof globalThis.ReportHistory === "function" ? new globalThis.ReportHistory() : null;
  let report=null;
  generate.addEventListener("click",()=>{
    try{
      report=analyze(readData());
      output.textContent=JSON.stringify(report,null,2);
      if (history) {
        history.record(report);
        document.getElementById("report-changes").textContent=history.entries.length<2?"Generate another report to compare.":JSON.stringify(history.latestChanges(),null,2);
      }
      status.textContent="Report generated locally.";
      download.disabled=false;
    }catch(error){
      status.textContent=error.message;
      output.textContent="";
      report=null;
      download.disabled=true;
    }
  });
  download.addEventListener("click",()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="analysis-report.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}
