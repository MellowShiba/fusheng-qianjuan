// 《浮生千卷》引擎：不碰畫面。狀態 s 是純 JSON，可以隨時存檔。
(function(G){
const ST=['phy','wit','nrv','soc','wil','crf'];
G.ST=ST;G.STN={phy:'體魄',wit:'才思',nrv:'膽識',soc:'人緣',wil:'心性',crf:'手藝'};
G.VN={wealth:'家業',rep:'名望',hp:'健康',karma:'陰德',merit:'功勞'};
G.ROLEN={child:'童年',farmer:'農家',artisan:'工匠',merchant:'商販',scholar:'讀書人',official:'官',clerk:'吏',soldier:'軍人',monk:'僧尼',taoist:'道士',doctor:'醫者',actor:'伎藝人',servant:'僕役',vagrant:'流民',outlaw:'亡命',palace:'宮人',lady:'當家娘子',herder:'牧人',sailor:'船民',hermit:'隱者',elder:'告老',lord:'主公'};
G.CLSN={farm:'農家',craft:'匠戶',trade:'商家',gentry:'書香官宦',noble:'貴戚',low:'賤籍',mil:'軍戶武人',nomad:'草原部落'};
const NOW=['war','famine','flood','plague','reform','court','peace','rise','other'],CAST=['fa','mo','sib','sp','kid','fr','te','ri','pa'];
G.ERA={qin:{n:'戰國末·秦·楚漢',y:[-280,-181],b:[[-275,-215]]},han:{n:'西漢',y:[-185,-40],b:[[-180,-95]]},xin:{n:'新莽與東漢初',y:[-20,149],b:[[-14,14]],x:1},eh:{n:'東漢',y:[50,170],b:[[58,94]],x:1},sg:{n:'漢末三國',y:[150,290],b:[[155,228]]},nb:{n:'兩晉南北朝',y:[280,590],b:[[280,312],[468,528]]},sui:{n:'隋',y:[565,650],b:[[568,592]],x:1},tang:{n:'大唐',y:[600,905],b:[[610,640],[690,748],[835,872]]},wd:{n:'唐末五代',y:[870,1029],b:[[882,918]],x:1},song:{n:'兩宋',y:[1030,1290],b:[[1028,1112],[1198,1256]]},yuan:{n:'元',y:[1291,1367],b:[[1294,1332]],x:1},ming:{n:'大明',y:[1366,1664],b:[[1366,1402],[1500,1550],[1588,1626]]},qing:{n:'大清',y:[1655,1911],b:[[1655,1755],[1795,1862]]}};
// ---------- 亂數（種子可重現） ----------
function rnd(s){s.rs=(s.rs+0x6D2B79F5)|0;let t=Math.imul(s.rs^(s.rs>>>15),1|s.rs);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;}
G.rnd=rnd;const ri=(s,a,b)=>a+Math.floor(rnd(s)*(b-a+1));
function hash(t){let h=2166136261;for(const c of String(t)){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return h|0;}
G.hash=hash;
function wpick(s,L,f){let t=0;const W=L.map(x=>{const w=Math.max(0,f(x));t+=w;return w;});if(t<=0)return null;let r=rnd(s)*t;for(let i=0;i<L.length;i++){r-=W[i];if(r<=0&&W[i]>0)return L[i];}return L[L.length-1];}
const span=(a,b)=>{let d=b-a;if(a<0&&b>0)d--;return d;}; // 沒有公元零年
G.span=span;const addY=(y,n)=>{let z=y+n;if(y<0&&z>=0)z++;return z;};G.addY=addY;
// ---------- 內容 ----------
const DB={packs:{},arc:{},ev:{},end:{},fact:{},item:{},arcs:[],evs:[],ends:[],hist:[],places:[],ladder:{},legend:{},slot:{},seed:{},src:{},ren:{},renEv:{}};G.DB=DB;
const walk=(o,f)=>{if(o&&o.e)f(o.e);};
function scan(x,nodes){const chg=new Set();let mv=0;nodes.forEach(n=>n.c.forEach(c=>[c.y,c.n].forEach(o=>walk(o,e=>{if(e.role)chg.add(e.role);if(e.move)mv=1;}))));if(chg.size)x.chg=[...chg];if(mv)x.mv=1;if(nodes.some(n=>n.c.some(c=>[c.y,c.n].some(o=>o&&o.e&&o.e.die))))x.dz=1;const m=x.id.match(/_k(\d+)_(\d+)_/);if(m)x.ka=[+m[1],+m[2]];x.sp=x.years?Math.max(...x.years.map(y=>y[1]-y[0])):999;x.rw=x.roles&&x.roles.length<=4?1:0;}
G.mkIdx=()=>DB.arcs.filter(a=>(a.era0||(a.rare||/^txe_/.test(a.id))&&a.years)&&!/^lg_/.test(a.id)&&!a.roles.includes('child')).map(a=>({id:a.id,e:a.era0||G.eraNear(a.years[0][0]),y:a.years,r:a.region&&a.region[0][0]!=='!'?a.region:undefined,a:a.age,ro:a.roles.length>12?['farmer','artisan','merchant','soldier','scholar']:a.roles,g:a.g,c:a.cls,q:a.rare?1:undefined,m:a.mode,b:a.ba?1:undefined}));
G.addPack=function(p){if(DB.packs[p.name])return;DB.packs[p.name]=1;
 p.arcs.forEach(a=>{a.era0=p.era;scan(a,Object.values(a.N));if(Object.values(a.N).some(n=>n.c.some(c=>[c.y,c.n].some(o=>o&&o.e&&o.e.ba))))a.ba=1;DB.arc[a.id]=a;if(!/^lg_/.test(a.id))DB.arcs.push(a);});
 p.evs.forEach(e=>{e.era0=p.era;scan(e,[e]);DB.ev[e.id]=e;if(e.ren)(DB.renEv[e.ren[0]]=DB.renEv[e.ren[0]]||[]).push(e);else if(e.slot)(DB.slot[e.slot]=DB.slot[e.slot]||[]).push(e);else if(e.seed)(DB.seed[e.seed]=DB.seed[e.seed]||[]).push(e);else DB.evs.push(e);});
 for(const k in p.ends){const e=p.ends[k];e.id=k;e.era0=p.era;DB.end[k]=e;if(e.auto)DB.ends.push(e);}
 for(const k in p.facts){DB.fact[k]=Object.assign({id:k,p:p.name},p.facts[k]);}Object.assign(DB.item,p.items);
 p.hist.forEach(h=>{h.e0=p.era;h.id=p.name+':'+h.y[0]+h.n;DB.hist.push(h);});DB.hist.sort((a,b)=>a.y[0]-b.y[0]);
 p.places.forEach(x=>{x.e0=p.era;DB.places.push(x);});
 for(const k in p.ladders)DB.ladder[(p.era||'*')+':'+k]=p.ladders[k];
 Object.assign(DB.legend,p.legends);Object.assign(DB.src,p.srcs);Object.assign(DB.ren,p.ren);if(/^(lg|ren)/.test(p.name))for(const k in p.ends)p.ends[k].who=1;for(const k in p.ren||{})if(DB.renEv[k])DB.renEv[k].sort((a,b)=>a.ren[1]-b.ren[1]);};
// 人物名冊：t 1 完整一生、2 短篇一生、3 史書留名的小人物（融進一般人生）
G.WHO=[];const WI={};G.setWho=function(L){G.WHO=L;L.forEach(w=>WI[w.i]=w);WN=new Set('潘金蓮 潘巧雲 閻婆惜 孫二娘 武松 林沖 魯達 西門慶 李瓶兒 吳月娘 林黛玉 賈寶玉 薛寶釵 王熙鳳 史湘雲 秦可卿 賈元春 孫悟空 白素貞 許仙 杜麗娘 柳夢梅 崔鶯鶯 張君瑞 杜十娘 花木蘭 祝英台 梁山伯 楊過 郭靖 黃蓉 張無忌 韋小寶 令狐沖'.split(' ').concat(L.flatMap(w=>[w.n,...(w.a||[])]).filter(n=>n.length>1)));if(!G.mk0){G.mk0=G.mkName;G.mkName=function(...a){let n;for(let i=0;i<8&&(!n||WN.has(n));i++)n=G.mk0(...a);return n;};}};let WN=new Set();G.who=id=>WI[id];
G.DYN=[['先秦','先秦'],['秦','秦'],['漢','西漢','新','東漢'],['三國','三國'],['晉與十六國','西晉','東晉','十六國'],['南北朝','南朝','北朝'],['隋唐','隋','唐'],['五代十國','五代十國'],['宋','北宋','南宋'],['遼夏金','遼','西夏','金'],['元','元'],['明','明'],['清','清']];
G.MODES={real:['史實模式','照史書走。歷史人物的大事、年份和下場不能改，你決定他怎麼走過去；平民遇到的也都是那個年代真會有的事。過完一生附史實對照。'],fun:['娛樂模式','歷史可以改寫。荊軻的匕首也許不會落空，前世留下的東西會回來找你，奇遇和傳說都可能碰上。改掉的地方會標明與史實不同。']};
const mode=s=>s.mode||'fun';G.mode=mode;
G.packsFor=function(by,who,era,md){const w=WI[who],o=w&&w.t<3?[]:['cm1','cm2','cm3','cm4'];const a=by,b=w&&w.d!=null?w.d:addY(by,82);for(const k in G.ERA){const y=G.ERA[k].y;if(y[0]<=b&&y[1]>=a&&(!G.ERA[k].x||k===era)){o.push(k);if(md==='fun'&&!w&&G.TXA.includes(k))o.push('txa_'+k);}}if(w)o.push(w.p);else if(md==='fun')o.push(...G.TXP);return o;};
// 爭天下的內容檔：TXP 每個娛樂模式的平民都帶，TXA 跟著時代帶
G.TXP=[];G.TXA=[];
G.eraOf=function(y){for(const k in G.ERA){const e=G.ERA[k].y;if(!G.ERA[k].x&&y>=e[0]&&y<=e[1])return k;}return null;};
// 生活的那個時代（夾在兩段中間的年份算前一個）
G.eraNear=function(y){let b='qin';for(const k in G.ERA)if(!G.ERA[k].x&&y>=G.ERA[k].y[0])b=k;return b;};
// 補出來的時代（新莽、五代、元）只有生在裡面的人算
G.eraS=s=>{const e=G.ERA[s.era];return e&&e.x&&s.year>=e.y[0]&&s.year<=e.y[1]?s.era:G.eraNear(s.year);};
// ---------- 條件 ----------
function person(s,id){return id==null?null:s.cast[id];}
const alive=(s,p)=>p&&p.al;
// 歷史人物用虛歲
G.sui=s=>{if(!s.leg)return s.age;const w=DB.legend[s.leg]||{};const y=s.over?s.dy:s.year;return y===w.d&&w.sui||span(s.by,y)+1;};
function castOf(s,r){return s.cast.filter(p=>p.k===r&&p.al);}
G.castOf=castOf;G.person=person;
function pers(s,r,ctx){ // 目前場景裡 r 指的是誰
 const b=ctx&&ctx.bind&&ctx.bind[r];if(b!=null){const p=person(s,b);return p&&p.al&&p.k===r?p:null;}
 return null;}
function num(s,k){if(G.BA&&G.BA.NUM.includes(k))return G.BA.num(s,k);if(k==='kids')return castOf(s,'kid').length;if(k==='age')return s.age;if(k==='year')return s.year;if(ST.includes(k))return s.st[k];return s[k]||0;}
const altered=(s,h)=>s.alt&&!/famine|flood|plague/.test(h.k); // 歷史改寫以後，史書上的大事不再照樣發生
// 補充時代的地名和大事只給生在那個時代的人；那個時代自己寫了的年份，就不再用大時代的，免得同一件事報兩次
const isX=e=>!!(e&&G.ERA[e]&&G.ERA[e].x),vis=(s,x)=>!isX(x.e0)||x.e0===s.era;
const plOf=s=>{const L=DB.places.filter(p=>p.r===s.reg&&s.year>=p.y[0]&&s.year<=p.y[1]&&vis(s,p));if(!isX(s.era))return L;const O=L.filter(p=>p.e0===s.era);return O.length?O:L;};
const hOf=s=>{const L=DB.hist.filter(h=>vis(s,h));if(!isX(s.era))return L;const Y=new Set(L.filter(h=>h.e0===s.era).map(h=>h.y[0]));return L.filter(h=>h.e0===s.era||!Y.has(h.y[0]));};
const RENM={建康縣:'江寧縣',盧奴縣:'鮮虞縣'}; // 隋初改名的縣
const plEnd=(s,n)=>{const p=DB.places.find(p=>p.n===n&&s.year>=p.y[0]&&s.year<=p.y[1]);return p&&p.y[1]<1900?p.y[1]:null;}; // 這個地名用到哪一年
function nowList(s){return hOf(s).filter(h=>!altered(s,h)&&s.year>=h.y[0]&&s.year<=h.y[1]&&(h.r.includes(s.reg)||(h.r[0]==='all'&&(h.k==='famine'||h.k==='plague'))));}
G.nowList=nowList;
function tok(s,t,L,ctx){const k=t[1];let r;
 if(t.length===4){const v=t[3],op=t[2];
  if(k==='role')r=s.role===v||(v==='common'&&'farmer artisan merchant doctor actor servant vagrant sailor herder'.includes(s.role))||(v==='any'&&s.role!=='child')||(s.role==='elder'&&s.main===v&&ctx&&ctx.end);
  else if(k==='cls')r=s.cls===v;else if(k==='region')r=s.reg===v;else if(k==='era')r=G.eraS(s)===v;
  else if(k==='now')r=nowList(s).some(h=>h.k===v);
  else{const n=num(s,k);r=op==='>='?n>=v:op==='<='?n<=v:op==='<'?n<v:op==='>'?n>v:n===v;}}
 else if(k==='m'||k==='f')r=s.g===k;else if(k==='lit')r=!!s.lit;else if(k==='capital')r=G.isCap(s.year,s.reg);
 else if(k==='fun'||k==='real')r=mode(s)===k;else if(k==='kids')r=castOf(s,'kid').length>0;
 else if(CAST.includes(k))r=!!(pers(s,k,ctx)||castOf(s,k).filter(p=>k!=='sib'||s.role!=='child'||span(p.by,s.year)>=4).length);
 else if(NOW.includes(k))r=nowList(s).some(h=>h.k===k);
 else r=!!((L&&L[k])||s.f[k]);
 return t[0]?!r:r;}
function cond(s,c,L,ctx){return !c||c.every(o=>o.some(t=>tok(s,t,L,ctx)));}
G.cond=cond;
function parseC(q){return q.trim().split(/\s+/).map(o=>o.split('/').map(t=>{let n=0;if(t[0]==='!'){n=1;t=t.slice(1);}const m=t.match(/^([a-z]+)(>=|<=|<|>|=)(-?\d+)$/);if(m)return[n,m[1],m[2],+m[3]];const m2=t.match(/^([a-z]+)=([a-z_]+)$/);if(m2)return[n,m2[1],'=',m2[2]];return[n,t];}));}
const PC={};
// ---------- 文字 ----------
const he=g=>g==='f'?'她':'他';
const SIBN=(s,p)=>span(p.by,s.by)>0?(p.g==='f'?'姊姊':'兄長'):(p.g==='f'?'妹妹':'弟弟');
G.relWord=function(s,p){switch(p.k){case'fa':return'父親';case'mo':return'母親';case'sib':return SIBN(s,p);case'sp':return p.g==='f'?'妻子':'丈夫';case'ex':return p.g==='f'?'前妻':'前夫';case'kid':return p.g==='f'?'女兒':'兒子';case'fr':return'朋友';case'te':return'老師';case'ri':return'對頭';case'pa':return'恩人';}return'';};
function fill(s,t,ctx){if(!t||t.indexOf('{')<0)return t||'';const L=ctx.L;
 t=t.replace(/\{\?([^{}]*)\}([\s\S]*?)\{\/\}/g,(m,q,b)=>cond(s,PC[q]||(PC[q]=parseC(q)),L,ctx)?b:'');
 return t.replace(/\{([^{}]*)\}/g,(m,k)=>{
  if(k==='me')return s.name;if(k==='姓')return s.sur;if(k==='名')return s.name.slice(s.sur.length)||s.name;if(k==='官')return G.title(s);if(k==='地'||k==='縣')return s.pl||G.REG[s.reg][0];if(k==='去'){const r=s.hookR||s.reg;return G.REG[r][0];}if(k==='國')return G.guoS(s,s.year,s.reg);if(k==='年號')return G.nianS(s,s.year,s.reg)||G.fmtY(s.year);
  if(G.BA&&/^(敵|敵地|國號|都)$/.test(k))return G.BA.tok(s,k);if(k==='亂'){const o=ctx.need||[];const N=nowList(s);const h=N.find(x=>o.includes(x.k))||N.find(x=>/war|famine|flood|plague|rise/.test(x.k))||N[0];return h?h.n:'這場亂子';}
  if(k.startsWith('pv')){const p=ctx.pv||{};return k==='pv'?p.n:k==='pv.ago'?G.cn(p.ago)+'年':k==='pv.deed'?p.deed:k==='pv.role'?p.role:p.pl;}
  const a=k.split(':');let p;if(/^[A-Z]/.test(a[0]))p=person(s,ctx.ppl&&ctx.ppl[a[0]]);else p=pers(s,a[0],ctx);
  if(!p)return a[0]==='fa'?'父親':a[0]==='mo'?'母親':'那個人';
  if(a[1]==='他')return he(p.g);if(a[1]==='稱')return G.relWord(s,p);
  return a[0]==='fa'?'父親':a[0]==='mo'?'母親':p.n;});}
G.fill=fill;
// 改寫過的朝代和年號（只有娛樂模式會有）
const gx=(s,y)=>{let b=null;for(const g of s.gx||[])if(g[0]<=y)b=g;return b&&b[1]?b:null;};
// 人物自己帶的國號年號（小國、並立的政權）
const rgn=(s,y)=>{const w=DB.ren[s.ren]||DB.legend[s.leg];if(!w||!w.reign)return null;let b=null;for(const g of w.reign)if(g[0]<=y)b=g;return b;};
const asR=(s,y,r)=>{const w=DB.ren[s.ren]||DB.legend[s.leg];if(w&&w.as&&r===s.reg0)return w.as;const P=(y===s.by||r!==s.reg)&&r===s.reg0&&s.pl0||s.pl||'';if(r==='jiangnan'&&y>=907&&y<=977&&/^(杭州|越州|蘇州|湖州|明州|台州|睦州|婺州|衢州|溫州|處州|秀州|臨安|安國|錢塘)/.test(P))return'wuyue';return y<-221&&y>=-278&&/^南郡/.test(P)&&r==='jinghu'?'guanzhong':r==='saibei'&&(y>=-200&&y<=219&&/^(定襄|上郡|雲中|雁門|代郡|朔方|五原)/.test(P)||y>=423&&y<=533&&/^(懷朔|武川|沃野|柔玄|撫冥|懷荒|平城)/.test(P))?'guanzhong':r;}; // 南郡前278年起屬秦
const nxg=(s,y,f)=>s.nx&&s.nx[0]===y&&(!f||s.nx[3])?s.nx:null; // 這一節自己標的國號年號；改寫線的節點連 guo: 也蓋過
G.guoS=(s,y,r)=>{const g=nxg(s,y,1)||gx(s,y)||nxg(s,y)||rgn(s,y);return g?g[1]:G.guo(y,asR(s,y,r));};G.nianS=(s,y,r)=>{let g=nxg(s,y,1)||gx(s,y)||nxg(s,y);if(!g){g=rgn(s,y);if(g&&g[2]){const e=G.nianOf(g[1],y);if(e&&(e[0]>g[0]&&e[1]!==g[2].split('#')[0]||e[1]===g[2]&&e[0]<g[0]))g=[e[2]||e[0],g[1],e[1]];}}else if(s.nx===g&&g[2]&&!g[2].includes('#')&&!g[3]){const e=G.nianOf(g[1],y);if(e&&e[1]===g[2]&&e[0]<g[0])g=[e[2]||e[0],g[1],e[1]];}if(!g)return G.nian(y,asR(s,y,r));if(!g[2])return'';const m=g[2].match(/^(.*?)(?:#(\d+))?$/),n=span(g[0],y)+(+m[2]||1);return m[1]+(n===1?'元':G.cn(n))+(y>=744&&(y<=757&&m[1]==='至德'||m[1]==='天寶'&&y<900)?'載':'年');};
// ---------- 身分稱號 ----------
G.ladder=function(s,role){role=role||s.role;const e=G.eraS(s),g=s.g;const T=[e+':'+role+(g==='f'?' f':''),'*:'+role+(g==='f'?' f':''),e+':'+role,'*:'+role];if(g!=='f')T.splice(1,1);for(const k of T)if(k&&DB.ladder[k])return DB.ladder[k];return [[G.ROLEN[role]||role,'']];};
G.title=function(s){if(s.lti)return s.lti;if(s.leg)return DB.legend[s.leg].ti;if(s.role==='child')return s.age<3?'襁褓':s.age<8?'稚童':'童年';if(s.role==='elder')return'告老'+(s.oldTi?'的'+s.oldTi:'');const L=G.ladder(s);return L[Math.min(s.rank,L.length-1)][0];};
// ---------- 生成人物 ----------
function mkP(s,o){const p=Object.assign({id:s.cast.length,al:1,rel:20},o);const fx=!!p.n;if(!p.n)p.n=G.mkName(()=>rnd(s),p.g,p.ty||'',s.year,p.cls||'farm',p.sur);let g=0;while(!fx&&g++<20&&(p.n===s.name||s.cast.some(q=>q.al&&q.n===p.n)))p.n=G.mkName(()=>rnd(s),p.g,p.ty||'',s.year,p.cls||'farm',p.sur);
 const age=span(p.by,s.year);const base=age<14?ri(s,48,76):Math.max(age+2+ri(s,0,8),48+Math.floor((rnd(s)+rnd(s)+rnd(s))*13));p.dy=addY(p.by,p.k==='kid'&&rnd(s)<.09&&age<1?ri(s,2,12):base);s.cast.push(p);return p;}
function mkPeople(s,x){const o={};const ks=Object.keys(x.people||{}),at=k=>/^@[A-Z]/.test(x.people[k][3]||'')?1:0;for(const k of ks.sort((p,q)=>at(p)-at(q))){const [g,ty,a,nm]=x.people[k];const kid=s.role==='child';const age=a||(kid?Math.max(3,s.age+ri(s,-1,1)):Math.max(17,Math.min(60,s.age+ri(s,-8,8))));o[k]=mkP(s,{k:'x',g,ty,by:addY(s.year,-age),rel:0,n:nm&&nm[0]!=='@'?nm:undefined,sur:!nm||nm[0]!=='@'?undefined:nm==='@'?s.sur:/^@[A-Z]/.test(nm)?(p=>p&&(p.sur||G.surOf(p.n)))(person(s,o[nm.slice(1)])):nm.slice(1)}).id;}return o;}
function bindFor(s,x,pre){const b=Object.assign({},pre||{});for(const r of CAST){if(b[r]!=null&&alive(s,person(s,b[r]))&&person(s,b[r]).k===r)continue;let L=castOf(s,r);if(r==='kid'){const ka=x.ka||[s.age>=50?15:2,99];L=L.filter(p=>{const a=span(p.by,s.year);return a>=ka[0]&&a<=ka[1];});}
  if(s.role==='child'&&r==='fr')L=L.filter(p=>Math.abs(span(p.by,s.by))<=5);
  if(r==='sib'&&s.role==='child')L=L.filter(p=>span(p.by,s.year)>=4);
  if(x.id==='cm1_sib_ox'||x.id==='cm1_sib_jiushu')if(r==='sib')L=L.filter(p=>p.g==='m');
  delete b[r];if(L.length){const p=wpick(s,L,p=>10+Math.max(0,p.rel)/5+(p.id/s.cast.length)*6);b[r]=p.id;}}
 return b;}
// 手足的生年要合母親的年紀：母親十六到四十五歲之間
function sibBy(s,older){const mo=castOf(s,'mo')[0]||s.cast.find(p=>p.k==='mo');const m=mo?span(mo.by,s.by):24,up=Math.min(8,m-16),dn=Math.min(6,45-m,mo&&mo.dy?span(s.by,mo.dy):6);if(older?up<2:dn<2)older=!older;if((older?up:dn)<2)return addY(s.by,older?-1:1);return addY(s.by,older?-ri(s,2,up):ri(s,2,dn));}
// ---------- 新的人生 ----------
G.birthPlan=function(cfg,M){ // 決定時代、年份、地區、出身
 const s={rs:hash(cfg.seed)};let leg=cfg.legend||null;const free=!cfg.ba&&!cfg.way&&!cfg.era&&!cfg.cls&&!cfg.g&&!cfg.region;
 const md=cfg.mode||'fun',play=M&&M.leg||{};
 if(!leg&&free&&!cfg.noLegend&&rnd(s)<G.LEGP){const L=G.WHO.filter(w=>w.t<3);const x=L.length&&wpick(s,L,w=>(play[w.i]?1:4)*(w.t===1?2:1));if(x)leg=x.i;}
 if(leg){const w=WI[leg];const o={by:w.b,packs:G.packsFor(w.b,leg),rs:s.rs};o[w.t<3?'legend':'ren']=leg;if(w.t===3)o.era=G.eraNear(w.b);return o;}
 if(cfg.way){const a=(G.IDX||[]).find(a=>a.id===cfg.way);if(a){const y=a.y[0],yy=ri(s,y[0],y[1]),ag=a.a||[18,34],by=addY(yy,-ri(s,Math.max(17,ag[0]),Math.min(30,ag[1]))),e=G.eraNear(yy),CL={herder:'nomad',palace:'farm',official:'gentry',sailor:'trade'};return{by,era:e,packs:G.packsFor(by,null,e,md),rs:s.rs,hook:a.id,reg:a.r?a.r[Math.floor(rnd(s)*a.r.length)]:null,g:a.g||cfg.g||null,cls:CL[a.ro[0]]||'farm',ba:1};}}
 if(cfg.ba&&G.BA){const w=G.BA.WIN.find(w=>w[0]===cfg.ba),A=(G.IDX||[]).filter(a=>a.b&&!/^txe_/.test(a.id)&&(!cfg.g||!a.g||a.g===cfg.g)&&a.y&&a.y.some(y=>y[1]>=w[2][0]&&y[0]<=w[2][1]));const a=wpick(s,A,()=>1);if(a){const ag=a.a||[18,34],y=a.y.find(y=>y[1]>=w[2][0]&&y[0]<=w[2][1]),yy=ri(s,y[0],Math.min(y[1],y[0]+3)),by=addY(yy,-ri(s,Math.max(18,ag[0]),Math.min(30,ag[1])));const cs=a.c||['farm','craft','trade','low','mil'];return{by,era:w[3],packs:G.packsFor(by,null,w[3],md),rs:s.rs,hook:a.id,reg:a.r?a.r[Math.floor(rnd(s)*a.r.length)]:null,g:cfg.g||a.g||null,cls:cs[Math.floor(rnd(s)*cs.length)],ba:1};}}
 const W=[];for(const k in G.ERA)G.ERA[k].b.forEach((b,i)=>W.push([k,b,(G.ERA[k].x?.4:1)/G.ERA[k].b.length]));
 const rec=(M&&M.past||[]).slice(-6).map(p=>p.era).reverse();
 const c=W.filter(w=>!cfg.era||w[0]===cfg.era);let w=wpick(s,c,w=>{const i=rec.indexOf(w[0]);return w[2]*(cfg.era?1:i===0?.04:i===1?.15:i===2?.4:i<0?1:.7);});
 let by=ri(s,w[1][0],w[1][1]),hook=null,reg=null,g=null,cl=null;
 // 史書留名的小人物，混在一般投胎裡
 if(!cfg.noLegend&&rnd(s)<G.RENP){const L=G.WHO.filter(q=>q.t===3&&(!q.m||q.m===md)&&(G.ERA[w[0]].x?q.b>=w[1][0]&&q.b<=w[1][1]:G.eraNear(q.b)===w[0])&&(!cfg.g||q.g===cfg.g)&&(!cfg.cls||q.c===cfg.cls)&&(!cfg.region||q.r===cfg.region));const x=L.length&&wpick(s,L,q=>play[q.i]?.1:1);if(x&&(!play[x.i]||rnd(s)<.2))return{ren:x.i,by:x.b,era:G.ERA[w[0]].x?w[0]:w[0],packs:G.packsFor(x.b,x.i),rs:s.rs};}
 // 先挑一件大事，讓這個人生在碰得上它的年紀和地方
 const sn=M&&M.seen||{};const ok=a=>(!a.m||a.m===md)&&!/^txe_/.test(a.id)&&(!cfg.region||!a.r||a.r.includes(cfg.region))&&(!cfg.g||!a.g||a.g===cfg.g);
 // 偶爾，這一生就是為了一段奇緣來的
 let q=null;if(rnd(s)<G.RAREP){const R=(G.IDX||[]).filter(a=>a.q&&a.y&&ok(a)&&(!cfg.era||a.e===cfg.era));if(R.length){q=wpick(s,R,a=>sn[a.id]?.01:rec[0]===a.e?.15:1);w=W.find(x=>x[0]===q.e&&x[1][1]>=q.y[0][0]-46)||w;}}
 const C=q&&q.e===w[0]?[q]:(G.IDX||[]).filter(a=>a.e===w[0]&&!a.q&&ok(a)&&!(a.b&&rnd(s)<.6));
 const any=G.ERA[w[0]].x&&!q&&rnd(s)<.25; // 補充時代的故事線地方少，留幾成人生到處都能生
 for(let t=0;t<14&&C.length&&!any;t++){const a=wpick(s,C,a=>sn[a.id]?.02+.03*Math.min(9,M.lives-sn[a.id]):1);const ag=a.a||[18,45];const age=ri(s,Math.max(17,ag[0]),Math.min(ag[1],Math.max(ag[0],44)));const y=a.y?wpick(s,a.y,q=>q[1]-q[0]+1):[w[1][0]+30,w[1][1]+30];const yy=ri(s,y[0],y[1]);const b=addY(yy,-age);if(!q&&(b<w[1][0]-4||b>w[1][1]+4))continue;
  const CL={farmer:'farm',artisan:'craft',merchant:'trade',scholar:'gentry',official:'gentry',clerk:'gentry',soldier:'mil',lady:'gentry',servant:'low',actor:'low',herder:'nomad',palace:'farm',monk:'farm',sailor:'farm',doctor:'gentry',vagrant:'farm',outlaw:'mil',taoist:'farm'};
  const cs=a.c||[...new Set(a.ro.map(r=>CL[r]).filter(Boolean))];if(cfg.cls&&!cs.includes(cfg.cls)&&t<12)continue;
  by=b;hook=a.id;reg=a.r?a.r[Math.floor(rnd(s)*a.r.length)]:null;g=a.g||null;if(q||rnd(s)<.7)cl=cs[Math.floor(rnd(s)*cs.length)];break;}
 return{by,era:w[0],packs:G.packsFor(by,null,w[0],md),rs:s.rs,hook,reg,g,cls:cl};};
G.LEGP=0.045;G.RENP=.16;G.RAREP=0.085;
const CLSW={farm:30,craft:11,trade:13,gentry:17,noble:5,low:9,mil:12};
const W0={farm:22,craft:28,trade:44,gentry:52,noble:82,low:8,mil:26,nomad:30};
const BASE={farm:{phy:1,crf:1},craft:{crf:2},trade:{soc:1,wit:1},gentry:{wit:2},noble:{soc:1,wit:1},low:{wil:1,soc:1},mil:{phy:1,nrv:1},nomad:{phy:1,nrv:1}};
G.newLife=function(cfg,plan,M){
 const s={v:1,seed:cfg.seed,rs:plan.rs,by:plan.by,year:plan.by,age:0,st:{},f:{},cast:[],log:[],due:[],seen:{},turn:0,rank:0,merit:0,rep:0,karma:0,hp:100,wealth:20,arcs:[],arcN:0,arcDone:[],marks:[],items:[],facts:[],track:[],tal:[],news:{},q:[],role:'child',nov:{},opt:cfg.opt||{},mode:cfg.mode||'fun'};
 if(plan.legend){const l=DB.legend[plan.legend];s.leg=plan.legend;s.name=l.n;s.sur=l.sur!=null?l.sur:G.surOf(l.n);s.g=l.g;s.reg=l.r;s.pl=l.pl;s.pl0=l.pl;s.reg0=l.r;s.cls=l.cls;s.st=Object.assign({},l.st);s.wealth=W0[l.cls];s.hp=100;s.lit=l.cls!=='farm'?1:0;s.era=G.eraNear(s.by);return s;}
 s.era=plan.era;const RN=plan.ren&&DB.ren[plan.ren];if(RN){s.ren=plan.ren;s.rv=0;s.lock=1;cfg=Object.assign({},cfg,{region:RN.r,cls:RN.cls,g:RN.g});plan=Object.assign({},plan,{hook:null});}
 if(plan.ba)s.baw=plan.hook;if(plan.hook){s.hook=plan.hook;cfg=Object.assign({},cfg);if(!cfg.region&&plan.reg)cfg.region=plan.reg;if(!cfg.g&&plan.g)cfg.g=plan.g;if(!cfg.cls&&plan.cls&&(plan.cls!=='nomad'||!cfg.region||/saibei|longyou|xiyu|liaodong/.test(cfg.region)))cfg.cls=plan.cls;}
 let regs=[...new Set(DB.places.filter(p=>s.year>=p.y[0]&&s.year<=p.y[1]&&vis(s,p)).map(p=>p.r))];
 if(cfg.region&&regs.includes(cfg.region))regs=[cfg.region];else if(cfg.region)regs=[cfg.region];
 const cls=cfg.cls;if(cls==='nomad')regs=regs.filter(r=>['saibei','xiyu','longyou','liaodong'].includes(r)).concat(regs.includes('saibei')?['saibei']:[]);if(!regs.length)regs=['saibei'];
 const RW={guanzhong:12,heluo:14,hebei:12,hedong:8,shandong:10,jianghuai:10,jiangnan:12,jinghu:10,bashu:9,lingnan:6,minyue:6,longyou:6,xiyu:2,saibei:4,liaodong:4};
 s.reg=wpick(s,regs,r=>RW[r]*(cls&&cls!=='nomad'&&(r==='saibei'||r==='xiyu')?0.01:1));s.reg0=s.reg;
 s.cls=cls||(s.reg==='saibei'?'nomad':wpick(s,Object.keys(CLSW),k=>CLSW[k]*(s.reg==='xiyu'&&k==='noble'?0:1)));
 if((s.reg==='longyou'||s.reg==='liaodong')&&!cls&&rnd(s)<.22)s.cls='nomad';
 s.g=cfg.g||(rnd(s)<.5?'m':'f');
 const eth=G.ethOf(s);s.eth=eth;
 s.name=RN?RN.n:G.mkName(()=>rnd(s),s.g,eth,s.year,s.cls);s.sur=RN&&RN.sur!=null?RN.sur:G.surOf(s.name);if(eth&&!G.ETHN[eth].s[0])s.sur='';if(eth==='man'&&s.g==='f')s.sur='';
 place(s);if(RN){s.pl=RN.pl;s.plt='';s.plY=plEnd(s,s.pl);s.track=[[s.year,s.reg,s.pl]];}s.pl0=s.pl;
 s.wealth=Math.max(2,Math.min(95,W0[s.cls]+ri(s,-7,9)));
 ST.forEach(k=>s.st[k]=1+(BASE[s.cls][k]||0));
 if(s.cls==='gentry'||s.cls==='noble')s.lit=0;
 const fa=mkP(s,{k:'fa',g:'m',by:addY(s.by,-ri(s,19,36)),sur:s.sur||null,ty:eth,cls:s.cls,rel:40});
 const mo=mkP(s,{k:'mo',g:'f',by:addY(s.by,-ri(s,18,32)),ty:eth,cls:s.cls,rel:45});
 [fa,mo].forEach(p=>{if(span(s.by,p.dy)<5&&rnd(s)<.7)p.dy=addY(s.by,ri(s,14,38));});
 const n=RN&&/sib=/.test(RN.kin||'')?0:ri(s,0,3);for(let i=0;i<n;i++){const older=rnd(s)<.55;mkP(s,{k:'sib',g:rnd(s)<.5?'m':'f',by:sibBy(s,older),sur:s.sur||null,ty:eth,cls:s.cls,rel:25});}
 if(rnd(s)<.55)mkP(s,{k:'fr',g:rnd(s)<.65?s.g:(s.g==='m'?'f':'m'),by:addY(s.by,ri(s,-1,1)),cls:s.cls,ty:s.cls==='nomad'?eth:'',rel:22});
 if(RN&&RN.kin)RN.kin.split(/\s+/).forEach(t=>{const m=t.match(/^(fa|mo|sib|fr)=(?:([mf]):([+-]\d+)?:?)?(.+)$/);if(!m)return;let p=m[1]==='sib'||m[1]==='fr'?null:castOf(s,m[1])[0];if(!p)p=mkP(s,{k:m[1],g:m[2]||'m',by:addY(s.by,+(m[3]||2)),cls:s.cls,rel:35});p.n=m[4];const ev=DB.renEv[s.ren]||[];if(ev.length)p.dy=Math.max(p.dy,addY(ev[ev.length-1].ren[1],ri(s,1,9)));});
 s.span=Math.round(54+(rnd(s)+rnd(s)+rnd(s)-1.5)*21);if(RN)s.span=span(RN.b,RN.d);
 s.nov=novSnap(M);s.pv=(M&&M.past||[]).filter(p=>p.dy<addY(s.by,8)).slice(-12);
 s.marryAt=ri(s,17,25);const HA=s.hook&&DB.arc[s.hook];if(HA&&HA.rare){const t=JSON.stringify(HA.if||[]);if(/"lit"/.test(t))s.lit=1;if(/1,"sp"/.test(t))s.marryAt=30;}s.forkAt=ri(s,14,16);s.oldAt=ri(s,54,59);
 return s;};
G.ethOf=function(s){const y=s.by,r=s.reg;if(s.cls==='nomad'){if(y<0)return'xiong';if(y<560)return'bei';if(y<850)return'tu';if(y<1115)return'qidan';if(y<1368&&r==='liaodong')return'nu';return'meng';}
 if(y>=1644&&(r==='liaodong')&&s.cls==='mil')return'man';if(y>=1655&&s.cls==='noble')return'man';
 if(y>300&&y<900&&(r==='xiyu')&&rnd(s)<.6)return'hu';if(y>300&&y<900&&r==='longyou'&&s.cls==='trade'&&rnd(s)<.5)return'hu';
 if(y>380&&y<560&&(r==='hedong'||r==='heluo')&&(s.cls==='mil'||s.cls==='noble')&&rnd(s)<.7)return'bei';return'';};
function place(s){const L=plOf(s);const c=L.length?wpick(s,L,p=>1):null;s.pl=c?c.n:G.REG[s.reg][0];s.plt=c?c.t:'';s.plY=c&&c.y[1]<1900?c.y[1]:null;s.track.push([s.year,s.reg,s.pl]);}
// ---------- 天賦 ----------
G.applyTal=function(s,ids,pts){s.tal=ids.slice();ids.forEach(id=>{const t=G.TAL[id];const e=t.e||{};for(const k in e.st||{})s.st[k]=Math.max(0,s.st[k]+e.st[k]);if(e.wealth)s.wealth=Math.max(1,Math.min(95,s.wealth+e.wealth));if(e.karma)s.karma+=e.karma;if(e.span)s.span+=e.span;if(e.lit)s.lit=1;if(e.rep)s.rep+=e.rep;if(e.item)s.items.push(e.item);if(e.orphan)castOf(s,rnd(s)<.5?'fa':'mo').forEach(p=>{p.dy=addY(s.by,ri(s,3,7));});if(e.sib)for(let i=0;i<e.sib;i++)mkP(s,{k:'sib',g:rnd(s)<.5?'m':'f',by:sibBy(s,rnd(s)<.5),sur:s.sur||null,ty:s.eth,cls:s.cls,rel:35});if(e.fr)mkP(s,{k:'fr',g:s.g,by:addY(s.by,ri(s,-1,1)),cls:s.cls,ty:s.cls==='nomad'?s.eth:'',rel:55,dy:0});});
 for(const k in pts||{})s.st[k]=Math.min(12,s.st[k]+pts[k]);};
const talSum=(s,k)=>s.tal.reduce((a,id)=>a+((G.TAL[id]&&G.TAL[id].e&&G.TAL[id].e[k])||0),0);
const talHas=(s,k)=>s.tal.some(id=>G.TAL[id]&&G.TAL[id].e&&G.TAL[id].e[k]);
// ---------- 跨人生的新鮮度 ----------
const NV=[0,.02,.05,.1,.17,.26,.36,.47,.58,.7,.8,.9];
function novSnap(M){const o={};if(!M||!M.seen)return o;for(const k in M.seen){const a=M.lives-M.seen[k]+1;if(a<NV.length)o[k]=a;}return o;}
const nov=(s,id)=>{const a=s.nov[id];return a?(NV[a]||1):1;};
// ---------- 年表 ----------
function log(s,k,t,x){s.log.push(Object.assign({y:s.year,a:s.age,k,t},x||{}));}
// ---------- 適不適合現在 ----------
function fits(s,x,o){o=o||{};
 const adult=s.role!=='child';if(x.mode&&x.mode!==mode(s))return false;if(x.echo&&mode(s)==='real')return false;if(s.lock&&!o.own&&(x.chg||x.mv||x.dz))return false;
 if(x.roles&&!(x.roles.includes(s.role)||(s.role==='elder'&&x.roles.length>12)))return false;
 if(x.slot==='exam'&&s.role!=='scholar')return false;
 if(!x.roles&&!x.slot&&!adult)return false;
 if(x.era&&!x.era.some(e=>G.eraS(s)===e))return false;
 if(x.era0&&!x.era&&!x.years&&G.eraS(s)!==x.era0&&!o.late)return false;
 if(x.era0&&x.era0!==s.era&&!x.years&&G.eraS(s)!==x.era0)return false;
 if(x.years&&!x.years.some(y=>s.year>=y[0]&&s.year<=y[1]))return false;
 if(x.age&&(s.age<x.age[0]||s.age>x.age[1]))return false;
 if(x.g&&x.g!==s.g)return false;if(x.cls&&!x.cls.includes(s.cls))return false;
 if(x.region){const rg=o.reg||s.reg,P=x.region.filter(r=>r[0]!=='!'),N=x.region.filter(r=>r[0]==='!');if(P.length&&!P.includes(rg))return false;if(N.includes('!'+rg))return false;}
 if(!cond(s,x.if,null,o.ctx))return false;
 if(x.need)for(const r of x.need){if(o.bind&&o.bind[r]!=null){if(!alive(s,person(s,o.bind[r])))return false;continue;}let L=castOf(s,r);if(r==='kid'){const ka=x.ka||[s.age>=50?15:2,99];L=L.filter(p=>{const a=span(p.by,s.year);return a>=ka[0]&&a<=ka[1];});}if(r==='sib'&&!adult)L=L.filter(p=>span(p.by,s.year)>=4);if(r==='sib'&&/^cm1_sib_(ox|jiushu)$/.test(x.id))L=L.filter(p=>p.g==='m');if(r==='fr'&&!adult)L=L.filter(p=>Math.abs(span(p.by,s.by))<=5);if(!L.length)return false;}
 else if(x.ka&&!castOf(s,'kid').some(p=>{const a=span(p.by,s.year);return a>=x.ka[0]&&a<=x.ka[1];}))return false;
 // 不讓別的事件打斷進行中的故事線：身分或地方不能亂換
 if(!o.own&&s.arcs.length){for(const A of s.arcs){const a=DB.arc[A.id];if(x.chg&&a.roles.length<15&&x.chg.some(r=>!a.roles.includes(r)))return false;if(x.mv&&a.region)return false;if(x.mv&&!a.region&&A.due-s.year<=3)return false;}}
 return true;}
G.fits=fits;
// ---------- 效果 ----------
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function applyEff(s,e,ctx,out){
 const d=out.d,add=(k,v)=>{if(v)d[k]=(d[k]||0)+v;};
 if(e.d)for(const k in e.d){let v=e.d[k];if(ST.includes(k)){const b=s.st[k];if(v>0&&b>=6&&!s.leg){s.sx=s.sx||{};s.sx[k]=(s.sx[k]||0)+v*(b>=9?.34:.5);v=Math.floor(s.sx[k]+.01);s.sx[k]-=v;}s.st[k]=clamp(b+v,0,12);add(k,s.st[k]-b);}else if(k==='merit'){s.merit+=Math.round(v*(talHas(s,'meritx')?1.3:1));add(k,v);}else{const lo=k==='karma'?-100:0;const b=s[k];s[k]=clamp(b+v,lo,100);add(k,s[k]-b);}}
 if(G.BA&&(e.ba||s.ba&&(e.bd||e.win||e.lose||e.land||e.foe)))G.BA.eff(s,e,ctx,out);
 if(e.hp){let v=e.hp;if(v<0&&talHas(s,'tough'))v=Math.ceil(v*.7);if(v<0&&s.role==='child')v=Math.max(v,-14);const b=s.hp;s.hp=clamp(b+v,-50,s.mhp||100);if(s.leg||s.role==='child')s.hp=Math.max(12,s.hp);add('hp',s.hp-b);if(v<0){s.hc=e.hc||s.hc||'sick';if(e.hc)s.hcY=s.year;}}
 const who=k=>/^[A-Z]/.test(k)?person(s,ctx.ppl&&ctx.ppl[k]):pers(s,k,ctx);
 (e.rel||[]).forEach(([k,v])=>{const p=who(k);if(p){p.rel=clamp(p.rel+v,-100,100);if(CAST.includes(p.k))out.rel.push([p.n,v]);}});
 (e.keep||[]).forEach(([k,r])=>{const p=who(k);if(!p)return;if(p.k!=='x'&&p.k!==r&&['fa','mo','sib','sp','kid'].includes(p.k))return;const nw=p.k!==r;p.k=r;p.met=s.year;if(r==='ri')p.rel=Math.min(p.rel,-10);else p.rel=Math.max(p.rel,25);if(r==='kid'&&span(p.by,s.year)>16)p.by=addY(s.year,-ri(s,5,12));ctx.bind[r]=p.id;if(ctx.kept)ctx.kept[r]=p.id;if(nw)out.notes.push(p.n+(r==='fr'?' 成了你的朋友':r==='ri'?' 成了你的對頭':r==='te'?' 成了你的老師':r==='pa'?' 記住了你':r==='sib'?' 成了你的手足':' 成了你家的孩子'));});
 (e.kill||[]).forEach(k=>{const p=who(k);if(p&&p.al){p.al=0;p.dy=s.year;if(CAST.includes(p.k))out.notes.push(p.n+' 過世');}});
 (e.marry||[]).forEach(k=>{const p=who(k);if(!p||p.g===s.g)return;const a=span(p.by,s.year);if(a<17)p.by=addY(s.year,-17);if(a>s.age+25)p.by=addY(s.year,-(s.age+10));castOf(s,'sp').forEach(q=>q.k='ex');p.k='sp';p.rel=Math.max(p.rel,40);p.met=s.year;p.dy=addY(p.by,Math.max(span(p.by,s.year)+3,Math.min(93,Math.max(span(p.by,p.dy),span(p.by,s.year)+ri(s,6,34)))));ctx.bind.sp=p.id;s.wed=s.year;s.kidAt=s.year+ri(s,1,3);s.f.wed=1;out.notes.push('與 '+p.n+' 成婚');log(s,'fam','與'+p.n+'成婚');});
 (e.part||[]).forEach(k=>{const p=who(k);if(p){p.k='ex';out.notes.push('與 '+p.n+' 分開了');}});
 if(e.child){birth(s,out,0,e.child);if(!s.leg&&s.g==='f'&&rnd(s)<.045){s.hp-=ri(s,45,90);s.hc='birth';out.notes.push('產後你昏迷了很久');}}
 if(e.lit&&!s.lit){s.lit=1;out.notes.push('你識字了');}
 let tiN=0;if(e.ti){const q=G.title(s);s.lti=fill(s,e.ti,ctx);tiN=q!==s.lti;if(tiN)log(s,'role','成為'+s.lti);}
 if(e.role){let r=e.role==='hook'?s.hookRole||s.role:e.role;if(r==='soldier'&&s.role==='outlaw'&&s.g==='f'&&!s.leg&&!s.ren&&!ctx.fok)r='farmer';if(r!==s.role&&!(s.g==='f'&&!s.leg&&!s.ren&&!ctx.fok&&/^(clerk|official|scholar)$/.test(r)))setRole(s,r,out);else if(tiN)out.notes.push('從此你是 '+s.lti);}else if(tiN)out.notes.push('從此你是 '+s.lti);
 if(e.rank){const L=G.ladder(s);const b=s.rank;s.rank=clamp(b+e.rank,0,L.length-1);if(s.rank!==b){s.rankY=s.year;out.notes.push((e.rank>0?'升為 ':'降為 ')+G.title(s));log(s,'role',(e.rank>0?'成為':'降為')+G.title(s));}}
 if(e.move){let r=e.move==='hook'?(s.hookR||s.reg):e.move==='capital'?(G.CAP(s.year)||'heluo'):e.move;if(r!==s.reg||e.pl&&e.pl!==s.pl){const o=s.pl;s.reg=r;if(e.pl||s.leg){s.pl=e.pl?fill(s,e.pl,ctx):G.REG[r][0];s.plt='';s.plY=plEnd(s,s.pl);s.track.push([s.year,r,s.pl]);}else place(s);if(s.pl!==o){{const w=s.leg||s.ren?'來到':'遷居';out.notes.push(w+' '+s.pl);log(s,'move',w+s.pl);}}}}
 (e.set||[]).forEach(k=>ctx.L[k]=1);(e.clr||[]).forEach(k=>delete ctx.L[k]);(e.g||[]).forEach(k=>s.f[k]=1);
 if(e.item&&!s.items.includes(e.item)){s.items.push(e.item);out.notes.push('得到 '+e.item);out.item=e.item;}
 if(e.fact)getFact(s,e.fact,out);
 (e.seed||[]).forEach(([k,a,b,tx])=>{s.due.push({k,y:addY(s.year,ri(s,a,b)),y0:s.year,tx:fill(s,tx,ctx),b:Object.assign({},ctx.kept||{},ctx.keptNow||{})});out.seed=1;});
 if(e.mark){const t=fill(s,e.mark,ctx);s.marks.push([s.year,t]);log(s,'mark',t);}
 if(e.alt)(s.alt=s.alt||[]).push([s.year,fill(s,e.alt,ctx)]);if(e.guo)(s.gx=s.gx||[]).push([s.year,e.guo[0],e.guo[1]]);
 if(e.legacy){(s.legacy=s.legacy||[]).push(e.legacy);}
 if(e.die){s.dieEnd=e.die;}
}
function getFact(s,id,out){if(!s.facts.includes(id)){s.facts.push(id);if(out)out.fact=id;}}
G.placeAt=(s,n)=>{if(n){s.pl=n;s.plt='';s.plY=null;s.track.push([s.year,s.reg,n]);}else place(s);};G.addLog=(s,k,t,x)=>log(s,k,t,x);
function setRole(s,r,out){const old=s.role;if(old!=='child'&&old!=='elder')(s.roles=s.roles||[]).push([old,G.title(s),s.roleY]);s.role=r;if(s.ren&&r!=='child'&&r!=='elder'&&!s.lti&&DB.ren[s.ren].ti)s.lti=DB.ren[s.ren].ti;s.rank=(r==='merchant'&&s.wealth>=52)||(r==='farmer'&&s.wealth>=46&&s.g==='m')||(r==='artisan'&&s.wealth>=56)||(r==='lady'&&s.age>=30)?1:0;s.merit=s.rank?16:0;s.roleY=s.year;s.rankY=s.year;if(r!=='elder'&&r!=='child')s.main=r;if(r==='scholar'||r==='official'||r==='clerk'||r==='monk')s.lit=1;
 if(r==='official')s.wealth=Math.max(s.wealth,40);const cap={vagrant:14,servant:34,outlaw:40,monk:36,taoist:36,hermit:30}[r];if(cap&&s.wealth>cap)s.wealth=cap;if(r==='palace'||r==='monk')castOf(s,'sp').forEach(p=>p.k='ex');
 if(r==='palace'){const c=G.CAP(s.year);if(c&&c!==s.reg&&!G.isCap(s.year,s.reg)){s.reg=c;place(s);}}
 if(out)out.notes.push('從此你是 '+G.title(s));if(!s.lti)log(s,'role','成為'+G.title(s));s.arcRest=Math.min(s.arcRest||99,s.turn+1);}
function birth(s,out,quiet,ch){const C=Array.isArray(ch)?ch:[];const g=C[0]||(rnd(s)<.51?'m':'f'),sp=castOf(s,'sp')[0];const sur=s.g==='m'?s.sur:(sp?G.surOf(sp.n):s.sur);const p=mkP(s,{k:'kid',g,by:s.year,sur:sur||null,ty:s.eth,cls:s.cls,rel:45,n:C[1]||undefined});s.kidAt=addY(s.year,ri(s,2,5));const t=(quiet?'又添了一個':'生了一個')+(g==='f'?'女兒':'兒子')+'，取名'+p.n;if(out)out.notes.push(t);log(s,'fam',t);return p;}
// ---------- 每年 ----------
function tick(s,out){s.year=addY(s.year,1);s.age=span(s.by,s.year);
 // 天下大事
 hOf(s).forEach(h=>{if(h.y[0]===s.year&&!altered(s,h)&&!s.news[h.id]&&!((s.ren||s.leg)&&(h.t+h.n).includes(s.name))){const here=h.r.includes(s.reg);if(here||h.r[0]==='all'){s.news[h.id]=1;log(s,'news',h.n,{x:h.t,h:h.id,here:here?1:0});}}});
 const N=nowList(s).filter(h=>/war|famine|flood|plague|rise/.test(h.k)&&h.r[0]!=='all');
 if(N.length&&s.age>0){let hit=0;for(const h of N){const n=(s.news['#'+h.id]||0);if(n<3&&hit<1){s.news['#'+h.id]=n+1;hit=1;const f=h.k==='flood'?1.2:1;const dw=Math.round(ri(s,2,7)*f*(s.wealth>10?1:.3)),dh=s.role==='child'?1:ri(s,1,h.k==='plague'||h.k==='famine'?6:4);s.wealth=Math.max(0,s.wealth-dw);s.hp=Math.max(8,s.hp-dh);if(n===0){s.hc={war:'war',rise:'war',famine:'hunger',plague:'sick',flood:'water'}[h.k];s.hcY=s.year;}if(!s.news[h.id]){s.news[h.id]=1;log(s,'news',h.n,{x:h.t,h:h.id,here:1});}}}}
 // 郡縣改了名，住的地方跟著改叫法
 if(s.plY!=null&&s.year>s.plY){const t=[...s.pl].slice(-2).join(''),L=plOf(s),c=L.find(p=>p.n.endsWith(t))||L.find(p=>p.n.includes(t));s.plY=null;if(c){s.pl=c.n;s.plt=c.t;s.plY=c.y[1]<1900?c.y[1]:null;}else{const q=s.pl.match(/^.+?(?:郡|州|府|路|道|國|軍)(.{2,}(?:縣|城|衛|鎮))$/);if(q)s.pl=q[1];if(s.year>=589&&RENM[s.pl])s.pl=RENM[s.pl];}}
 if(s.leg)return;
 // 平日的家業與身體
 const age=s.age;
 if(s.role!=='child'){const T={farmer:28,artisan:33,merchant:46,scholar:30,official:56,clerk:38,soldier:27,monk:20,taoist:20,doctor:36,actor:27,servant:15,vagrant:7,outlaw:20,palace:38,lady:58,herder:30,sailor:29,hermit:16,elder:30,lord:66}[s.role]||28;const tgt=T+s.rank*7;s.wealth=clamp(s.wealth+Math.sign(tgt-s.wealth)*(Math.abs(tgt-s.wealth)>30?2:Math.abs(tgt-s.wealth)>12?1:0)+(rnd(s)<.3?ri(s,-2,2):0),0,100);if(s.role!=='scholar')s.merit+=1;}
 if(s.ba)G.BA.tick(s);
 s.mhp=age<45?100:clamp(100-(age-45)*1.25,38,100)|0;
 if(s.role==='child'&&age>=5&&rnd(s)<.01){const H=N.find(h=>h.k==='plague'||h.k==='famine');if(H){s.hp=0;s.hc=H.k==='plague'?'sick':'hunger';s.hcY=s.year;s.brink=s.year;}}
 if(s.role!=='child'){let hz=.006+(age>45?.006:0)+(s.wealth<10?.008:0),c='sick';const H=N.find(h=>h.k==='plague')||N.find(h=>h.k==='famine')||N[0];if(H){hz+={plague:.045,famine:.042,war:.034,rise:.028,flood:.03}[H.k]*(s.role==='soldier'&&H.k==='war'?1.6:s.wealth>60?.6:1);if(rnd(s)<.75)c={plague:'sick',famine:'hunger',war:'war',rise:'war',flood:'water'}[H.k];}
  if(rnd(s)<hz*1.35){s.hp-=ri(s,45,105);s.hc=c;s.hcY=s.year;out&&out.push({k:'ill',t:{sick:'你病倒了。',war:'兵亂裡你受了傷。',hunger:'糧食斷了，你餓得走不穩。',water:'大水裡你差點沒回來。'}[c]});log(s,'ill',{sick:'大病一場',war:'在兵亂中受傷',hunger:'挨過斷糧的日子',water:'險些淹死'}[c]);}}
 let reg=age<50?4:age<62?2:1;if(s.wealth<8&&age>14)reg-=3;if(s.hp>0)s.hp=clamp(s.hp+reg,1,s.mhp);
 if(s.ren&&s.lock){s.hp=Math.max(22,s.hp);s.q0=0;}
 // 身邊的人
 const guard=new Set();s.arcs.forEach(A=>{Object.values(A.ppl||{}).forEach(x=>guard.add(x));Object.values(A.bind||{}).forEach(x=>guard.add(x));});
 s.cast.forEach(p=>{if(!p.al)return;if(p.dy<=s.year){if(guard.has(p.id)&&span(p.by,s.year)<92){p.dy=addY(s.year,1);return;}p.al=0;if(!CAST.includes(p.k))return;const a=span(p.by,s.year);
  if(!s.ba&&(p.k==='fa'||p.k==='mo'||p.k==='sp')){s.q.push({slot:'mourn_'+p.k,p:p.id});}
  else{const w=G.relWord(s,p);log(s,'die',w+p.n+'過世，'+(a>0?'年'+G.cn(a):'未滿周歲'));out&&out.push({k:'die',t:w+p.n+'過世了。',p:p.id});}}});
}
// ---------- 選事件 ----------
const seenW=(s,x)=>{const n=s.seen[x.id];if(!n)return 1;if(!x.rep)return 0;return span(n,s.year)>=15?.4:0;};
function evW(s,x){let w=(x.w||10);if(x.sp<=6)w=Math.min(w,14);w*=seenW(s,x)*nov(s,x.id);if(!w)return 0;if(x.rw)w*=2.6;if(x.era0)w*=2.6;if(x.cls)w*=1.5;if(x.years&&x.sp<=30)w*=1.4;if(x.need)w*=1.15;if(x.if&&JSON.stringify(x.if).includes('"now"'))w*=3.2;return w;}
function pickSlot(s,slot,extra){const L=(DB.slot[slot]||[]).filter(x=>seenW(s,x)&&fits(s,x,extra));if(!L.length)return null;return wpick(s,L,x=>(x.w||10)*nov(s,x.id)*(x.era0?1.8:1)*(x.years||x.era?1.3:1)*(x.rw&&slot!=='exam'?2:1)*(x.if?1.5:1)*(x.cls?1.8:1)*(slot==='fork'?fkW(s,x):1)+.001);}
// 命裡有奇緣的人，長大那年多半會遇到走得到那條路的岔口
function fkW(s,x){const a=s.hook&&DB.arc[s.hook];if(!a||!a.rare)return 1;const n=x.c.filter(q=>[q.y,q.n].some(o=>o&&o.e&&a.roles.includes(o.e.role))).length;return n?6+8*n:1;}
function present(s,x,kind,o){o=o||{};const ctx={L:{},bind:bindFor(s,x,o.bind),ppl:mkPeople(s,x),kept:{}};if(o.pv)ctx.pv=o.pv;s.seen[x.id]=s.year;s.turn++;s.lastEv=s.year;s.cur={t:kind,id:x.id,ctx,tag:o.tag,from:o.from,p:o.p};return s.cur;}
function presentNode(s,A){const a=DB.arc[A.id],n0=a.N[A.node];if(!s.leg&&!s.ren&&!s.lock&&n0&&n0.at&&n0.at[1]!==s.pl){s.reg=n0.at[0];s.pl=n0.at[1];s.plt='';s.plY=plEnd(s,s.pl);s.track.push([s.year,s.reg,s.pl]);log(s,'move','來到'+s.pl);}s.turn++;s.lastEv=s.year;s.cur={t:'arc',id:a.id,node:A.node,ctx:A,rare:a.rare};return s.cur;}
function startArc(s,a){const A={id:a.id,node:a.first,due:s.year,L:{},kept:{}};A.bind=bindFor(s,a);if(s.leg){const y=s.year,g=s.age;s.year=a.N[a.first].y;s.age=span(s.by,s.year);A.ppl=mkPeople(s,a);s.year=y;s.age=g;}else A.ppl=mkPeople(s,a);s.seen[a.id]=s.year;s.arcs.push(A);s.arcN++;log(s,'arc',a.n);return A;}
function arcOK(s,a){return !s.seen[a.id]&&fits(s,a)&&a.w!==0&&!(a.roles.includes('child')&&s.role!=='child');}
function arcW(s,a){let w=a.w||10;if(a.sp<=6)w=Math.min(w,16);w*=nov(s,a.id);if(a.roles.length<=3)w*=2;else if(a.roles.length<=8)w*=1.3;else if(!a.era0)w*=.45;if(a.era0)w*=2.8;return w;}
const timed=x=>x.years&&x.sp<=7;
function pickArc(s,only){let L=DB.arcs.filter(a=>arcOK(s,a)&&(!only||only(a)));if(!L.length)return null;const rare=L.filter(a=>a.rare),norm=L.filter(a=>!a.rare);const pr=.021*(talHas(s,'rare')?3.2:1);if(rare.length&&!s.rareDone&&rnd(s)<pr){s.rareDone=1;return wpick(s,rare,a=>nov(s,a.id)*(timed(a)?3:1)*(a.roles.length>14?.4:1)+.0001);}const eraL=norm.filter(a=>a.era0&&nov(s,a.id)>.09);if(eraL.length&&rnd(s)<.72)return wpick(s,eraL,a=>arcW(s,a));return norm.length?wpick(s,norm,a=>arcW(s,a)):null;}
const active=s=>s.arcs.filter(A=>A.due-s.year<=4);
// 往前走到下一件事，回傳 s.cur
G.next=function(s){
 if(s.over)return null;
 // 內容更新過以後，舊存檔裡找不到的場面就跳過
 s.arcs=s.arcs.filter(A=>DB.arc[A.id]&&DB.arc[A.id].N[A.node]);if(s.cur&&!s.cur.done){const c=s.cur;if(c.t==='promo'||c.t==='end'||c.t==='ba'||(c.t==='arc'?DB.arc[c.id]&&DB.arc[c.id].N[c.node]:DB.ev[c.id]))return s.cur;}s.cur=null;s.feed=[];
 let guard=0;
 while(guard++<400){
  if(s.dieEnd)return finish(s,s.dieEnd,'end');
  if(s.ba&&s.ba.q.length){const c=G.BA.next(s);if(c)return c;continue;}
  if(s.leg){const A=s.arcs[0]||startArc(s,DB.arc[s.leg]);const n=DB.arc[s.leg].N[A.node];while(s.year<n.y&&guard++<200)tick(s,null);s.nx=n.gy?[s.year,n.gy[0],n.gy[1],n.fun?1:0]:null;if(n.gy&&n.fun&&gx(s,s.year))s.gx.push([s.year,n.gy[0],n.gy[1]]);if(n.at&&n.at[1]!==s.pl){s.reg=n.at[0];s.pl=n.at[1];s.plt='';s.plY=plEnd(s,s.pl);s.track.push([s.year,s.reg,s.pl]);log(s,'move','來到'+s.pl);}return presentNode(s,A);}
  if(s.ren&&s.lock){const R=DB.ren[s.ren],E=DB.renEv[s.ren]||[],e=E[s.rv];if(e&&s.year>=e.ren[1]&&(!e.mode||e.mode===mode(s))){s.rv++;if(e.region&&(e.region[0]!==s.reg||e.pl&&e.pl!==s.pl)){s.reg=e.region[0];if(e.pl){s.pl=e.pl;s.plt='';s.plY=plEnd(s,s.pl);s.track.push([s.year,s.reg,s.pl]);}else place(s);}if(s.role==='child'&&s.age>=13&&!(e.roles||[]).includes('child'))setRole(s,R.role);return present(s,e,'ev',{tag:'ren'});}if(e&&s.year>=e.ren[1]){s.rv++;continue;}
   if(!e&&s.alt){s.lock=0;if(!s.dieEnd)s.span=Math.max(s.span,s.age+ri(s,10,24));}
   else if(!e){if(R.dq)s.lock=0;else if(s.year>=R.d)return finish(s,null,R.die||'sick');}}
  // 身體撐不住
  if(s.hp<=0){if(!s.brink||span(s.brink,s.year)>6){const c=s.hc||'sick';const x=(DB.slot[s.ba?'ba_brink':'brink']||[]).filter(x=>(x.h||[]).includes(c)&&seenW(s,x)&&fits(s,x));if(x.length){s.brink=s.year;const e=wpick(s,x,x=>nov(s,x.id));s.hp=1;return present(s,e,'ev',{tag:'brink'});}}return finish(s,null,s.hc||'sick');}
  // 喪事
  if(s.q.length){const q=s.q.shift();const x=pickSlot(s,q.slot,{});const p=person(s,q.p);log(s,'die',G.relWord(s,p)+'過世，年'+G.cn(Math.max(1,span(p.by,s.year))));if(x)return present(s,x,'ev',{tag:'mourn',p:q.p});continue;}
  {const c=bawStep(s);if(c)return c;}
  // 故事線到期
  const A=s.arcs.find(A=>A.due<=s.year);if(A){const a=DB.arc[A.id];const okNeed=(a.need||[]).every(r=>pers(s,r,A));if(!okNeed){endArc(s,A,1);continue;}return presentNode(s,A);}
  // 大限
  if(s.lastDone)return finish(s,null,s.age>=58?'old':'sick');
  if(!s.lock&&(s.age>=s.span+(s.ren?0:Math.round((s.st.phy-4)*1.1))+(s.wealth>50?2:s.wealth<12?-3:0)+(s.hp<30?-5:0)&&!s.arcs.length&&s.role!=='child'&&s.age>=40)||s.age>=96){s.lastDone=1;const x=pickSlot(s,s.ba?'ba_last':'last',{});if(x)return present(s,x,'ev',{tag:'last'});continue;}
  // 因果
  const di=s.due.findIndex(d=>d.y<=s.year);
  if(di>=0&&s.lastEv!==s.year){const d=s.due[di];const L=(DB.seed[d.k]||[]).filter(x=>fits(s,x,{bind:d.b})&&!s.seen[x.id]);if(L.length&&s.role!=='child'||L.some(x=>(x.roles||[]).includes('child'))){s.due.splice(di,1);const x=wpick(s,L,()=>1);s.fruit=(s.fruit||0)+1;return present(s,x,'ev',{bind:d.b,tag:'seed',from:{y0:d.y0,tx:d.tx,ago:span(d.y0,s.year)}});}
   if(span(d.y,s.year)>(s.role==='child'?25:12))s.due.splice(di,1);else d.y=addY(s.year,1);}
  if(s.lastEv!==s.year){const c=choose(s);if(c)return c;}
  advance(s);
 }
 return finish(s,null,'old');};
// ---------- 把人生帶到大歷史旁邊：挑一條這個年紀碰得上的時代故事，差了身分或地方就先安排一個轉折 ----------
const BR=['soldier','vagrant','sailor','merchant','artisan','clerk','farmer','servant'];
const FROM={soldier:'farmer artisan merchant servant vagrant sailor scholar outlaw herder',vagrant:'farmer artisan servant merchant actor sailor',sailor:'farmer artisan vagrant merchant servant',merchant:'farmer artisan vagrant sailor servant clerk soldier scholar',artisan:'farmer vagrant servant soldier',clerk:'farmer scholar merchant artisan soldier',farmer:'vagrant servant artisan soldier sailor merchant actor',servant:'vagrant farmer actor'};
function hookGap(s,a){let c=0,role=null,reg=null;if(!a.roles.includes(s.role)){const t=BR.filter(r=>a.roles.includes(r)&&FROM[r].split(' ').includes(s.role)&&!((r==='soldier'||r==='clerk')&&s.g==='f')&&!(r==='clerk'&&!s.lit)&&!(['vagrant','servant'].includes(r)&&s.wealth>45)&&DB.slot['br_'+r]);if(!t.length)return null;role=t;c++;}
 if(a.region){const P=a.region.filter(r=>r[0]!=='!');if(P.length&&!P.includes(s.reg)){reg=P;c++;}else if(a.region.includes('!'+s.reg))return null;}return{c,role,reg};}
const startY=(s,a)=>{if(!a.years)return s.year;for(const y of a.years){if(s.year<=y[1])return Math.max(s.year,y[0]);}return 9999;};
function hookable(s,a,far){if(s.seen[a.id]||(s.hookNo||{})[a.id]||a.rare&&s.hook!==a.id)return null;let y=startY(s,a);if(a.age&&s.age+y-s.year<a.age[0]){y=s.year+a.age[0]-s.age;if(a.years&&!a.years.some(q=>y>=q[0]&&y<=q[1]))return null;}if(y-s.year>far)return null;const ag=s.age+y-s.year;if(a.age&&(ag<a.age[0]||ag>a.age[1]))return null;if(a.g&&a.g!==s.g||a.cls&&!a.cls.includes(s.cls))return null;if(ag>s.span-2)return null;
 const ex=(a.if||[]).filter(o=>!o.some(t=>['wealth','rep','hp','karma','rank','merit','now'].includes(t[1])));if(!cond(s,ex,null,{bind:{}}))return null;if((a.need||[]).some(r=>!castOf(s,r).length))return null;const g=hookGap(s,a);return g&&{a,y,g};}
// 指名來爭天下的人，時候一到就先遇上起兵的那件事
function bawStep(s){if(s.baw&&s.seen[s.baw]&&!s.ba&&!s.bao&&!s.arcs.some(A=>A.id===s.baw)){const o=DB.arc[s.baw],n=DB.arcs.find(a=>a.ba&&a.era0&&!s.seen[a.id]&&a.years&&o.years&&a.years.some(y=>o.years.some(z=>Math.abs(y[0]-z[0])<40&&y[1]>=s.year))&&(!a.g||a.g===s.g)&&(!a.age||s.age<=a.age[1]));if(n)s.baw=n.id;else s.baw=null;}
 if(!s.baw||!DB.arc[s.baw]||s.seen[s.baw]||s.role==='child'||s.lastEv===s.year)return null;const a=DB.arc[s.baw],y=startY(s,a);if(y>s.year)return null;if(a.region&&!a.region.includes(s.reg)){s.reg=a.region[Math.floor(rnd(s)*a.region.length)];place(s);log(s,'move','遷居'+s.pl);}if(a.roles&&!a.roles.includes(s.role))setRole(s,a.roles[0]);if(/^txe_/.test(a.id)){s.rep=Math.max(s.rep,24);s.merit=Math.max(s.merit,20);}if(s.seen[a.id]||!fits(s,a,{own:1}))return null;s.arcs=[];s.hook=null;s.arcE=(s.arcE||0)+1;return presentNode(s,startArc(s,a));}
function hookStep(s){if(['monk','palace','elder','taoist','lady'].includes(s.role)&&!s.hook)0;const tn=active(s).length;
 let H=s.hook&&DB.arc[s.hook]?hookable(s,DB.arc[s.hook],30):null;if(!H&&s.baw&&!s.seen[s.baw]&&startY(s,DB.arc[s.baw])<9999)return null;
 if(!H&&(s.arcE||0)<5&&(s.hookT==null||s.turn-s.hookT>=2)){s.hookT=s.turn;s.hook=null;const L=DB.arcs.filter(a=>a.era0&&nov(s,a.id)>.09).map(a=>hookable(s,a,15)).filter(Boolean);if(L.length){H=wpick(s,L,h=>[6,2.2,.7][h.g.c]*(h.y-s.year>9?.4:1)*nov(s,h.a.id)*((s.moves||0)>=2&&h.g.reg||(s.brN||0)>=2&&h.g.role?.05:1)*(h.a.roles.length<=3?1.5:1));s.hook=H.a.id;}}
 if(!H||tn>=2)return null;const d=H.y-s.year;
 if(H.g.role&&d<=ri(s,1,3)&&(s.brN||0)<3){const r=H.g.role[Math.floor(rnd(s)*H.g.role.length)];s.hookRole=r;const x=pickSlot(s,'br_'+r,{});if(x&&!s.arcs.some(A=>DB.arc[A.id].roles.length<15&&!DB.arc[A.id].roles.includes(r))){s.brN=(s.brN||0)+1;const c=present(s,x,'ev',{tag:'turn'});return c;}(s.hookNo=s.hookNo||{})[H.a.id]=1;s.hook=null;return null;}
 if(H.g.role)return null;
 if(H.g.reg&&d<=ri(s,1,2)&&(s.moves||0)<3&&s.hook!==s.baw){const r=H.g.reg[Math.floor(rnd(s)*H.g.reg.length)];s.hookR=r;const x=pickSlot(s,'call',{});if(x&&!s.arcs.some(A=>DB.arc[A.id].region||A.due-s.year<=2)){s.moves=(s.moves||0)+1;return present(s,x,'ev',{tag:'turn'});}(s.hookNo=s.hookNo||{})[H.a.id]=1;s.hook=null;return null;}
 if(H.g.reg)return null;
 if(d<=0&&arcOK(s,H.a)&&(H.a.sp<=2||!tn)&&(H.a.sp<=3||rnd(s)<.7)){s.hook=null;if(H.a.rare)s.rareDone=1;s.arcE=(s.arcE||0)+1;return presentNode(s,startArc(s,H.a));}
 return null;}
G.pickSlot=pickSlot;G.present=present;
function choose(s){
 if(s.ba){const sp=castOf(s,'sp')[0];if(sp&&s.kidAt!=null&&s.year>=s.kidAt){const ma=s.g==='f'?s.age:span(sp.by,s.year),n=castOf(s,'kid').length;if(ma<=43&&ma>=17&&n<6&&rnd(s)<(n?.6:.88)){const p=birth(s,null,1);s.feed.push({k:'fam',t:'你又添了一個'+(p.g==='f'?'女兒':'兒子')+'，取名'+p.n+'。'});}else s.kidAt=addY(s.year,ri(s,2,4));}return G.BA.next(s);}
 const age=s.age,child=s.role==='child';
 if(child){
  if(age>=s.forkAt&&s.ren){setRole(s,DB.ren[s.ren].role);return null;}
  if(age>=s.forkAt){const x=pickSlot(s,'fork',{});if(x)return present(s,x,'ev',{tag:'fork'});setRole(s,G.defRole(s));return null;}
  if(age<1)return null;
  if(!s.kArc&&age>=4&&age<=9&&rnd(s)<.5){s.kArc=1;const a=pickArc(s,a=>a.roles.includes('child')&&!a.id.startsWith('lg'));if(a)return presentNode(s,startArc(s,a));}
  if(s.arcs.length&&rnd(s)<.45)return null;
  const T=DB.evs.filter(x=>x.roles&&x.roles.includes('child')&&!x.echo&&evW(s,x)&&fits(s,x));
  if(mode(s)==='fun'&&!s.echoN&&rnd(s)<.06){const e=echo(s);if(e)return e;}
  const x=T.length?wpick(s,T,x=>evW(s,x)*(x.age&&x.age[1]-x.age[0]<=4?1.3:1)):null;return x?present(s,x,'ev'):null;}
 if(!s.ren){const c=hookStep(s);if(c)return c;}
 // 升遷
 const L=G.ladder(s);if(!s.ren&&!['scholar','elder'].includes(s.role)&&s.rank<L.length-1&&s.merit>=[16,40,68,100,136,180][s.rank]&&span(s.rankY||s.year,s.year)>=3&&!s.arcs.some(A=>A.due-s.year<=1)){s.turn++;s.lastEv=s.year;s.cur={t:'promo',id:'promo',ctx:{L:{},bind:{},ppl:{}},v:Math.floor(rnd(s)*G.PROMO.length)};return s.cur;}
 // 告老
 if((s.role==='soldier'||s.role==='official'||s.role==='palace'||s.role==='outlaw'||s.role==='clerk')&&!s.arcs.length&&age>=(s.role==='soldier'||s.role==='outlaw'?53:s.role==='palace'?58:64)&&!s.f.stay){const x=pickSlot(s,'retire',{});if(x)return present(s,x,'ev',{tag:'retire'});}
 // 應考
 if(s.role==='scholar'&&!s.f.teach&&!s.lock){const gap=span(s.examY||s.roleY||s.year,s.year);if(gap>=3||(!s.examY&&gap>=2)){const x=pickSlot(s,'exam',{});if(x){s.examY=s.year;s.examN=(s.examN||0)+1;return present(s,x,'ev',{tag:'exam'});}}
  if((age>=38&&(s.examN||0)>=3)||(age>=33&&gap>=6)){const x=!s.arcs.length&&pickSlot(s,'quit',{});if(x)return present(s,x,'ev',{tag:'quit'});}}
 // 婚事與孩子
 const nm=['monk','palace','taoist'].includes(s.role)||s.f.nowed;
 if(!castOf(s,'sp').length&&!nm&&age>=s.marryAt&&age<=(s.g==='f'?42:52)){const x=pickSlot(s,'marry',{});s.marryAt=age+ri(s,3,7);if(x)return present(s,x,'ev',{tag:'marry'});}
 const sp=castOf(s,'sp')[0];if(sp&&!nm&&s.kidAt!=null&&s.year>=s.kidAt){const ma=s.g==='f'?age:span(sp.by,s.year),n=castOf(s,'kid').length;if(ma<=43&&ma>=17&&n<6&&rnd(s)<(n?.75-.13*n:.88)){const x=(s.births||0)<2&&pickSlot(s,'birth',{});s.births=(s.births||0)+1;if(x)return present(s,x,'ev',{tag:'birth'});const p=birth(s,null,1);s.feed.push({k:'fam',t:'家裡又添了一個'+(p.g==='f'?'女兒':'兒子')+'，取名'+p.n+'。'});}else s.kidAt=addY(s.year,ri(s,2,4));}
 // 病
 if(s.hp<34&&(!s.illY||span(s.illY,s.year)>=5)&&rnd(s)<.6){const x=pickSlot(s,'ill',{});if(x){s.illY=s.year;return present(s,x,'ev',{tag:'ill'});}}
 // 老
 if(age>=s.oldAt&&(s.oldN||0)<4){const x=pickSlot(s,'old',{});s.oldAt=age+ri(s,3,5);if(x){s.oldN=(s.oldN||0)+1;return present(s,x,'ev',{tag:'old'});}}
 // 只有這幾年才有的事
 const tn=active(s).length;
 {const T=DB.evs.filter(x=>timed(x)&&!x.echo&&evW(s,x)&&fits(s,x)),TA=tn?[]:DB.arcs.filter(a=>timed(a)&&!a.rare&&arcOK(s,a));
  if(TA.length&&rnd(s)<.8){const a=wpick(s,TA,a=>arcW(s,a));if(a&&rnd(s)<Math.max(.12,nov(s,a.id)))return presentNode(s,startArc(s,a));}
  if(T.length&&rnd(s)<.55){const x=wpick(s,T,x=>evW(s,x));if(x&&rnd(s)<Math.max(.1,nov(s,x.id)))return present(s,x,'ev',{tag:'hist'});}}
 // 故事線
 const maxA=6;const bw=s.baw&&!s.seen[s.baw]&&startY(s,DB.arc[s.baw])-s.year<4;if(!bw&&!tn&&s.arcs.length<3&&s.turn>=(s.arcRest||0)&&s.arcN<maxA+(s.kArc?1:0)&&age<s.span-3){const soon=s.hook&&DB.arc[s.hook]&&startY(s,DB.arc[s.hook])-s.year<=3;const a=(soon||(s.arcG||0)>=3)?null:pickArc(s);if(a&&!a.era0)s.arcG=(s.arcG||0)+1;if(a&&rnd(s)<Math.max(.25,nov(s,a.id)))return presentNode(s,startArc(s,a));s.arcRest=s.turn+1;}
 if(tn&&rnd(s)<.6)return null; // 故事進行中，日常少一點
 if(mode(s)==='fun'&&(s.echoN||0)<2&&rnd(s)<.06){const e=echo(s);if(e)return e;}
 const T=DB.evs.filter(x=>!x.echo&&!(x.roles&&x.roles.length===1&&x.roles[0]==='child')&&evW(s,x)&&fits(s,x));
 const x=T.length?wpick(s,T,x=>evW(s,x)):null;return x?present(s,x,'ev'):null;}
function echo(s){if(!s.pv||!s.pv.length)return null;const P=s.pv.filter(p=>p.dy<addY(s.year,-12)&&span(p.dy,s.year)<=650&&p.deeds.length);if(!P.length)return null;const L=DB.evs.filter(x=>x.echo&&seenW(s,x)&&fits(s,x)&&nov(s,x.id));if(!L.length)return null;const p=wpick(s,P,p=>(p.reg===s.reg?6:1)*(span(p.dy,s.year)<250?3:1)),x=wpick(s,L,x=>nov(s,x.id));s.echoN=(s.echoN||0)+1;const pv={n:p.n,ago:span(p.dy,s.year),deed:p.deeds[Math.floor(rnd(s)*p.deeds.length)],role:p.ti,pl:p.pl};return present(s,x,'ev',{tag:'echo',pv,from:{pv:p.n,ago:pv.ago}});}
function advance(s){
 const child=s.role==='child';let dt=child?(s.age<4?2:ri(s,1,2)):s.age>=60?ri(s,1,3):wpick(s,[1,2,3],x=>x===1?5:x===2?4:1.6);
 if(s.ba)dt=s.ba.st<3?1:s.ba.st===3?ri(s,1,2):ri(s,1,4);
 if(s.arcs.length)dt=Math.min(dt,Math.max(1,Math.min(...s.arcs.map(A=>A.due))-s.year));
 if(child)dt=Math.min(dt,Math.max(1,s.forkAt-s.age));
 const feed=[];
 if(s.lock){const e=(DB.renEv[s.ren]||[])[s.rv],y=e?e.ren[1]:DB.ren[s.ren].d;dt=Math.min(dt,Math.max(1,y-s.year));}
 for(let i=0;i<dt;i++){tick(s,feed);if(s.q.length||s.hp<=0)break;if(s.due.some(d=>d.y<=s.year))break;
  if(i<dt-1&&!child){const h=DB.evs.some(x=>timed(x)&&!s.seen[x.id]&&fits(s,x)&&nov(s,x.id)>.1)||(s.hook&&s.year>=startY(s,DB.arc[s.hook])-1)||(!active(s).length&&DB.arcs.some(a=>timed(a)&&!a.rare&&arcOK(s,a)&&nov(s,a.id)>.1));if(h)break;}}
 s.feed.push(...feed);if(s.feed.length>4&&!s.ba)s.feed=s.feed.slice(-4);}
G.defRole=s=>({farm:'farmer',craft:'artisan',trade:'merchant',gentry:s.g==='m'?'scholar':'lady',noble:s.g==='m'?'official':'lady',low:'servant',mil:s.g==='m'?'soldier':'farmer',nomad:'herder'})[s.cls];
function endArc(s,A,quiet){s.arcs=s.arcs.filter(x=>x!==A);s.arcDone.push(A.id);s.arcRest=s.turn+ri(s,0,2);}
// 女子不走的門路：從軍應募、為吏、應舉做官（故事線裡另有安排的除外）
const manOnly=q=>[q.y,q.n].some(o=>o&&o.e&&['soldier','clerk','official','scholar'].includes(o.e.role));
// ---------- 給畫面看的內容 ----------
G.scene=function(s){const c=s.cur;if(!c)return null;const ctx=c.ctx;
 if(c.t==='ba')return G.BA.scene(s);
 if(c.t==='end')return{end:1};
 if(c.t==='promo'){const L=G.ladder(s),n=L[Math.min(s.rank+1,L.length-1)],P=G.PROMO[c.v];return{title:'升為'+n[0],text:n[1]||'你的名字被寫在簿子的上一欄。',ch:P.map((x,i)=>({i,l:x.l})),sc:{soldier:'camp day',official:'court day',monk:'temple dawn',palace:'palace day',outlaw:'mount dusk'}[s.role]||'city day',tag:'promo'};}
 let x,n,arc=null;if(c.t==='arc'){arc=DB.arc[c.id];n=arc.N[c.node];x=arc;}else{x=DB.ev[c.id];n={t:x.t,c:x.c};}
 ctx.need=(x.if||[]).flat().filter(t=>t[1]==='now').map(t=>t[3]);
 const ch=[];n.c.forEach((q,i)=>{if(!cond(s,q.if,ctx.L,ctx)||(s.g==='f'&&c.t!=='arc'&&!/^ba_/.test(x.slot||'')&&manOnly(q)))return;const o={i,l:fill(s,q.l,ctx)};if((q.if||[]).some(z=>z.length===1&&z[0][1]==='fun'&&!z[0][0])&&[q.y,q.n].some(z=>z&&z.e&&(z.e.alt||z.e.guo)||z&&z.to&&n&&arc&&arc.N[z.to]&&arc.N[z.to].fun))o.alt=1;if([q.y,q.n].some(z=>z&&z.e&&z.e.ba&&z.e.ba.some(b=>/start|khan|emp/.test(b))))o.go=[q.y,q.n].some(z=>z&&z.e&&z.e.ba&&z.e.ba.includes('emp'))?'稱帝':[q.y,q.n].some(z=>z&&z.e&&z.e.ba&&z.e.ba.includes('khan'))?'稱汗':'起兵';if(q.k){o.k=q.k;o.d=q.d;o.p=G.prob(s,q);}ch.push(o);});
 if(!ch.length)n.c.forEach((q,i)=>{if(!q.k&&!ch.length)ch.push({i,l:fill(s,q.l,ctx)});});
 if(!ch.length)ch.push({i:0,l:fill(s,n.c[0].l,ctx),k:n.c[0].k,d:n.c[0].d,p:n.c[0].k?G.prob(s,n.c[0]):null});
 const fa=x.fact?DB.fact[x.fact]:null;
 return{title:fill(s,x.n,ctx),text:fill(s,n.t,ctx),ch,sc:n.s||x.scene||'',arc:arc?arc.n:null,node:c.node,rare:x.rare?1:0,tag:c.tag,from:c.from,kind:fa?fa.k:null,fact:x.fact||null,id:c.id,alt:s.alt?s.alt[s.alt.length-1][1]:null};};
G.prob=function(s,q){let p=.58+(s.st[q.k]-q.d)*.1;p+=s.tal.reduce((a,id)=>a+((G.TAL[id].e&&G.TAL[id].e.chk&&G.TAL[id].e.chk[q.k])||0),0)*.1;if(s.hp<25&&q.k==='phy')p-=.1;if(s.ba)p+=G.BA.prob(s);return clamp(p,.08,.96);};
G.odds=p=>p>=.88?'十拿九穩':p>=.7?'頗有把握':p>=.52?'過半勝算':p>=.36?'勝負難料':p>=.2?'凶多吉少':'九死一生';
// 選擇
G.choose=function(s,i,txt){if(s.cur.t==='ba')return G.BA.choose(s,i,txt);const c=s.cur,ctx=c.ctx,out={d:{},rel:[],notes:[],ok:null};
 if(c.t==='promo'){s.rank++;s.rankY=s.year;const P=G.PROMO[c.v][i];applyEff(s,P.e,ctx,out);out.notes.unshift('升為 '+G.title(s));log(s,'role','升為'+G.title(s));out.t=P.t;c.done=1;s.last={i,out};return out;}
 let x,q,A=null;if(c.t==='arc'){x=DB.arc[c.id];A=s.arcs.find(a=>a.id===c.id);q=x.N[c.node].c[i];}else{x=DB.ev[c.id];q=x.c[i];}
 let o=q.y;if(q.k){out.ok=rnd(s)<G.prob(s,q);if(!out.ok)o=q.n;out.k=q.k;}
 const C=A||ctx;if(/^ba_/.test(x.slot||''))C.fok=1;if(x.fact&&(!A||c.node===x.first))getFact(s,x.fact,out);
 const sceneLbl=fill(s,q.l,C);
 // 先寫文字（用套用效果前的人），再套用效果
 let t=fill(s,o.t,C);
 log(s,'ev',fill(s,x.n,C),{c:sceneLbl,r:t,ok:out.ok,rare:x.rare?1:0,tag:c.tag});
 applyEff(s,o.e||{},C,out);out.t=t;
 if(A){if(o.to&&!s.dieEnd){const n=x.N[o.to];A.node=o.to;A.n=(A.n||0)+1;A.due=n.y!=null?n.y:n.g?addY(s.year,ri(s,n.g[0],n.g[1])):addY(s.year,ri(s,1,2));}else endArc(s,A);}
 if(c.tag==='fork'&&s.role==='child')setRole(s,G.defRole(s),out);
 if(c.tag==='exam'&&s.role==='official')log(s,'role','踏上仕途');
 if(c.tag==='quit'&&s.role==='scholar'&&!/再考/.test(sceneLbl))s.f.teach=1;
 if(c.tag==='turn'&&s.hook){const g=hookGap(s,DB.arc[s.hook]);const was=x.slot==='call'?g&&g.reg:g&&g.role;if(!g||was){(s.hookNo=s.hookNo||{})[s.hook]=1;s.hook=null;}}
 c.done=1;s.last={i,out};return out;};
// ---------- 收場 ----------
function endScore(s,e,h){let n=0;const ctx={end:1,bind:{}};if(e.mode&&e.mode!==mode(s))return 0;
 if(e.era&&!e.era.includes(G.eraS(s)))return 0;if(e.era0&&e.era0!==G.eraS(s)&&e.era0!==s.era)return 0;if(e.years&&!e.years.some(y=>s.year>=y[0]&&s.year<=y[1]))return 0;if(e.roles&&!e.roles.includes(s.role==='elder'?s.main:s.role))return 0;if(e.g&&e.g!==s.g)return 0;if(e.age&&(s.age<e.age[0]||s.age>e.age[1]))return 0;if(e.region&&!e.region.includes(s.reg))return 0;if(e.cls&&!e.cls.includes(s.cls))return 0;
 if(e.h){if(!e.h.includes(h))return 0;n+=1.5;}if(!cond(s,e.if,null,ctx))return 0;(e.if||[]).forEach(o=>n+=o.length>1?.7:/^(age|wealth)$/.test(o[0][1])?.8:1);if(e.era0||e.years||e.era)n+=.8;return n+.2;}
function finish(s,id,h){let E=id;s.over=1;s.dcause=id?'end':h;if(E&&s.ren&&!DB.end[E].who)E=null;if(!E&&s.ba){const L=DB.ends.filter(e=>e.roles&&e.roles.includes('lord')).map(e=>[e,endScore(s,e,h)]).filter(x=>x[1]>0);const q=(s.legacy||[]).filter(k=>DB.end[k]);if(q.length&&rnd(s)<.45)E=q[q.length-1];else if(L.length){const m=Math.max(...L.map(x=>x[1]));E=wpick(s,L,x=>Math.pow(1.8,x[1]-m)*nov(s,'$'+x[0].id))[0].id;}}if(!E&&s.ren){if(!s.alt)E=DB.ren[s.ren].end;else{const q=(s.legacy||[]).filter(k=>DB.end[k]&&DB.end[k].who);if(q.length)E=q[q.length-1];}}
 const top=s.role!=='elder'&&s.rank>=3||(s.roles||[]).length>3;if(!E&&s.legacy&&s.legacy.length&&rnd(s)<(top?.5:.72)){const N=s.legacy.filter(k=>!s.nov['$'+k]),C=N.length?N:s.legacy;E=C[Math.floor(Math.max(rnd(s),rnd(s))*C.length)];}
 if(!E){const L=DB.ends.filter(e=>!(e.roles&&e.roles.length===1&&e.roles[0]==='lord')).map(e=>[e,endScore(s,e,h)]).filter(x=>x[1]>0);if(L.length){const m=Math.max(...L.map(x=>x[1]));const e=wpick(s,L,x=>Math.pow(2.1,x[1]-m)*nov(s,'$'+x[0].id)*(/_any/.test(x[0].id)?.08:x[0].id==='cm2_e_good'?.35:1));E=e[0].id;}else E='cm4_any';}
 s.end=E;s.dy=s.year;s.cur={t:'end',id:E,ctx:{L:{},bind:{},ppl:{}}};log(s,'end',s.leg&&DB.legend[s.leg].til===s.dy?'這一卷寫到這裡':'卒，年'+G.cn(Math.max(1,G.sui(s))));return s.cur;}
G.CAUSEN={old:'壽終',sick:'病故',war:'死於兵亂',hunger:'死於饑荒',law:'死於刑獄',water:'死於水患',travel:'死於道路',birth:'死於產褥',end:'卒'};
// ---------- 列傳：把一生寫成方志裡的一段 ----------
G.bio=function(s){const P=[],L=DB.legend[s.leg];const g=G.guoS(s,s.by,s.reg0);const w=s.leg?'':G.CLSN[s.cls];
 const age=Math.max(1,G.sui(s));const ti=s.lti?s.lti:s.leg?L.ti:s.role==='child'?'未成年':G.title(s);
 let a=s.name+'，'+s.pl0+'人。'+(G.nianS(s,s.by,s.reg0)?G.nianS(s,s.by,s.reg0)+'生':G.fmtY(s.by)+'生')+(w?'，出身'+w:'')+'。';P.push(a);
 const R=(s.roles||[]).map(r=>r[1]).filter((x,i,a)=>a.indexOf(x)===i&&x!==ti);if(!s.leg){if(R.length)P.push('先後是'+R.slice(-4).join('、')+'，最後是'+ti+'。');else if(s.role!=='child')P.push('這一生的身分是'+ti+'。');}
 const mv=s.track.length>1?s.track.slice(-1)[0]:null;if(mv&&mv[1]!==s.reg0)P.push('晚居'+mv[2]+'。');
 const M=s.marks.slice();let pick=[];if(M.length<=5)pick=M;else{const step=M.length/5;for(let i=0;i<5;i++)pick.push(M[Math.floor(i*step+step/2)]);}
 pick.forEach(([y,t],i)=>{const n=G.nianS(s,y,s.reg);P.push((i%2===0&&n?n.replace(/^(.*?)(元|[〇一二三四五六七八九十百]+)(年|載)$/,'$1$2$3')+'，':'')+t+'。');});
 const sp=s.cast.filter(p=>p.k==='sp'),kid=s.cast.filter(p=>p.k==='kid');
 if(!s.leg){if(sp.length)P.push((s.g==='m'?'娶':'適')+sp[sp.length-1].n+(kid.length?'，有子女'+G.cn(kid.length)+'人':'，無子女')+'。');else if(s.age>=30&&!['monk','taoist','palace'].includes(s.main)&&!s.f.nowed&&!s.cast.some(p=>p.k==='ex'))P.push('終身未婚。');}
 if(L&&L.til&&s.dy===L.til)P.push(WI[s.leg]&&WI[s.leg].d===L.til?'此後下落，史書沒有寫明。':G.fmtY(s.dy)+'以後的事，這一卷沒有寫。');else P.push((G.nianS(s,s.dy,s.reg)||G.fmtY(s.dy))+(s.dcause==='end'?'卒':G.CAUSEN[s.dcause]||'卒')+'，年'+G.cn(age)+'。');
 if(G.BA&&(s.ba||s.bao)){const t=G.BA.epiT(s);if(t)P.push(t);}
 if(s.alt)P.push('以上與史書所載不同。');
 return P;};
// 史實對照
G.SRCN={史:'正史',野:'野史',傳:'傳說',疑:'有爭議',物:'出土',補:'遊戲補寫'};
G.srcOf=function(s){const id=s.leg||s.ren;if(id&&DB.src[id])return DB.src[id];const o=[];s.facts.forEach(f=>{const x=DB.fact[f];if(x)o.push([{正史:'史',野史:'野',傳說:'傳'}[x.k]||'制',x.n+'：'+x.t,x.s]);});const H=[...new Set(s.log.filter(l=>l.k==='news'&&l.here).map(l=>l.h))].map(h=>DB.hist.find(x=>x.id===h)).filter(Boolean);H.forEach(h=>o.push(['史',h.n+'：'+h.t,h.s]));o.push(['補',s.name+'這個人，還有身邊有名有姓的親友，都是虛構的；日子怎麼過，照那個年代的制度和風俗寫。','']);return o;};G.SRCN.制='制度風俗';
// ---------- 寫回輪迴紀錄 ----------
G.commit=function(M,s){M.lives=(M.lives||0)+1;const n=M.lives;M.seen=M.seen||{};Object.keys(s.seen).forEach(k=>M.seen[k]=n);M.seen['$'+s.end]=n;for(const k in M.seen)if(n-M.seen[k]>14)delete M.seen[k];
 M.ends=M.ends||{};const isNew=!M.ends[s.end];M.ends[s.end]=(M.ends[s.end]||0)+1;M.facts=M.facts||{};const nf=[];s.facts.forEach(f=>{if(!M.facts[f]){M.facts[f]=n;nf.push(f);}});M.items=M.items||{};s.items.forEach(i=>M.items[i]=1);
 {const w=s.leg||s.ren;if(w){M.leg=M.leg||{};M.leg[w]=(M.leg[w]||0)+1;}}
 M.past=M.past||[];const ti=s.lti?s.lti:s.leg?DB.legend[s.leg].ti:s.role==='child'?'孩子':G.title(s);const D=s.marks.map(m=>m[1]).filter(t=>[...t].length<=30);
 M.past.push({n:s.name,g:s.g,by:s.by,dy:s.dy,era:s.leg?G.eraNear(s.by):s.era,reg:s.reg,pl:s.pl,ti,end:s.end,en:DB.end[s.end].n,age:G.sui(s),cls:s.cls,leg:s.leg||s.ren||0,alt:s.alt?1:undefined,deeds:D.slice(-6),life:n});if(M.past.length>60)M.past.shift();
 return{isNew,nf};};
})(typeof module!=='undefined'?(module.exports=require('./names.js')):window.G);

