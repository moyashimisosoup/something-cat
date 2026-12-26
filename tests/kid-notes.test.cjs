const {test}=require("node:test"),assert=require("node:assert/strict");
const kid=require("../kid-notes.js"),W=require("../wonders.js"),T=require("../trivia.js"),K=require("../knowledge-data.js"),cat=require("../cat.js");
const aside=new Map(K.items.map(x=>[x.id,x.catLine]));
const said=[...[...W.WONDERS,...W.CULTURE,...W.CREATURES].map(x=>[x.id,[x.text,x.catLine]]),...[...T.FACTS,...T.THINKERS].map(x=>[x.id,[x.text,aside.get(x.id)]])];
const bare=s=>s.replace(/[、。「」　 ？！]/g,"");
function shared(a,b){let best="";for(let i=0;i<a.length;i++)for(let j=i+best.length+1;j<=a.length&&b.includes(a.slice(i,j));j++)best=a.slice(i,j);return best;}
test("every story has one note for children, and no note is left over",()=>{
 assert.deepEqual([...kid.NOTES.keys()].sort(),said.map(x=>x[0]).sort());
 for(const [id,note] of kid.NOTES){assert.match(note,/[。]$/,id);assert.ok([...note].length<=100,id);for(const s of note.split("。").slice(0,-1))assert.ok([...s].length<=48,id+s);}
});
test("the note does not repeat what the cat says",()=>{
 for(const [id,lines] of said)for(const line of lines){const x=shared(bare(line),bare(kid.note(id)));assert.ok(x.length<7,id+": "+x);}
});
test("the panel is not the cat talking",()=>{
 for(const [id,note] of kid.NOTES)assert.doesNotMatch(note,/(だよ|だね|なの|かな|るよ|にゃ)。/,id);
});
test("each riddle has a hint, and each poem told in full has a word explained",()=>{
 assert.deepEqual([...kid.HINTS.keys()].sort(),W.RIDDLES.map(x=>x.id).sort());
 assert.deepEqual([...kid.WAKA.keys()].map(Number).sort((a,b)=>a-b),cat.WAKA_CHAINS.filter(c=>c.lines[2]).map(c=>c.wakaNumber).sort((a,b)=>a-b));
 for(const c of cat.WAKA_CHAINS.filter(c=>c.lines[2])){const x=shared(bare(c.lines[2]),bare(kid.waka(c.wakaNumber)));assert.ok(x.length<9,c.wakaNumber+": "+x);}
});
