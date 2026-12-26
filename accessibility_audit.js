// Static markup accessibility inventory and duplicate ID reporting.
(function () {
"use strict";
function inspect({html}) {
  const tags=String(html).match(/<[a-z][^>]*>/gi)||[];
  const ids=new Map();const warnings=[];
  for(const tag of tags) {
    const name=tag.match(/^<([\w-]+)/)[1].toLowerCase();
    const id=tag.match(/\bid\s*=\s*["']([^"']+)["']/i);
    if(id) ids.set(id[1],(ids.get(id[1])||0)+1);
    if(name==="img"&&!/\balt\s*=/i.test(tag)) warnings.push({rule:"image-alt",element:name});
  }
  for(const [id,count] of ids) if(count>1) warnings.push({rule:"duplicate-id",id,count});
  return {tagCount:tags.length,warnings};
}
if (typeof module !== "undefined") module.exports = { inspect };
else globalThis.projectInsight = inspect;
})();
