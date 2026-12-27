// 爭天下：娛樂模式裡，平民起兵、割據、稱王、稱帝、治國、傳位。狀態放在 s.ba，純 JSON。
(function(G){
const BA=G.BA={},DB=G.DB,rnd=G.rnd,span=G.span,addY=G.addY;
const ri=(s,a,b)=>a+Math.floor(rnd(s)*(b-a+1)),pick=(s,L)=>L[Math.floor(rnd(s)*L.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const RG='guanzhong heluo hebei hedong shandong jianghuai jiangnan jinghu bashu lingnan minyue longyou xiyu saibei liaodong'.split(' ');
BA.ADJ={guanzhong:'heluo hedong bashu longyou jinghu saibei',heluo:'guanzhong hebei hedong shandong jianghuai jinghu',hebei:'heluo hedong shandong saibei liaodong',hedong:'guanzhong heluo hebei saibei',shandong:'heluo hebei jianghuai',jianghuai:'heluo shandong jiangnan jinghu',jiangnan:'jianghuai jinghu minyue',jinghu:'heluo guanzhong jianghuai jiangnan bashu lingnan',bashu:'guanzhong jinghu longyou',lingnan:'jinghu minyue',minyue:'jiangnan lingnan',longyou:'guanzhong bashu saibei xiyu',xiyu:'longyou',saibei:'guanzhong hedong hebei longyou liaodong',liaodong:'hebei saibei'};
for(const k in BA.ADJ)BA.ADJ[k]=BA.ADJ[k].split(' ');
BA.VN={bing:'兵力',liang:'糧草',xin:'民心',shi:'人才'};
BA.STN=['','起兵','割據','稱帝','一統'];
// 可以爭天下的年代：[代號, 名稱, 起訖, 時代, 一句話]
BA.WIN=[['qin','秦末',[-209,-202],'qin','戍卒誤了期限，六國的舊旗一面一面重新掛起來。'],['xin','新莽末年',[17,36],'xin','黃河改道，田裡沒有收成，有人把眉毛塗成紅色。'],['sg','東漢末年',[184,219],'sg','頭上裹黃巾的人說，天要換了。'],['jin','永嘉之亂',[304,352],'nb','洛陽的王爺們打了十幾年，胡漢都有人自己立國。'],['liang','六鎮與侯景',[523,557],'nb','北邊的鎮兵吃不到糧，南邊的皇帝又出了家。'],['sui','隋末',[611,624],'tang','三次打遼東，一次比一次多人躲進山裡。'],['tang','唐末五代',[875,959],'wd','鹽價太高，販私鹽的人先有了刀。'],['song','靖康前後',[1120,1141],'song','花石綱的船過處拆屋毀橋，北邊的馬隊也快到了。'],['yuan','元末',[1351,1367],'yuan','十幾萬人挖黃河，挖出一個只有一隻眼睛的石人。'],['ming','明末',[1628,1661],'ming','陝西三年沒有下雨，驛站也裁了人。'],['qing','清末',[1851,1864],'qing','山裡的教書先生說，天父派他下凡。']];
// 史書上真的在那裡的人：[起年, 迄年, 名字, 旗號, 強弱, 地區]
const F=`-209 -208 陳勝 張楚 32 jianghuai
-208 -208 項梁 楚 45 jiangnan jianghuai
-208 -207 章邯 秦 62 heluo guanzhong
-207 -202 項羽 楚 72 jianghuai jiangnan
-206 -203 田橫 齊 42 shandong
-206 -195 劉邦 漢 64 guanzhong bashu
-205 -195 劉邦 漢 66 heluo
-206 -205 魏豹 魏 36 hedong
-206 -204 陳餘 趙 40 hebei
-204 -202 韓信 漢 64 hebei hedong
-206 -202 吳芮 衡山 34 jinghu
-206 -202 臧荼 燕 36 liaodong
-206 -137 趙佗 南越 44 lingnan
-209 -180 無諸 閩越 30 minyue
-209 -174 冒頓 匈奴 78 saibei
18 24 樊崇 赤眉 48 shandong
25 26 樊崇 赤眉 50 guanzhong
17 22 王匡 綠林 40 jinghu
23 24 劉玄 更始 45 guanzhong heluo
23 24 王郎 趙 35 hebei
24 57 劉秀 漢 64 hebei hedong
25 57 劉秀 漢 66 heluo
23 36 公孫述 成 52 bashu
23 33 隗囂 西州 44 longyou
27 29 張步 齊 40 shandong
23 30 李憲 淮南 34 jianghuai
23 29 秦豐 楚黎 34 jinghu
25 40 盧芳 盧芳 42 saibei
184 184 張角 黃巾 45 hebei
189 192 董卓 董卓 64 guanzhong heluo
193 198 李傕 李傕 48 guanzhong
191 199 公孫瓚 公孫瓚 44 liaodong
191 202 袁紹 袁紹 62 hebei hedong
193 199 袁術 仲 44 jianghuai
188 194 劉焉 劉焉 42 bashu
195 214 劉璋 劉璋 40 bashu
190 208 劉表 劉表 50 jinghu
192 198 呂布 呂布 46 shandong
196 220 曹操 曹操 70 heluo
199 220 曹操 曹操 70 guanzhong shandong
203 220 曹操 曹操 72 hebei hedong jianghuai
195 200 孫策 孫策 48 jiangnan
201 252 孫權 吳 62 jiangnan minyue
211 252 孫權 吳 58 lingnan
192 214 韓遂 韓遂 42 longyou
209 213 劉備 劉備 50 jinghu
214 222 劉備 漢 58 bashu
219 252 孫權 吳 60 jinghu
223 234 諸葛亮 漢 62 bashu
204 221 公孫康 公孫康 40 liaodong
228 238 公孫淵 燕 42 liaodong
304 310 劉淵 漢 56 hedong
304 334 李雄 成 48 bashu
311 318 石勒 石勒 58 hebei
319 333 石勒 後趙 68 hebei shandong hedong
318 329 劉曜 前趙 60 guanzhong heluo
313 321 祖逖 晉 50 heluo
301 314 張軌 涼州 42 longyou
324 346 張駿 涼州 44 longyou
334 349 石虎 後趙 70 hebei heluo guanzhong shandong hedong
345 373 桓溫 晉 60 jinghu
350 352 冉閔 魏 45 hebei
352 360 慕容儁 燕 62 hebei shandong liaodong
351 355 苻健 秦 56 guanzhong
524 525 破六韓拔陵 真王 44 saibei
526 528 葛榮 齊 52 hebei
528 530 爾朱榮 爾朱 68 hedong heluo
531 547 高歡 高歡 68 hedong hebei heluo shandong
534 556 宇文泰 宇文泰 62 guanzhong longyou
548 552 侯景 侯景 56 jiangnan jianghuai
552 554 蕭繹 梁 48 jinghu
550 559 高洋 齊 70 hebei hedong heluo shandong
557 559 陳霸先 陳 56 jiangnan
617 621 竇建德 夏 54 hebei
616 618 李密 魏 60 heluo
618 621 王世充 鄭 54 heluo
617 626 李淵 唐 64 guanzhong hedong bashu
617 620 劉武周 定楊 48 saibei
617 621 蕭銑 梁 46 jinghu
613 624 杜伏威 杜伏威 46 jianghuai
619 621 李子通 吳 42 jiangnan
617 618 薛舉 秦 50 longyou
619 619 李軌 涼 40 longyou
621 628 梁師都 梁 40 saibei
617 622 林士弘 楚 36 lingnan
618 624 高開道 燕 36 liaodong
875 878 王仙芝 草軍 42 shandong
878 879 黃巢 黃巢 54 lingnan
880 883 黃巢 齊 62 guanzhong
883 906 朱溫 朱溫 64 heluo shandong
907 912 朱溫 梁 68 heluo shandong
883 907 李克用 晉 60 hedong
908 926 李存勗 晉 68 hedong hebei
892 905 楊行密 吳 54 jianghuai
887 932 錢鏐 吳越 48 jiangnan
891 918 王建 蜀 52 bashu
887 924 李茂貞 岐 50 guanzhong
896 930 馬殷 楚 44 jinghu
898 925 王審知 閩 42 minyue
911 942 劉龑 漢 44 lingnan
895 907 劉仁恭 盧龍 46 hebei
907 926 耶律阿保機 契丹 66 saibei liaodong
927 947 耶律德光 契丹 70 saibei liaodong
936 942 石敬瑭 晉 58 heluo hebei shandong
937 943 李昪 唐 54 jianghuai jiangnan
943 961 李璟 唐 50 jianghuai
934 965 孟昶 蜀 48 bashu
951 954 郭威 周 62 heluo shandong hebei
954 959 柴榮 周 70 heluo shandong hebei guanzhong
951 954 劉崇 漢 48 hedong
958 971 劉鋹 漢 38 lingnan
1115 1123 完顏阿骨打 金 72 liaodong saibei
1120 1121 方臘 聖公 44 jiangnan
1127 1141 兀朮 金 72 hebei hedong
1127 1129 兀朮 金 70 heluo shandong
1130 1137 劉豫 齊 46 heluo shandong
1138 1141 兀朮 金 70 heluo shandong
1130 1135 楊么 大聖天王 42 jinghu
1135 1140 岳飛 宋 70 jinghu
1130 1141 韓世忠 宋 60 jianghuai
1131 1139 吳玠 宋 58 bashu
1351 1363 劉福通 宋 48 heluo
1351 1360 徐壽輝 天完 46 jinghu
1360 1363 陳友諒 漢 62 jinghu
1353 1367 張士誠 張士誠 52 jiangnan
1355 1367 朱元璋 朱元璋 60 jianghuai
1348 1367 方國珍 方國珍 40 minyue
1357 1366 明玉珍 夏 46 bashu
1355 1362 察罕帖木兒 元 58 hedong
1362 1368 擴廓帖木兒 元 60 hedong
1357 1368 李思齊 元 46 guanzhong
1362 1368 何真 何真 38 lingnan
1628 1636 高迎祥 闖王 46 guanzhong
1636 1642 李自成 闖王 54 guanzhong
1643 1645 李自成 順 64 guanzhong heluo hedong
1630 1643 張獻忠 張獻忠 50 jinghu
1644 1646 張獻忠 西 54 bashu
1626 1643 皇太極 清 72 liaodong saibei
1644 1650 多爾袞 清 78 liaodong saibei hebei shandong
1644 1645 史可法 明 42 jianghuai
1628 1646 鄭芝龍 鄭芝龍 46 minyue
1650 1661 鄭成功 明 52 minyue
1652 1661 李定國 明 54 lingnan
1673 1678 吳三桂 周 62 jinghu
1851 1852 洪秀全 太平 50 lingnan
1853 1864 洪秀全 太平 60 jiangnan
1853 1864 曾國藩 清 60 jinghu
1853 1863 張洛行 捻軍 44 jianghuai
1862 1863 石達開 太平 46 bashu`.split('\n').map(l=>{const a=l.split(' ');return{y:[+a[0],+a[1]],n:a[2],u:a[3],s:+a[4],r:a.slice(5)};});
BA.FOES=F;
// 不從造反開始的路
BA.WAY=[['txe_wei_gate','權臣','三國魏','高平陵那天早上，洛陽的城門聽誰的。'],['txe_song_hat','權臣','南朝宋','皇帝會縫帽子，也會半夜闖進別人家。'],['txe_zhou_flag','權臣','五代','軍營裡有人在裁一塊黃布。'],['txe_wei_nurse','宮女','北魏','宮裡的皇子一個一個活不下來，這一個交給你抱。'],['txe_ming_book','宮女','明','皇帝在土堡給人抓走了，帳本還在你手上。'],['txe_bei_pin','可汗','鮮卑','牛川的草長好了，各部的車子圍成一圈。'],['txe_khi_salt','可汗','契丹','八個部落輪流做可汗，鹽池卻只有一座。'],['txe_meng_brand','可汗','蒙古','烙鐵上的印子，比名字更認得馬。'],['txe_sea_raft','海外','明初','舊港的屋子浮在水上，水漲屋就高。'],['txe_sea_gold','海外','清','婆羅洲的金礦，一個人投一票。']];
// 官軍有多穩：太平年代起兵幾乎打不贏
const GOV=[[-280,-222,64],[-221,-210,84],[-209,-207,42],[-206,-203,42],[-202,-180,72],[-179,16,88],[17,24,44],[25,36,60],[37,183,86],[184,188,60],[189,219,48],[220,279,68],[280,300,80],[301,352,48],[353,383,62],[384,439,52],[440,522,74],[523,534,46],[535,580,62],[581,610,88],[611,617,48],[618,623,46],[624,754,92],[755,763,62],[764,873,78],[874,884,52],[885,906,42],[907,959,48],[960,978,72],[979,1119,86],[1120,1126,66],[1127,1141,54],[1142,1205,76],[1206,1279,64],[1280,1340,80],[1341,1367,46],[1368,1400,86],[1401,1627,84],[1628,1643,52],[1644,1661,58],[1662,1795,90],[1796,1850,76],[1851,1864,56],[1865,1911,74]];
BA.gov=y=>{const g=GOV.find(g=>y>=g[0]&&y<=g[1]);return g?g[2]:80;};
// 某地現在歸誰
BA.at=function(s,r){const b=s.ba,y=s.year;if(b&&b.land.includes(r))return null;const f=F.find(f=>y>=f.y[0]&&y<=f.y[1]&&f.r.includes(r)&&!(b&&b.dead.includes(f.n)));const u=f?f.u:G.guo(y,r);const k=f?f.n:'官軍'+u;const wk=b&&b.wk[k]||0;return{k,n:f?f.n:null,u,r,s:Math.max(12,((f?f.s:BA.gov(y))-wk)*(b&&!b.land.length?r===s.reg?.66:.8:1))};};
BA.foeN=f=>f.n||(f.u?(/^(匈奴|契丹|百越|閩越|南越)$/.test(f.u)?f.u+'的人馬':f.u+'軍'):'官軍');
BA.border=function(s){const b=s.ba,o=[];(b.land.length?b.land:[s.reg]).forEach(r=>BA.ADJ[r].concat(b.land.length?[]:[r]).forEach(q=>{if(!b.land.includes(q)&&!o.includes(q))o.push(q);}));if(!b.land.length&&!o.includes(s.reg))o.unshift(s.reg);return o.map(r=>BA.at(s,r)).filter(f=>f&&!(f.r==='xiyu')&&!(s.year<-110&&f.r==='longyou'));};
BA.core=y=>['guanzhong','heluo','hebei','hedong','shandong','jianghuai','jiangnan','jinghu','bashu'].concat(y>-110?['lingnan','minyue']:[]);
BA.all=s=>BA.core(s.year).every(r=>s.ba.land.includes(r));
// ---------- 進出 ----------
BA.start=function(s,out,e){if(s.ba||s.leg||G.mode(s)!=='fun')return;const R=e&&e.reg;s.ba={st:1,y:s.year,bing:16,liang:18,xin:42,shi:10,land:[],dead:[],wk:{},q:[],n:0,gu:'',nh:'',win:0,lose:0,seen:{}};s.arcs=s.arcs.filter(A=>s.cur&&s.cur.ctx===A);s.due=[];s.hook=null;const o=s.role;if(s.role!=='lord'){(s.roles=s.roles||[]).push([o,G.title(s),s.roleY]);s.role='lord';s.main='lord';s.roleY=s.year;s.rank=0;s.merit=0;}s.wealth=Math.max(s.wealth,45);BA.tiSet(s);out&&out.notes.push('從此你是 '+G.title(s));};
BA.stop=function(s,out){const b=s.ba;if(!b)return;b.end=s.year;s.bao=b;s.ba=null;s.lti=null;if((s.gx||[]).length)s.gx.push([s.year,null,'']);s.role=s.role==='lord'?'hermit':s.role;s.main=s.role;s.roleY=s.year;s.arcRest=s.turn+1;};
const TI1={qin:'楚地起兵的首領',han:'義軍渠帥',xin:'義軍渠帥',eh:'義軍渠帥',sui:'義軍首領',sg:'義軍渠帥',nb:'塢堡裡推出來的將軍',tang:'義軍首領',wd:'義軍首領',song:'義軍首領',yuan:'紅巾頭目',ming:'掌盤子的',qing:'起事的首領'};
BA.tiSet=function(s){const b=s.ba,f=s.g==='f';s.lti=b.st>=3?(b.gu?(b.gu.length>1?b.gu:'大'+b.gu):'')+(f?'女皇帝':'皇帝'):b.king&&b.gu?(b.king==='han'?'可汗':b.gu+'王'):b.land.length?G.REG[b.land[0]][0]+'之主':TI1[G.eraS(s)]||'義軍首領';};
BA.king=function(s,out){const b=s.ba;if(!b||b.king)return;b.king=1;s.f.ba_king=1;b.ky=s.year;b.q.unshift({k:'name',v:'king'});};
// 稱帝。沒有起過兵的人（權臣、太后）直接承接原來那個朝廷的地盤
BA.emp=function(s,out,e){if(G.mode(s)!=='fun'||s.leg)return;let b=s.ba;if(!b){const u=G.guoS(s,s.year,s.reg);const L=RG.filter(r=>G.guo(s.year,r)===u);BA.start(s,null);b=s.ba;b.bing=56;b.liang=52;b.xin=40;b.shi=40;b.land=L.length?L:[s.reg];b.palace=1;b.old=u;}if(b.st>=3)return;if(b.palace)s.f.ba_palace=1;if(!b.land.length)b.land.push(s.reg);b.st=3;s.f.ba_emp=1;b.ey=s.year;b.q=b.q.filter(q=>q.k!=='name');b.q.unshift(...[b.gu?null:{k:'name',v:'emp'},{k:'nian'},b.palace?null:{k:'cap'}].filter(Boolean));if(b.gu)BA.set(s);BA.tiSet(s);out&&out.notes.push('登基稱帝');};
BA.set=function(s){const b=s.ba;const nh=b.nh||(b.gu.length>1?b.gu:b.gu)+(b.st>=3?'皇帝':b.king==='han'?'可汗':'王');(s.gx=s.gx||[]).push([s.year,b.gu,nh]);};
BA.eff=function(s,e,ctx,out){const b0=s.ba;(e.ba||[]).forEach(k=>{if(k==='start')BA.start(s,out,e);else if(k==='king')BA.king(s,out);else if(k==='khan'){if(!s.ba)BA.start(s,null);const b=s.ba;if(b){b.king='han';b.ky=s.year;if(!b.land.includes(s.reg))b.land.push(s.reg);b.q.unshift({k:'name',v:'khan'});if(b.st<2)b.st=2;}}else if(k==='emp')BA.emp(s,out,e);else if(k==='end')BA.stop(s,out);else if(k==='gai'){if(s.ba&&s.ba.st>=3)s.ba.q.unshift({k:'nian',g:1});}else if(k==='heir'){if(s.ba){const K=G.castOf(s,'kid').sort((a,c)=>a.by-c.by);const p=(ctx.bind&&ctx.bind.kid!=null&&G.person(s,ctx.bind.kid))||K[0];if(p&&p.al){s.ba.heir=p.id;out.notes.push('立'+p.n+'為太子'.replace('太子',s.ba.st>=3?(p.g==='f'?'皇太女':'太子'):'世子'));}}}});
 const b=s.ba;if(!b)return;const D=(k,v)=>{const o=b[k];b[k]=cl(o+v,0,100);if(b[k]!==o)out.d[k]=(out.d[k]||0)+b[k]-o;};
 if(e.bd)for(const k in e.bd)D(k,e.bd[k]);
 if(e.foe&&b.tgt)b.wk[b.tgt.k]=(b.wk[b.tgt.k]||0)-e.foe;
 if(e.win)BA.won(s,out,D);if(e.lose)BA.lost(s,out,D);
 if(e.land>0){const L=BA.border(s).sort((x,y)=>x.s-y.s);if(L[0])BA.take(s,L[0],out);}
 if(e.land<0&&b.land.length>1){const L=b.land.filter(r=>r!==s.reg);const r=pick(s,L.length?L:b.land);b.land=b.land.filter(q=>q!==r);out.notes.push('失去 '+G.REG[r][0]);}
 if(b0||b)BA.tiSet(s);};
BA.take=function(s,f,out){const b=s.ba;if(b.land.includes(f.r))return;b.land.push(f.r);if(b.st===1)b.st=2;out.notes.push('得到 '+G.REG[f.r][0]);if(b.land.length===1){s.reg=f.r;G.placeAt(s);}};
BA.won=function(s,out,D){const b=s.ba,f=b.tgt;b.win++;b.tgt=null;if(!f)return;if(b.def){D('xin',4);D('bing',3);b.wk[f.k]=(b.wk[f.k]||0)+9;b.def=0;out.notes.push('守住了');return;}
 const first=!b.land.includes(f.r);BA.take(s,f,out);D('bing',ri(s,2,7));D('liang',ri(s,3,9));b.wk[f.k]=(b.wk[f.k]||0)+(f.n?16:10);
 if(f.n&&first&&!(b.al||{})[f.n]){(b.al=b.al||{})[f.n]=1;(s.alt=s.alt||[]).push([s.year,'史書上'+G.REG[f.r][0]+'不曾落到'+s.name+'手裡，那年在那裡的是'+f.n]);}
 // 傳檄而定
 let g=0;const more=(b.xin>=70?.5:b.xin>=52?.3:.1)+(b.land.length>=7?.4:b.land.length>=5?.15:0);while(g<3&&rnd(s)<more-g*.2){const L=BA.border(s).filter(q=>q.k===f.k||q.s<b.bing-4).sort((x,y)=>(y.k===f.k)-(x.k===f.k)||x.s-y.s);if(!L[0])break;BA.take(s,L[0],out);g++;}
 if(f.n&&!RG.some(r=>{const q=BA.at(s,r);return q&&q.n===f.n;}))b.dead.push(f.n);};
BA.lost=function(s,out,D){const b=s.ba,f=b.tgt;b.lose++;b.tgt=null;D('bing',-ri(s,9,15));D('xin',-4);if(b.def){b.def=0;if(b.land.length){const r=f&&f.v&&b.land.includes(f.v)?f.v:pick(s,b.land);if(b.land.length>1||b.st<3||b.bing<32||rnd(s)<.4){b.land=b.land.filter(q=>q!==r);out.notes.push('失去 '+G.REG[r][0]);if(s.reg===r&&b.land.length){s.reg=b.land[0];G.placeAt(s);}if(!b.land.length&&b.st===2)b.st=1;}}}};
// ---------- 每年 ----------
BA.tick=function(s){const b=s.ba;if(!b)return;const L=b.land.length;b.liang=cl(b.liang+Math.round(3+L*2.2+(b.xin-40)*.06-b.bing*.13),0,100);if(b.liang<=2){b.bing=cl(b.bing-ri(s,4,8),0,100);b.xin=cl(b.xin-4,0,100);s.feed.push({k:'ba',t:pick(s,['軍中斷糧，夜裡又有人翻牆走了。','糧官來報，倉裡只剩掃得起來的那一點。','鍋裡的水照得見人，營裡少了好幾個帳篷。'])});}else if(!L&&b.st===1&&BA.gov(s.year)>=66&&span(b.y,s.year)>2&&rnd(s)<.45){b.bing=cl(b.bing-ri(s,6,12),0,100);s.feed.push({k:'ba',t:pick(s,['官軍進山搜了三個月，你們一路換地方。','懸賞的告示貼到了村口，營裡少了一批人。','朝廷騰出手來，派了一個有本事的將軍，專門對付你們。','附近的縣都修好了城牆，買糧要多走兩天的路。'])});}else if(b.bing<34+L*5&&b.xin>45)b.bing=cl(b.bing+ri(s,1,3),0,100);if(b.xin>78)b.xin--;const cap=38+L*8;if(b.bing>cap)b.bing-=2;for(const k in b.wk){b.wk[k]=b.wk[k]>1?b.wk[k]*.8:0;}
 F.forEach(f=>{if(s.year>f.y[1]&&!b.dead.includes(f.n)&&!F.some(g=>g.n===f.n&&g.y[1]>=s.year))b.dead.push(f.n);});};
// ---------- 下一幕 ----------
const slot=(s,k)=>{const b=s.ba,T=b&&/^ba_(war|def)$/.test(k)&&b.tgt,ex=T?{reg:b.def?T.v||s.reg:T.r}:{};s.f.ba_strong=T&&(T.s>=54||!T.n)?1:0;if(k==='ba_doom')b.doom=s.year;let x=G.pickSlot(s,k,ex);if(!x&&!/rise|hold|reign|king|throne/.test(k)){const L=(DB.slot[k]||[]).filter(x=>G.fits(s,x,ex)).sort((a,b)=>(s.seen[a.id]||0)-(s.seen[b.id]||0));x=L[0];}return x?G.present(s,x,'ev',{tag:'ba'}):null;};
const scene=(s,o)=>{s.turn++;s.lastEv=s.year;s.cur=Object.assign({t:'ba',id:'ba_'+o.k,ctx:{L:{},bind:{},ppl:{},kept:{}},v:Math.floor(rnd(s)*1000)},o);return s.cur;};
BA.next=function(s){const b=s.ba;
 if(b.q.length){const q=b.q.shift();if(q.k==='war'){const x=slot(s,'ba_war');if(x)return x;b.tgt=null;return null;}if(q.k==='slot'){return slot(s,q.v);}return scene(s,q);}
 if(s.lastEv===s.year)return null;b.n++;
 if(b.bing<=(b.st>=3?3:0)||b.st===3&&!b.land.length){const x=slot(s,b.st>=3?'ba_doom':'ba_fall');if(x)return x;s.dieEnd='ba_e_fall';return null;}
 if(b.xin<=6&&(!b.mut||span(b.mut,s.year)>4)){b.mut=s.year;const x=slot(s,'ba_mutiny');if(x)return x;}
 if(s.hp<30&&(!s.illY||span(s.illY,s.year)>=5)){const x=slot(s,'ba_ill');if(x){s.illY=s.year;return x;}}
 const yr=span(b.y,s.year),L=b.land.length;
 if(b.st===2&&!b.king&&L>=2&&yr>=2&&!(b.kno>s.year)){b.kno=s.year+4;s.f.ba_ask=1;const x=slot(s,'ba_king');if(x)return x;}
 if(b.st===2&&(L>=5||L>=4&&b.king&&b.xin>=50||yr>=12&&L>=3)&&!(b.eno>s.year)){b.eno=s.year+3;s.f.ba_ask=1;const x=slot(s,'ba_throne');if(x)return x;}
 if(b.st===3&&BA.all(s)){b.st=4;b.uy=s.year;(s.alt=s.alt||[]).push([s.year,'史書上這一年的天下不姓'+(s.sur||[...s.name][0])]);BA.tiSet(s);if(b.win){const x=slot(s,'ba_unify');if(x)return x;}}
 // 有人打過來
 if(b.st<4&&b.n>2&&L){const T=BA.border(s).filter(f=>f.s>b.bing-6).sort((x,y)=>y.s-x.s);if(T.length&&rnd(s)<(b.st===3?.16:.2)+Math.max(0,(T[0].s-b.bing)*.003)){const f=T[Math.floor(rnd(s)*Math.min(2,T.length))];f.v=BA.ADJ[f.r].find(r=>b.land.includes(r));b.tgt=f;b.def=1;const x=slot(s,'ba_def');if(x)return x;b.tgt=null;b.def=0;}}
 if(b.st===4){return slot(s,'ba_reign');}
 const ev=b.st===1?'ba_rise':b.st===2?'ba_hold':'ba_reign';
 if(b.n%(b.st===3?3:2)===0||b.st===1&&!L&&b.n>3&&b.bing>22&&rnd(s)<.3){const x=slot(s,ev);if(x)return x;}
 const c=scene(s,{k:'council'});c.o=BA.opts(s);return c;};
// 軍議的選項：打誰、種田、招兵、求賢、安民
BA.opts=function(s){const b=s.ba,o=[],L=b.land.length;const T=BA.border(s).sort((x,y)=>x.s-y.s);const A=[];if(T[0])A.push(T[0]);const m=(!L&&T.find(f=>f.r===s.reg&&f!==T[0]))||T.slice(1).find(f=>f.k!==T[0].k&&f.n)||T[1];if(m)A.push(m);A.forEach(f=>o.push({a:'war',f}));
 const need=[['tun',b.liang],['mu',b.bing+8],['xian',b.shi+14],['an',b.xin]].sort((x,y)=>x[1]-y[1]).slice(0,3).map(x=>x[0]);if(b.bing<12)need.unshift('mu');[...new Set(need)].slice(0,3).forEach(a=>o.push({a}));if(b.st===2&&s.f.ba_ask){if(!b.king&&L>=2)o.splice(o.length-1,1,{a:'king'});else if(L>=4||b.king&&L>=3)o.splice(o.length-1,1,{a:'emp'});}return o;};
BA.pw=(s,f)=>{const b=s.ba;return cl((b.bing-f.s)*.009+(b.shi-34)*.002+(b.liang<8?-.12:0)-.05,-.46,.28);};
const say=f=>{const d=f;return d>=.12?'十拿九穩':d>=.02?'頗有把握':d>=-.1?'勝負難料':d>=-.24?'凶多吉少':'九死一生';};
const LV={bing:[[10,'幾百個人'],[22,'兩三千人'],[36,'一萬多人'],[52,'三四萬人'],[70,'十萬人'],[88,'二十幾萬人'],[101,'號稱百萬']],liang:[[6,'見了底'],[20,'撐不過這個冬天'],[40,'吃得到秋收'],[62,'夠用一年'],[101,'堆到了廊下']],xin:[[12,'百姓看見旗子就跑'],[30,'百姓關著門不出聲'],[50,'百姓還在看'],[70,'路上有人送水'],[101,'有人走幾百里來投']],shi:[[14,'能出主意的沒有幾個'],[34,'帳下有兩三個識字的'],[58,'文有人管糧，武有人帶兵'],[101,'能人多到要排座次']]};
const lv=(k,v)=>LV[k].find(x=>v<x[0])[1];BA.lv=lv;
// ---------- 軍議的文字（同一句一生不重複） ----------
BA.TXT={open:['油燈撥亮了，地圖用四塊石頭壓著。','雨下了三天，正好坐下來算一算。','幾個帶兵的蹲在門口吃飯，碗一放就吵起來。','天還沒亮，探馬回來了，靴子上都是泥。','營裡剛殺了一頭瘦牛，人人有份，趁大家高興把話說開。','帳外在操練，喊聲一陣一陣的。','管糧的把算籌排了一地，誰也不敢踩。','你把舊地圖上的地名又問了一遍，有兩個連本地人都沒聽過。','今年的燕子來得早，營門上築了一個巢，你不許人碰。','有人送來一筐剛摘的瓜，大家邊吃邊說。','夜裡有流星，占卜的說吉，你叫他先說糧。','兩個將領為了誰走前面拍了桌子，你讓他們坐到你左右兩邊。'],
 tun:['你自己先下田，扶了一天的犁。將士們不好意思站著，袖子一捲，也跟著下去了。','開了七百頃荒地，頭一年的麥子稀稀落落，總算是自己種的。','修了一條老渠，水流過來那天，附近的人都跑出來看。','規定打仗的月份打仗，種田的月份種田，逃兵少了一半。','徵來的耕牛給每一頭都登了記，老人說這輩子頭一次看見官家還牛。'],
 mu:['告示貼出去三天，來的多半是沒有飯吃的。你先讓他們吃飽，再問會什麼。','收編了兩股散兵，他們的頭目跟你對喝了一夜，天亮時交出了旗子。','你開了兵器庫，刀不夠，鋤頭也算。','附近的寨子送來兩百個年輕人，寨主站在路口一個一個點名，說回來時也要這個數。','發了三個月的餉，營門口排了長長的隊，糧官的臉色很難看。'],
 xian:['聽說山裡住著一個算得很準的人，你去了三趟。第三趟他在家，問你的第一句話是，打完了要做什麼。','從俘虜裡挑出一個管過倉的老吏。他說他不替反賊做事，你說那替吃飯的人做。他留了下來。','有個帳房先生自己來投，帶了三本別人家的帳，要你先看完再決定要不要他。','你把上座空著，誰出的主意好誰坐。一個月裡那個位子換了六個人。','一個逃出來的縣令來見你，衣服破得不成樣子，帽子還是正的。'],
 an:['開倉放了半個月的粥。你站在鍋邊看，稠的稀的都嘗一口。','免了今年的捐，燒借據那天，火堆旁邊很安靜，有人哭了一聲。','有個小校搶了人家一匹布，你在布主的門口辦了他。','把關在牢裡的人一個一個問過，放了一大半。','下令行軍不得踩青苗。隔天你的馬受了驚，衝進麥田，你照價賠了，讓全軍都看見。'],
 go:['旗子出了營門，後面的人看著前面人的腳跟走。','你留下老弱守家，把能打的都帶上了。','三更造飯，五更動身，沒有打鼓。']};
const uni=(s,k)=>{const b=s.ba,U=b.said=b.said||{},L=BA.TXT[k].map((_,i)=>i).filter(i=>!U[k+i]);const i=L.length?pick(s,L):Math.floor(rnd(s)*BA.TXT[k].length);U[k+i]=1;return BA.TXT[k][i];};
BA.scene=function(s){const c=s.cur,b=s.ba;
 if(c.k==='council'){if(!c.tx){const own=b.land.length?'你手裡有'+b.land.map(r=>G.REG[r][0]).join('、')+'。':'你還沒有一塊站得住的地方。';c.tx=uni(s,'open')+own+'兵有'+lv('bing',b.bing)+'，糧'+lv('liang',b.liang)+'，'+lv('xin',b.xin)+'，'+lv('shi',b.shi)+'。'+(b.nag?b.nag:'')+'接下來往哪裡走？';}
  const NM={tun:'屯田修渠，先把糧種出來',mu:'招兵買馬',xian:'到處找能用的人',an:'開倉、免捐、安撫百姓',king:'時候到了，稱王',emp:'召集文武，登基稱帝'};
  return{title:b.st>=3?'御前軍議':'軍議',text:c.tx,ch:c.o.map((o,i)=>o.a==='war'?{i,l:(b.land.length?'出兵'+G.REG[o.f.r][0]+'，打':o.f.r===s.reg?'在附近打一座城落腳，對付':'去'+G.REG[o.f.r][0]+'找落腳的地方，對付')+BA.foeN(o.f),ba:say(BA.pw(s,o.f)),lo:BA.pw(s,o.f)<-.1?1:0,hi:BA.pw(s,o.f)>.02?1:0}:{i,l:NM[o.a]}),sc:b.st>=3?'court day':s.reg==='saibei'?'steppe day':'camp '+['day','dusk','night'][c.v%3],tag:'ba',id:'ba_council',map:1};}
 if(c.k==='name'){if(!c.o)c.o=BA.names(s,c.v);const K=c.v==='khan'||b.king==='han';return{title:K?'給自己的部落聯盟一個名字':b.st>=3?'定國號':'稱王',text:K?'各部的首領圍成一圈，等你開口。從前是哪一部的人，以後都用同一個名字。':b.st>=3?'禮官把筆墨擺好，說詔書開頭要先寫國號，寫下去就改不了。':'大家說總要有個名號，外面的人才知道投的是誰。旗子已經裁好了，中間空著一塊。',ch:c.o.map((x,i)=>({i,l:x[0]+(x[1]?'，'+x[1]:'')})),inp:{t:'自己取一個字或兩個字',max:2},sc:b.st>=3?'court dawn':K?'steppe dawn':'camp dawn',tag:'ba',id:'ba_name'};}
 if(c.k==='nian'){if(!c.o)c.o=BA.nians(s,c.g);if(s.year<-140)return{title:c.g?'改元':'紀年',text:'史官問今年怎麼記。這時候還沒有年號，從前的規矩是新主即位，第二年起算元年。',ch:[{i:0,l:'從今年就算元年'},{i:1,l:'照老規矩寫，日子怎麼過就怎麼記'}],sc:'court dawn',tag:'ba',id:'ba_nian'};
  return{title:c.g?'改元':'定年號',text:c.g?'大臣們說，換一個年號，讓人心也跟著換一換。擬好的幾個字寫在紙上，墨還沒有乾。':'從今天起，天下的契約、墓碑、家書，開頭都要寫你挑的這兩個字。太史令呈上幾個，說都是吉利的。',ch:c.o.map((x,i)=>({i,l:x[0]+(x[1]?'，'+x[1]:'')})),inp:{t:'自己取兩個字',max:4,min:2},sc:'court dawn',tag:'ba',id:'ba_nian'};}
 if(c.k==='cap'){if(!c.o)c.o=BA.caps(s);return{title:'定都',text:'有人說要靠近糧，有人說要靠近敵人，也有人說要靠近家。地圖攤在地上，大家都站著等你指。',ch:c.o.map((r,i)=>({i,l:(BA.CAPN(s.year,r)||G.REG[r][0])+(BA.CAPW[r]?'，'+BA.CAPW[r]:'')})),sc:'court day',tag:'ba',id:'ba_cap',map:1};}
 return null;};
BA.choose=function(s,i,txt){const c=s.cur,b=s.ba,out={d:{},rel:[],notes:[],ok:null};const D=(k,v)=>{const o=b[k];b[k]=cl(o+v,0,100);if(b[k]!==o)out.d[k]=(out.d[k]||0)+b[k]-o;};
 if(c.k==='council'){const o=c.o[i];if(o.a==='war'){b.tgt=o.f;b.def=0;D('liang',-ri(s,5,9));b.q.unshift({k:'war'});out.t=uni(s,'go')+(b.liang<10?'糧只帶了十天。':'');}
  else if(o.a==='king'){out.t='你把這句話說出口的時候，帳裡靜了一下，接著椅子腳、刀鞘、膝蓋，全都碰到了地上。'.replace('椅子腳','案腳');BA.king(s,out);}else if(o.a==='emp'){out.t='沒有人勸，是你自己說的。管文書的老人放下筆，問這一句要不要也記下來。你說記。';BA.emp(s,out);}
  else{out.t=uni(s,o.a);if(o.a==='tun'){D('liang',ri(s,14,22));D('xin',2);}if(o.a==='mu'){D('bing',ri(s,8,13));D('liang',-ri(s,4,8));D('xin',-2);}if(o.a==='xian'){D('shi',ri(s,8,14));D('liang',-2);}if(o.a==='an'){D('xin',ri(s,9,15));D('liang',-ri(s,5,9));}}
  G.addLog(s,'ev',b.st>=3?'御前軍議':'軍議',{c:BA.scene(s).ch[i].l,r:out.t,ok:null,tag:'ba'});}
 if(c.k==='name'){const nm=txt||c.o[i][0];b.gu=nm;BA.set(s);BA.tiSet(s);if(b.st<3){(s.alt=s.alt||[]).push([s.year,'史書上沒有'+s.name+'建立的'+nm+'國']);out.t=b.king==='han'?'馬奶酒灑在地上，各部的旗子都換成了一樣的顏色。遠處的狗叫了一陣，從今天起，外面的人說起你們，只用這一個名字。':'那個字寫上去的時候有點歪，誰也沒有說。旗子升起來，風一吹就看不出來了。';}else{(s.alt=s.alt||[]).push([s.year,'史書上沒有'+s.name+'建立的'+nm+'朝']);out.t='詔書讀到國號那兩個字，底下跪著的人小聲跟著念了一遍，像怕記錯。';}out.notes.push('國號定為 '+nm);G.addLog(s,'role',(b.st>=3?'稱帝，國號':'立國，號')+nm);}
 if(c.k==='nian'){if(s.year<-140){b.nh='';if(b.st>=3)BA.set(s);out.t='史官低頭寫了一行字，吹乾，捲起來。';}else{const nh=txt||c.o[i][0];b.nh=nh;b.nhs=(b.nhs||[]).concat([[s.year,nh]]);(s.gx=s.gx||[]).push([s.year,b.gu,nh]);out.t=c.g?'新年號傳到各州要一個多月。遠的地方，過年那天寫的還是舊的，後來又劃掉重寫。':'當天下午，京城裡賣契紙的先改了版。有個代寫書信的老人多練了幾遍，說這兩個字他沒有連著寫過。';out.notes.push('年號定為 '+nh);G.addLog(s,'role',(c.g?'改元':'建元')+nh);}}
 if(c.k==='cap'){const r=c.o[i];s.reg=r;G.placeAt(s,BA.CAPN(s.year,r));b.cap=r;out.t='你在地圖上按了一個指印。工匠量了城牆，說有三處要塌了，你叫他先修米倉。';out.notes.push('定都 '+s.pl);}
 out.l=out.l;c.done=1;s.last={i,out};BA.tiSet(s);return out;};
// ---------- 國號、年號、都城 ----------
const GUO={guanzhong:[['秦','關中舊國'],['周','八百年的那個周']],heluo:[['鄭','中原舊國'],['韓','中原舊國'],['宋','商人的後代']],hebei:[['燕','燕山腳下'],['趙','邯鄲的舊名'],['魏','鄴城的舊名']],hedong:[['晉','表裡山河'],['唐','堯住過的地方']],shandong:[['齊','靠海的大國'],['魯','孔子的家鄉']],jianghuai:[['楚','項王的旗號'],['淮','一條河的名字'],['吳','江邊舊國']],jiangnan:[['吳','江邊舊國'],['越','臥薪嘗膽的那個越']],jinghu:[['楚','三戶也能亡秦'],['荊','長滿荊條的地方']],bashu:[['蜀','山裡的天府'],['成','成都的成']],lingnan:[['越','嶺外舊稱'],['南','南方就是南方']],minyue:[['閩','海邊舊稱'],['越','無諸的舊國']],longyou:[['涼','河西的風'],['秦','隴上起家的那個秦']],xiyu:[['涼','河西的風']],saibei:[['代','塞上舊國'],['燕','燕山以北']],liaodong:[['燕','遼水兩岸'],['遼','一條大河']]};
const SUR={劉:['漢','姓劉的都這麼叫'],李:['唐','姓李的都這麼叫',618],趙:['趙','用自己的姓'],孫:['吳','孫家從前的國',222],曹:['魏','曹家從前的國',220],司馬:['晉','司馬家從前的國',265],楊:['隋','楊家從前的國',581],陳:['陳','用自己的姓',557],姜:['齊','姜太公的封國'],田:['齊','田家從前的國'],項:['楚','項家世代的旗號'],姬:['周','文王的後人'],朱:['朱明','拿自己的姓來配'],王:['新安','取個新的']};
const FREE=['順','安','平','興','寧','昌','泰','康','和','明','景','雍','定','德','成','大同'];
BA.names=function(s,v){const b=s.ba,o=[];if(v==='khan')return[['蒼狼','老人說的祖先'],['青帳','以帳篷的顏色為號'],['長河','住在哪條河邊就叫哪條']].concat([[s.name.slice(0,2),'用自己的名字']]);const S=SUR[s.sur];if(S&&(!S[2]||s.year>=S[2]))o.push([S[0],S[1]]);const R=b.land[0]||s.reg;(GUO[R]||[]).forEach(x=>{if(!o.some(q=>q[0]===x[0]))o.push(x);});if(b.land[1])(GUO[b.land[1]]||[]).slice(0,1).forEach(x=>{if(!o.some(q=>q[0]===x[0]))o.push(x);});if(s.year>250)o.splice(3,9,[pick(s,FREE.slice(0,-1)),'圖個吉利']);return o.slice(0,4);};
const NH=[['開寧','從今天開始太平'],['永順','一直順下去'],['建安','先求安穩'],['大業','還有很多事要做'],['天祐','老天幫了忙'],['嘉禾','田裡長出好穀子'],['景平','日頭高，地也平'],['元和','和氣為先'],['至正','走正路'],['太初','從頭算起'],['永昌','一直興旺'],['清寧','水清，人靜'],['乾定','天定下來了'],['承平','接住太平'],['興武','靠打仗得來的'],['文德','接下來要讀書'],['咸安','大家都平安'],['復始','再開始一次'],['豐和','糧多，人和'],['昭寧','亮堂又安靜'],['紹興','接著興旺'],['宣和','把和氣傳出去'],['延載','再多一些年頭'],['祥興','好兆頭']];
BA.nians=function(s,g){const b=s.ba,L=NH.filter(n=>!(b.nhs||[]).some(q=>q[1]===n[0])),o=[];while(o.length<4){const x=pick(s,L);if(!o.includes(x))o.push(x);}return o;};
BA.CAPN=(y,r)=>({guanzhong:y<-206?'咸陽':y<1368?'長安':'西安',heluo:y<907?'洛陽':y<1300?'汴京':'開封',hebei:y<580?'鄴城':y<938?'幽州':y<1267?'燕京':y<1368?'大都':'北京',hedong:y<1000?'晉陽':'太原',shandong:y<560?'臨淄':y<1200?'青州':'濟南',jianghuai:y<600?'壽春':'揚州',jiangnan:y<229?'吳縣':y<590?'建康':y<1127?'金陵':y<1280?'臨安':'金陵',jinghu:y<1100?'江陵':'武昌',bashu:'成都',lingnan:y<620?'番禺':'廣州',minyue:y<600?'東冶':'福州',longyou:y<110&&y>-9999?'姑臧':'涼州',saibei:y<1050?'平城':'大同',liaodong:y<920?'襄平':'遼陽'})[r];
BA.CAPW={guanzhong:'四面有關',heluo:'天下的中間',hebei:'背靠燕山',hedong:'山河護著',shandong:'有魚有鹽',jianghuai:'運糧方便',jiangnan:'米多，水軍好用',jinghu:'順水能到海',bashu:'進來難，出去也難',lingnan:'遠離戰場',minyue:'背後是海',longyou:'馬多',saibei:'離馬群近',liaodong:'地廣人稀'};
BA.caps=s=>{const P='guanzhong heluo jiangnan hebei jinghu bashu jianghuai hedong shandong liaodong saibei longyou lingnan minyue'.split(' ');const L=s.ba.land.slice().sort((a,b)=>P.indexOf(a)-P.indexOf(b));return L.slice(0,4);};
// ---------- 蓋棺論定：廟號、諡號、國祚 ----------
BA.epi=function(s){const b=s.ba||s.bao;if(!b||b.st<3)return null;if(b.epi)return b.epi;const q={rs:G.hash(s.seed+'epi')},R=(a,c)=>a+Math.floor(rnd(q)*(c-a+1)),yr=Math.max(1,span(b.ey,s.dy||s.year)+1),fell=!s.ba||b.doom!=null&&b.doom===(s.dy||s.year);
 let v=b.xin*.6+b.shi*.25+b.liang*.15;if(b.st>=4)v+=16;const kids=G.castOf(s,'kid').length;if(b.heir!=null)v+=8;else v-=kids?4:12;if(b.land.length<4)v-=14;if((s.f.ba_cruel||0))v-=14;
 const miao=fell?'':yr<2?'':b.st>=4?(b.palace?'高祖':'太祖'):b.palace?'高祖':'太祖';
 const shi=fell?'末帝':yr<2?'哀帝':b.xin<18?'厲帝':s.f.ba_cruel&&b.xin<45?'煬帝':(()=>{const g=k=>[...k][R(0,k.length-1)];return b.win>=9?g('武桓莊襄'):b.xin>=66?g(b.shi>=50?'文明宣文':'仁康惠安'):b.xin>=46?g('景昭穆成'):g('平元順懷');})()+'皇帝';
 let years,n,why;if(fell){years=yr;n=1;why='';}else{years=Math.max(0,Math.round((v-34)*(b.st>=4?4.2:1.9)+R(-14,22)));if(v<30)years=R(0,6);n=years<4?1:Math.max(2,Math.round(years/R(14,22))+1);why=(L=>L[R(0,L.length-1)])(b.heir==null&&!kids?['開國的人沒有兒女，接位的姪子跟大臣處不來，國事一年不如一年','接位的是宗室裡抱來的孩子，權臣換了兩個皇帝']:b.heir==null&&v<48?['幾個孩子爭位，外面的人趁亂進來','沒有立下太子，權臣換了兩個皇帝']:v>70?['黃河決了口，饑民裡又站出一個跟你當年一樣的人','邊關的將軍不肯回來，內庫也空了','宮裡的宦官和外戚各立一個皇帝','連著幾年大旱，糧價漲了十倍']:['新皇帝的叔父帶兵進了京城','北邊的騎兵過了河','欠餉的兵把城門打開了','稅吏逼反了三個縣']);}
 return b.epi={miao,shi,years:years+yr,n,why,yr,fell};};
BA.epiT=function(s){const e=BA.epi(s),b=s.ba||s.bao;if(!e)return'';const g=b.gu.length>1?b.gu:b.gu;if(e.fell)return g+'朝立國'+G.cn(e.yr)+'年而亡，後人稱'+s.name+'為'+g+'末主。';const f=s.g==='f';return '後人上'+(e.miao?'廟號'+e.miao+'，':'')+'諡號'+e.shi+'。'+(e.n<=1?g+'朝沒有傳過第二代，'+e.why+'，立國前後'+G.cn(Math.max(1,e.years))+'年。':g+'朝傳了'+G.cn(e.n)+'帝，前後'+G.cn(e.years)+'年。'+e.why+'，才亡了國。')+(f?'史官為了怎麼稱呼開國的女皇帝，吵過兩回。':'');};
BA.prob=function(s){const c=s.cur,b=s.ba;if(!b||!b.tgt||!c||c.t!=='ev')return 0;const x=DB.ev[c.id];return x&&/^ba_(war|def)$/.test(x.slot||'')?BA.pw(s,b.tgt)+(b.def?.08:0):0;};
BA.num=(s,k)=>{const b=s.ba;if(k==='ba')return b?b.st:0;if(!b)return 0;if(k==='land')return b.land.length;if(k==='bay')return span(b.y,s.year);if(k==='ey')return b.ey==null?-1:span(b.ey,s.year);return b[k]||0;};
BA.NUM='ba bing liang xin shi land bay ey'.split(' ');
BA.tok=(s,k)=>{const b=s.ba,f=b&&b.tgt;if(k==='敵')return f?BA.foeN(f):'官軍';if(k==='敵地')return f?G.REG[f.r][0]:G.REG[s.reg][0];if(k==='國號')return b&&b.gu?b.gu:'我們';if(k==='都')return b&&b.cap?s.pl:s.pl;return'';};
// 地圖：誰占著哪裡
BA.map=function(s,h){const b=s.ba||s.bao,S=G.MAP;if(!b||!S)return'';const f=RG.map(r=>{const g=G.REG[r],q=S.at(g[1],g[2]),own=b.land.includes(r),a=own||!s.ba?null:BA.at(s,r);return{r,x:q[0],y:q[1],own,t:own?(b.gu||'我'):a?(a.n||a.u||'官'):'',nm:g[0]};});return `<svg class="map ba" viewBox="60 30 580 390" role="img" aria-label="天下形勢"><path d="${S.land}" fill="var(--paper2)" stroke="var(--soft)" stroke-width="1"/><path d="${S.river}" fill="none" stroke="var(--az)" stroke-width="1.4" opacity=".6"/>${f.filter(q=>q.r!=='xiyu').map(q=>`<circle cx="${q.x.toFixed(0)}" cy="${q.y.toFixed(0)}" r="${q.own?25:21}" fill="${q.own?'var(--red)':'var(--paper)'}" fill-opacity="${q.own?.9:.72}" stroke="${q.own?'var(--red)':'var(--soft)'}" stroke-width="1.5"/><text x="${q.x.toFixed(0)}" y="${(q.y+(q.t.length>2?5:7)).toFixed(0)}" text-anchor="middle" font-size="${q.t.length>4?10:q.t.length>2?13:19}" font-weight="700" font-family="Noto Serif TC,serif" fill="${q.own?'#fff6e2':'var(--ink)'}">${h(q.t)}</text>`).join('')}</svg>`;};
})(typeof module!=='undefined'?require('./engine.js'):window.G);
