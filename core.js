// 纯规则，不碰界面；所有函数传 now（毫秒），可以在 node 里跑
(function(g){
const D=g.CD||require('./data.js'),C={W:6,N:36};
let rnd=Math.random;C.seed=f=>rnd=f;
const pick=a=>a[Math.floor(rnd()*a.length)];
const KS=C.KS=D.KS,MS=C.MS=D.MS,sum=a=>a.reduce((x,y)=>x+y,0);
C.SEATS=D.AREA[1];
// 第 2 版目标的顺序，旧存档靠它知道哪些奖已经领过
const OLD=['buy','take','merge','made','deal','decor','bag','happy','hat','nai','lv3','mei','heart','own','fac2','own2'];
const skip=s=>{while(D.GOALS[s.goal]&&s.got[D.GOALS[s.goal][0]])s.goal++};
C.id=it=>it.k+it.l;
const isMat=C.isMat=it=>!!it&&it.k in D.MAT; // 材料也是货架上的货：{k:'C',n:12}，没有等级
C.val=it=>Math.round(D.VAL(it.k,it.l)*(it.b?D.BR:1));
C.eq=(a,b)=>!!a&&!!b&&a.k===b.k&&a.l===b.l&&!a.b===!b.b; // b 是品牌店来的正品，和自己缝的不能互相顶替
C.tags=it=>D.ITEM[C.id(it)][1];
C.fresh=now=>{const s={v:2,coin:100,rep:0,board:Array(C.N).fill(null),inbox:[],truck:null,cust:Array(C.SEATS).fill(null),next:[now,now+3500,0,0,0],mat:{C:0,M:0,L:0},sew:{lv:1,q:[],end:0,in:{C:0,M:0,L:0},k:'T',l:1},sew2:null,wh:{lv:1,m:{}},shop:{},bag:[],pc:0,
 sup:{},fac:{},staff:{nai:{lv:0,on:1,t:now},mei:{lv:0,on:1,t:now,work:0,nap:0},cai:{lv:0,on:1,t:now,ls:{T:2,P:1,H:1,B:2}}},decor:0,gv:8,bulk:null,bd:3+Math.floor(rnd()*3),bp:0,mill:null,mk:{},hot:'',hot2:'',hb:[],sign:1,day:1,tin:0,quo:D.DAY.base,qm:D.DAY.base,qb:[],home:0,boss:{cat:'ju',acc:'g'},shut:0,bill:null,debt:0,gem:0,saved:0,led:{},goal:0,got:{},cart:1,cn:0,prog:{},seen:{},hike:0,last:now,pt:now,vm:70,vs:70,loud:0,made:0,uid:1};
 for(const k of MS)s.sup[k]={n:0,f:1};MS.forEach((k,i)=>{s.board[C.mach(s)+1+i]={k,n:D.START[k]}});
 return s};
// 第 5 版改成「材料 → 缝纫机」：旧的四家批发商换成三家材料厂，帽子厂退钱，路上的货直接到
const turn=(s,o)=>{const n=k=>o.sup&&o.sup[k]&&o.sup[k].n||0,F=o.fac||{},f=x=>({lv:x.lv,n:20,t:x.t,sell:x.sell,sold:0});
 s.sup={C:{n:2*n('T')+2*n('P')+n('H'),f:1},M:{n:n('P')+n('B'),f:1},L:{n:2*n('B')+n('H'),f:1}};
 s.fac={};if(F.T)s.fac.C=f(F.T);if(F.P)s.fac.M=f(F.P);if(F.B)s.fac.L=f(F.B);if(F.H)s.coin+=9000;
 if(o.truck&&!o.truck.mat){o.truck.items.forEach(l=>s.inbox.push({k:o.truck.k,l}));s.truck=null}
 s.prog=Object.assign({},s.prog,{top:Math.max(0,...Object.keys(s.seen).map(x=>+x[1]))});s.goal=0;skip(s)};
C.revive=(o,now)=>{const s=Object.assign(C.fresh(now),o);if(o.vs===undefined){s.vs=o.mute?0:70;s.vm=o.mute||o.bgm===0?0:70} /* 以前只有开和关 */ for(const k of ['vm','vs'])s[k]=Math.max(0,Math.min(100,Math.round(+s[k])||0));delete s.mute;delete s.bgm;if(!(o.v>1)){s.v=2;s.coin+=30} /* 开局从 70 改成 100，补差价 */ if(!(o.gv>3)){if(!o.sign&&o.decor)s.sign=3;if(o.gv!==3)s.got={};if(o.gv===2)OLD.slice(0,o.goal).forEach(k=>s.got[k]=1);s.goal=0;skip(s);if(!o.cart&&o.sup&&o.sup.T.n)s.cart=2}if(!(o.gv>=5))turn(s,o);if(s.sew2)s.sew2=Object.assign(blank(),s.sew2);for(const m of [C.mach(s),C.whc(s),...s.sew2?[C.mach(s)+1]:[]])if(s.board[m]){s.inbox.unshift(s.board[m]);s.board[m]=null} /* 左下角让给缝纫机，右下角让给仓库 */
 if(!(o.gv>=6)){s.sew=Object.assign(C.fresh(now).sew,s.sew);if(!o.mat){s.mat=Object.assign({},D.START);s.board=s.board.map(b=>isMat(b)?null:b)}for(const k of MS)C.fetchMat(s,k)} /* 第 6 版：材料上货架 */C.ms(s).forEach((w,n)=>C.unload(s,0,n)); /* 机器里只留一件的料 */
 for(const i in s.shop)for(const g of s.shop[i]||[])g.p=Math.min(g.p,priceB(g.k,g.l,D.SHOPS[i].f[1])); /* 同行进价调低过 */
 s.staff=Object.assign(C.fresh(now).staff,s.staff);if(!(o.gv>=7)){s.mk=Object.assign({},s.seen);if(o.gv>3){s.goal=0;skip(s)}} /* 第 7 版：mk 是亲手做过的款；目标插了新的，从头数到第一个没领过的 */
 if(!(o.gv>=8)){s.goal=0;skip(s);s.bd=s.day+1+Math.floor(rnd()*2)} /* 第 8 版：同行订货、纺织机，目标又插了新的 */
 s.gv=8;if(o.qm===undefined)s.qm=s.quo;while(s.cust.length<C.SEATS)s.cust.push(null);while(s.next.length<C.SEATS)s.next.push(0);
 for(const k of MS)s.sup[k]=Object.assign({n:0,f:1},s.sup[k]);return s};
C.lv=s=>{let l=1;while(l<D.REP.length&&s.rep>=D.REP[l])l++;return l};
const led=(s,k,n)=>{s.led[k]=(s.led[k]||0)+n}; // 当天账本
C.sign=s=>D.SIGNS[s.sign-1];
// 今日流行：hot 是今天的标签，hot2 是明天的（打烊时先告诉玩家，好备货）。六个标签抽完再洗，不会连着两天一样。第 1 天没有
const trend=s=>{if(!s.hb.length){s.hb=shuf(Object.keys(D.TAGS));if(s.hb[5]===s.hot)s.hb.reverse()}return s.hb.pop()};
C.isHot=(s,it)=>!!s.hot&&!isMat(it)&&C.tags(it).includes(s.hot);
// 平均每天来几位；当天的人数 quo 在开门时由 crowd 定下（qm 是当时的平均数，qb 是没用完的浮动），升级从第二天起算
C.quota=s=>D.DAY.base+C.sign(s)[2]+(s.decor>=1?4:0)+(s.decor>=6?8:0);
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const crowd=s=>{if(!s.qb.length)s.qb=shuf(D.DAY.wave.slice());const m=s.qm=C.quota(s),f=s.qb.pop();return m+Math.sign(f)*Math.round(m*Math.abs(f))};
// 现在几点（从 0 点起的分钟）：第一位客人九点到，最后一位快六点到，全送走就是六点
C.clock=s=>{const [a,b]=D.HOURS,n=(b-a)*60;return a*60+Math.round(s.shut?n:n*Math.max(0,s.tin-1)/s.quo)};
C.can=(s,c)=>!s.debt&&s.coin>=c;
C.signUp=s=>{const n=D.SIGNS[s.sign];if(!n||!C.can(s,n[1]))return false;s.coin-=n[1];led(s,'inv',n[1]);s.sign++;return true};
C.tip=(s,n)=>{s.coin+=n;led(s,'tip',n)};
// 假充值：直接到账，saved 记着「省下」多少钱
C.pay=(s,i)=>{const p=D.PAY[i];if(!p)return 0;s.gem+=p[2];s.saved+=p[1];return p[2]};
C.gemCoin=(s,i)=>{const e=D.EX[i];if(!e||s.gem<e[0])return 0;s.gem-=e[0];s.coin+=e[1];led(s,'gem',e[1]);return e[1]};
C.rent=s=>s.home?0:D.DAY.rent; // 房租固定，买下店铺（home）后不用交
C.buyHome=s=>{const n=D.DAY.home;if(s.home||!C.can(s,n))return false;s.coin-=n;led(s,'inv',n);s.home=1;return true};
C.repay=s=>{const n=Math.min(s.debt,s.coin);s.coin-=n;s.debt-=n;led(s,'debt',n);return n};
// 今天要交的账：歇了一整天的店员不用发工资
C.costs=s=>{const d=D.DAY,o={rent:C.rent(s),power:d.power+d.powerDecor*s.decor+Object.values(s.fac).reduce((a,f)=>a+D.FAC[f.lv].power,0)+(s.mill?D.MILL[s.mill.lv][6]:0)};
 o.sum=o.rent+o.power;for(const k of D.STF){const p=s.staff[k];o[k]=p.lv&&p.w?d.wage[k][p.lv]:0;o.sum+=o[k]}return o};
// 今晚打烊一共要交多少（连旧账）。付得起就全付；付不起才留 keep 块进货，剩下的记账
C.due=s=>C.costs(s).sum+s.debt;
C.tight=s=>!s.shut&&s.coin<C.due(s);
C.close=s=>{const c=C.costs(s),due=c.sum+s.debt,pay=s.coin>=due?due:Math.max(0,s.coin-D.DAY.keep);s.coin-=pay;s.hot2=trend(s);s.bill={day:s.day,cost:c,old:s.debt,pay,led:s.led,n:s.tin};s.debt=due-pay;s.bill.debt=s.debt;s.shut=1;bump(s,'day');return s.bill};
C.nextDay=(s,now)=>{s.day++;s.hot=s.hot2||trend(s);s.hot2='';s.tin=0;s.quo=crowd(s);s.led={};s.shut=0;s.bill=null;s.next=[now+500,now+2500,now+4500,now+6500,now+8500];stock(s);for(const k in s.fac)s.fac[k].sold=0;for(const k of D.STF)s.staff[k].w=0;peer(s)};
C.cells=s=>s.decor>=5?36:30;
C.slots=s=>Math.min(C.SEATS,2+(s.decor>=3?1:0)+sum(D.SIGNS.slice(0,s.sign).map(x=>x[6]||0))); // 同时接待几位：暖灯、红雨棚、金字大门头各加一位
// 缝纫机固定占货架左下角一格：那一格在 board 里永远是空的，放东西前都要绕开
C.mach=s=>C.cells(s)-6;
// 第二台（s.sew2，买了才有）在第一台右边。下面带 n 的函数：n 是第几台，0 或 1；等级两台共用 s.sew.lv
const blank=()=>({q:[],end:0,in:{C:0,M:0,L:0},k:'T',l:1});
C.ms=s=>s.sew2?[s.sew,s.sew2]:[s.sew];
C.machAt=(s,i)=>i===C.mach(s)?0:s.sew2&&i===C.mach(s)+1?1:-1;
C.whc=s=>C.cells(s)-1; // 仓库固定占右下角一格，规矩一样
const fix=(s,i)=>C.machAt(s,i)>=0||i===C.whc(s);
C.empty=(s,i)=>!s.board[i]&&i<C.cells(s)&&!fix(s,i);
C.free=s=>{let n=0;for(let i=0;i<C.cells(s);i++)if(C.empty(s,i))n++;return n};
C.vac=s=>s.board.findIndex((b,i)=>C.empty(s,i));
// 缝好的货落在离机器最近的空格
const near=(s,n=0)=>{const m=C.mach(s)+n,d=i=>Math.hypot(i%6-m%6,Math.floor(i/6)-Math.floor(m/6));let r=-1;for(let i=0;i<C.cells(s);i++)if(C.empty(s,i)&&(r<0||d(i)<d(r)))r=i;return r};
C.open=(s,k)=>C.lv(s)>=D.KLV[k];
// 正摆在品牌店里、最便宜的那件（没有就是 0）
C.offer=(s,t)=>{let p=0;for(const i in s.shop)for(const g of s.shop[i]||[])if(g.n&&C.eq({...g,b:1},t)&&(!p||g.p<p))p=g.p;return p};
C.shopOpen=(s,i)=>C.lv(s)>=D.SHOPS[i].lv;
C.cart=s=>{const [name,cap,secs,,say]=D.CARTS[s.cart-1];return {name,cap,secs,say}};
C.cartUp=s=>{const n=D.CARTS[s.cart];if(!n||!C.can(s,n[3])||s.truck)return false;s.coin-=n[3];led(s,'inv',n[3]);s.cart++;return true};
C.hearts=(s,k)=>D.SUP[k].need.filter(x=>s.sup[k].n>=x).length;
C.price=(s,k)=>{if(s.fac[k])return D.MAT[k][2];const u=s.sup[k];return Math.max(1,Math.round(D.MAT[k][2]*u.f*(1+(k==='C'&&s.hike?D.HIKE:0))*(1-C.hearts(s,k)*.03)))};
C.cap=s=>C.cart(s).cap+(s.staff.mei.lv?2:0);
const top=(s,it)=>{s.prog.top=Math.max(s.prog.top||0,it.l)}; // 自己做出来过的最高级
const see=(s,it)=>{const i=C.id(it);if(!s.seen[i]){s.seen[i]=1;return true}return false};
const make=(s,it)=>{const i=C.id(it);see(s,it);top(s,it);if(s.mk[i])return false;s.mk[i]=1;return true}; // 亲手做出来的（买过同款正品不算），返回是不是第一次
const bump=(s,k,n=1)=>{s.prog[k]=(s.prog[k]||0)+n}; // 一直累计，提前做到的也算
// 有些目标可能早就做到了
C.goal=s=>{const q=D.GOALS[s.goal];if(!q)return null;const [k,t,n,r]=q;let p=s.prog[k]||0;
 const q1={decor:s.decor,home:s.home,sign2:s.sign>1,sign3:s.sign>2,day:s.day>1||s.shut,nai:s.staff.nai.lv,mei:s.staff.mei.lv,heart:s.fac.C||C.hearts(s,'C')>=3,own:s.fac.C,own2:Object.keys(s.fac).length>1,own3:Object.keys(s.fac).length>2,cai:s.staff.cai.lv,
  fac2:Object.values(s.fac).some(f=>f.lv>1),fac4:Object.values(s.fac).some(f=>f.lv>3),fac5:MS.every(k=>s.fac[k]&&s.fac[k].lv>4),lv3:s.prog.top>=3,lv5:s.prog.top>=5,lv8:s.prog.top>=8,mill:s.mill,mill3:s.mill&&s.mill.lv>2,cart2:s.cart>1,cart3:s.cart>2,sew2:s.sew.lv>1,wh2:s.wh.lv>1};
 if(k in q1)p=q1[k]?1:0;
 return {k,t,n,r,p:Math.min(p,n),done:p>=n}};
C.claim=s=>{const q=C.goal(s);if(!q||!q.done)return 0;s.coin+=q.r;led(s,'gift',q.r);s.got[q.k]=1;s.goal++;skip(s);return q.r};
// 进货单 bk={C,M,L 各几份,b:[[店,第几样]..]}：一箱 4 份材料或 1 件品牌货，一趟拉完；钱在发车时付，自己的厂不要钱
C.boxes=bk=>sum(MS.map(k=>Math.ceil((bk[k]||0)/D.BOX)))+(bk.b||[]).length+Math.ceil(C.gN(bk)/D.GBOX);
C.gN=bk=>sum(Object.values(bk.g||{})); // 单子上从厂里拉几件成衣
C.gMax=s=>Math.max(0,C.whCap(s)-C.whN(s)); // 成衣拉回来直接进仓库，最多还放得下几件
C.matCap=s=>D.WH[s.wh.lv-1][2];
// 一共有多少份：仓库、货架、门口、机器里都算。总数不超过仓库上限，所以货架上的材料随时收得进仓库
C.matN=(s,k)=>s.mat[k]+sum(C.ms(s).map(w=>w.in[k]))+sum(s.board.concat(s.inbox).map(b=>b&&b.k===k?b.n:0));
C.room=(s,k)=>Math.max(0,C.matCap(s)-C.matN(s,k)-(s.truck&&s.truck.mat[k]||0));
C.maxMat=(s,k)=>C.room(s,k);
C.cost=(s,bk)=>sum(MS.map(k=>C.matCost(s,k,bk[k]||0)))+sum((bk.b||[]).map(([i,j])=>s.shop[i][j].p));
C.buy=(s,bk,now)=>{if(s.truck)return 'busy';const b=bk.b||[],n=C.boxes(bk);if(!n)return 'none';if(n>C.cap(s))return 'cap';
 for(const k of MS)if((bk[k]||0)>C.maxMat(s,k))return 'full';
 if(b.some(([i,j])=>!C.shopOpen(s,i)||!s.shop[i]||!s.shop[i][j]||s.shop[i][j].n<1))return 'gone';
 if(C.gN(bk)>C.gMax(s))return 'whfull';for(const x in bk.g||{})if(bk.g[x]>(s.mill&&s.mill.st[x]||0))return 'gone';
 const c=C.cost(s,bk);if(s.coin<c)return 'poor';s.coin-=c;led(s,'buy',c);const mat={};
 for(const k of MS)if(bk[k]){mat[k]=bk[k];if(s.fac[k])s.fac[k].n=Math.max(0,s.fac[k].n-bk[k]);else s.sup[k].n+=bk[k];bump(s,'mat')}
 const items=b.map(([i,j])=>{const g=s.shop[i][j];g.n--;return {k:g.k,l:g.l,b:1}});if(b.length)bump(s,'brand',b.length);
 const gar={};for(const x in bk.g||{})if(bk.g[x]){gar[x]=bk.g[x];if(!(s.mill.st[x]-=bk.g[x]))delete s.mill.st[x]}
 s.truck={mat,items,gar,box:n,t0:now,end:now+C.cart(s).secs*1000};return ''};
// 自己有厂：厂里存着的不要钱，不够的按原价从外面补（不然厂小的时候反而断料）
C.matCost=(s,k,n)=>C.price(s,k)*Math.max(0,n-(s.fac[k]?s.fac[k].n:0));
// 帮忙配一车材料：哪样最缺先装哪样，钱最多花掉 keep 以外的
C.suggest=(s,keep=0)=>{const bk={C:0,M:0,L:0,b:[]},w={C:5,M:2,L:3};let left=s.coin-keep;const add=k=>C.matCost(s,k,bk[k]+D.BOX)-C.matCost(s,k,bk[k]);
 for(let i=0;i<C.cap(s);i++){const o=MS.filter(k=>C.maxMat(s,k)-bk[k]>=D.BOX&&add(k)<=left).sort((a,b)=>(C.matN(s,a)+bk[a])/w[a]-(C.matN(s,b)+bk[b])/w[b])[0];if(!o)break;left-=add(o);bk[o]+=D.BOX}return bk};
// 品牌店上新：有人指定的那件一定留着
const wanted=s=>s.cust.filter(c=>c&&c.br).flatMap(c=>c.items.filter(t=>!c.wear[t.k]));
const hasB=(s,t)=>s.board.some(b=>C.eq(b,t))||s.inbox.some(b=>C.eq(b,t))||s.wh.m[C.key(t)]>0||!!s.truck&&s.truck.items.some(b=>C.eq(b,t));
const priceB=(k,l,f)=>Math.max(1,Math.round(C.val({k,l,b:1})*f));
const stock=C.stock=s=>{const w=wanted(s).filter(t=>!hasB(s,t));for(const i in D.SHOPS){if(!C.shopOpen(s,i))continue;const u=D.SHOPS[i],old=s.shop[i]||[],a=[];
  for(const t of w)if(t.l>=u.lo&&t.l<=u.hi&&!Object.keys(s.shop).some(x=>x<i&&(s.shop[x]||[]).some(g=>g.n&&C.eq({...g,b:1},t)))&&!a.some(g=>C.eq({...g,b:1},t)))a.push(old.find(g=>g.n&&C.eq({...g,b:1},t))||{k:t.k,l:t.l,p:priceB(t.k,t.l,u.f[1]),n:1});
  const ks=KS.filter(k=>C.open(s,k));for(let z=0;a.length<u.n&&z<60;z++){const k=pick(ks),l=u.lo+Math.floor(rnd()*(u.hi-u.lo+1));if(a.some(g=>g.k===k&&g.l===l))continue;a.push({k,l,p:priceB(k,l,u.f[0]+rnd()*(u.f[1]-u.f[0])),n:rnd()<.35?2:1})}
  s.shop[i]=a}};
// 缝纫机：材料拖进来放在 in 里，只收一件的量；不会自己开工，C.start 一次缝一件（用户要求）。q 是正在缝的（旧存档可能排着好几件）
// 直接能缝到几级：看机器，也看仓库放不放得下一件要的料
C.sewTop=s=>Math.min(D.SEW[s.sew.lv-1][3],Math.floor(Math.log2(C.matCap(s)/2))+1);
C.sewTime=(s,l)=>D.SEW[s.sew.lv-1][1]*(1+.5*(l-1))*1000;
C.need=(k,l=1)=>{const o={};for(const m in D.RECIPE[k])o[m]=D.RECIPE[k][m]*Math.pow(2,l-1);return o};
// 选的样子正缺哪样材料；一样不缺就能开工
C.sewLack=(s,n=0)=>{const w=C.ms(s)[n],o=C.need(w.k,w.l);return Object.keys(o).filter(m=>w.in[m]<o[m])};
C.ready=(s,n=0)=>!C.sewLack(s,n).length;
C.start=(s,now,n=0)=>{const w=C.ms(s)[n];if(w.q.length||!C.ready(s,n))return false;const o=C.need(w.k,w.l);for(const m in o)w.in[m]-=o[m];w.q.push({k:w.k,l:w.l});w.end=now+C.sewTime(s,w.l);return true};
// 把机器里的材料拿回货架：all=1 全拿，否则只拿这个样子用不上的
C.unload=(s,all,no=0)=>{let n=0;const w=C.ms(s)[no],o=all?{}:C.need(w.k,w.l);for(const k of MS){const m=Math.max(0,w.in[k]-(o[k]||0));w.in[k]-=m;n+=m;for(let x=m;x>0;x-=D.STACK)s.inbox.push({k,n:Math.min(x,D.STACK)})}if(n)C.unpack(s);return n};
// 给这一类挑个合适的级别：有定制就挑正好用得上的，没有就用上次选的
C.patLv=(s,k,n=0)=>{const x=C.todo(s).find(x=>x.t.k===k),m=C.sewTop(s);return x?aim(x,m):Math.min(m,(C.ms(s)[n].ls||{})[k]||1)};
C.pat=(s,k,l,n=0)=>{if(!C.open(s,k))return false;const w=C.ms(s)[n];w.k=k;w.l=Math.max(1,Math.min(C.sewTop(s),l));(w.ls=w.ls||{})[k]=w.l;C.unload(s,0,n);return true};
// 把一叠材料放进机器，只拿一件要的量：选的样子用不上它，就换成用得上的（先看定制缺什么）
C.load=(s,i,no=0)=>{const it=s.board[i],w=C.ms(s)[no];if(!isMat(it))return {err:'none'};let turn='';
 if(!D.RECIPE[w.k][it.k]){const ks=KS.filter(k=>C.open(s,k)&&D.RECIPE[k][it.k]),td=C.todo(s).map(x=>x.t.k),k=ks.find(k=>td.includes(k))||ks[0];if(!k)return {err:'none'};turn=k;w.k=k;w.l=C.patLv(s,k,no)}
 const want=C.need(w.k,w.l)[it.k]-w.in[it.k];if(want<1)return {err:'full',turn};
 // 这一叠不够，就从货架别的叠、再从仓库补齐，拖一次就够
 let n=0;for(const j of [i,...s.board.keys()]){const b=s.board[j];if(b&&b.k===it.k){const m=Math.min(b.n,want-n);n+=m;b.n-=m;if(!b.n)s.board[j]=null}}const m=Math.min(s.mat[it.k],want-n);s.mat[it.k]-=m;n+=m;w.in[it.k]+=n;if(turn)C.unload(s,0,no);if(!s.board.some(b=>b&&b.k===it.k))C.fetchMat(s,it.k); /* 货架用完，自动从仓库补一叠 */return {n,turn,lack:C.sewLack(s,no)}};
// 没指明哪台时挑一台：先找正缺这种材料的，再找闲着的
C.which=(s,m)=>{const a=C.ms(s).map((w,n)=>n),f=[n=>m&&C.sewLack(s,n).includes(m)&&!C.ms(s)[n].q.length,n=>!C.ms(s)[n].q.length&&!C.ready(s,n),n=>m&&C.sewLack(s,n).includes(m),n=>!C.ms(s)[n].q.length];for(const t of f){const n=a.find(t);if(n!==undefined)return n}return 0};
// 再买一台：占第一台右边那一格，那格原来的东西先挪开
C.sewBuy=s=>{if(s.sew2)return 'none';if(!C.can(s,D.SEW2))return 'poor';const i=C.mach(s)+1,it=s.board[i];if(it){const j=s.board.findIndex((b,x)=>x!==i&&C.empty(s,x));if(j<0)return 'full';s.board[j]=it;s.board[i]=null}s.coin-=D.SEW2;led(s,'inv',D.SEW2);s.sew2=blank();return ''};
C.sewUp=s=>{const n=D.SEW[s.sew.lv];if(!n||!C.can(s,n[4]))return false;s.coin-=n[4];led(s,'inv',n[4]);s.sew.lv++;return true};
// 接下的定制还缺什么：n 是还差多少件 1 级货。机器能直接缝到的，只看有没有现成的，没有就直接缝一件，不逼着合成（用户要求，2026-12-21）
C.todo=s=>{const o=[],got={},used={},top=C.sewTop(s);for(const c of s.cust)if(c&&c.acc&&!c.br)for(const t of c.items)if(!c.wear[t.k]){const x=C.id(t);used[x]=(used[x]||0)+1;if(got[t.k]||have(s,t.k,t.l)>=used[x])continue;const n=t.l<=top?2**(t.l-1):C.lack(s,t);if(n){got[t.k]=1;o.push({t,n})}}return o};
// 为这一单缝几级：缝得到就直接缝，缝不到就缝能合上去的
const aim=(x,m)=>x.t.l<=m?x.t.l:Math.min(m,Math.floor(Math.log2(x.n))+1);
// 仓库：同样的货叠在一起记件数
C.key=it=>it.k+it.l+(it.b?'*':'');
C.unkey=x=>x[2]?{k:x[0],l:+x[1],b:1}:{k:x[0],l:+x[1]};
C.whN=s=>sum(Object.values(s.wh.m));
C.whCap=s=>D.WH[s.wh.lv-1][1];
C.store=(s,i)=>{const it=s.board[i];if(isMat(it)){const m=Math.min(it.n,C.matCap(s)-s.mat[it.k]);if(m<1)return false;s.mat[it.k]+=m;it.n-=m;if(!it.n)s.board[i]=null;bump(s,'store');return true}if(!it||C.whN(s)>=C.whCap(s))return false;if(isMat(it))return false;const x=C.key(it);s.wh.m[x]=(s.wh.m[x]||0)+1;s.board[i]=null;bump(s,'store');return true};
C.fetch=(s,x)=>{if(!s.wh.m[x])return -1;const i=C.vac(s);if(i<0)return -1;s.board[i]=C.unkey(x);if(!--s.wh.m[x])delete s.wh.m[x];return i};
// 从仓库拿一叠材料放到机器旁边
C.fetchMat=(s,k)=>{const n=Math.min(D.STACK,s.mat[k]),i=n?near(s):-1;if(i<0)return -1;s.board[i]={k,n};s.mat[k]-=n;return i};
C.whUp=s=>{const n=D.WH[s.wh.lv];if(!n||!C.can(s,n[3]))return false;s.coin-=n[3];led(s,'inv',n[3]);s.wh.lv++;return true};
// 店里的客人用不上的货
const lvOk=(c,x)=>(!c.min||x.l>=c.min)&&(!c.max||x.l<=c.max);
C.fits=(c,it)=>c.items?c.items.some(t=>C.eq(t,it)&&!c.wear[t.k]):c.want.includes(it.k)&&lvOk(c,it)&&(!c.tags.length||C.tags(it).some(t=>c.tags.includes(t)));
C.tidy=s=>{let n=0;const one={};for(let i=0;i<C.cells(s);i++){const it=s.board[i];if(isMat(it)){if(one[it.k]&&C.store(s,i))n++;one[it.k]=1}if(it&&!isMat(it)&&!s.cust.some(c=>c&&(C.fits(c,it)||c.items&&!c.br&&!it.b&&c.items.some(t=>t.k===it.k&&it.l<=t.l&&!c.wear[t.k])))&&C.store(s,i))n++}return n};
// 兜底：没钱没货没材料时灰师傅赊一车布
C.broke=s=>!s.truck&&!s.inbox.length&&!s.board.some(b=>b&&!isMat(b))&&!C.whN(s)&&!C.ms(s).some(w=>w.q.length)&&!s.fac.C&&!s.cust.some(c=>c&&Object.keys(c.wear).length)&&C.matN(s,'C')<2&&!(C.matN(s,'L')>1&&C.matN(s,'M'))&&s.coin<C.price(s,'C')*4;
C.rescue=(s,now)=>{if(!C.broke(s))return false;s.truck={mat:{C:8},items:[],box:2,t0:now,end:now+4000,free:1};return true};
// 门口的货搬上架：材料先叠到同样的上面，货架上每种只留一叠，多的直接进仓库
C.unpack=s=>{let n=0;s.inbox=s.inbox.filter(it=>{const mt=isMat(it);
 if(mt){s.board.forEach(b=>{if(b&&b.k===it.k&&it.n){const m=Math.min(it.n,D.STACK-b.n);b.n+=m;it.n-=m}});if(!it.n){n++;return false}}
 const i=mt?s.board.some(b=>b&&b.k===it.k)?-1:near(s):C.vac(s);if(i>=0){s.board[i]=it;if(!mt)see(s,it);n++;return false}
 if(mt){const m=Math.min(it.n,C.matCap(s)-s.mat[it.k]);s.mat[it.k]+=m;it.n-=m;if(!it.n){n++;return false}}return true});return n};
C.canMerge=(s,a,b)=>{const x=s.board[a],y=s.board[b];return a!==b&&!!x&&!!y&&!x.b&&!y.b&&x.k===y.k&&x.l===y.l&&x.l<D.LMAX};
C.canStack=(s,a,b)=>{const x=s.board[a],y=s.board[b];return a!==b&&isMat(x)&&isMat(y)&&x.k===y.k&&y.n<D.STACK};
C.move=(s,a,b)=>{if(a===b||b>=C.cells(s)||fix(s,b)||!s.board[a])return null;
 if(C.canStack(s,a,b)){const x=s.board[a],y=s.board[b],m=Math.min(x.n,D.STACK-y.n);y.n+=m;x.n-=m;if(!x.n)s.board[a]=null;return {stack:m}}
 if(C.canMerge(s,a,b)){const it={k:s.board[a].k,l:s.board[a].l+1};s.board[a]=null;s.board[b]=it;s.made++;bump(s,'merge');return {merge:it,isNew:make(s,it)}}
 const t=s.board[b];s.board[b]=s.board[a];s.board[a]=t;return {swap:!!t}};
C.dump=(s,i)=>{const it=s.board[i];if(!it)return 0;const v=C.dumpVal(it);s.board[i]=null;s.coin+=v;led(s,'dump',v);return v};
C.dumpVal=it=>isMat(it)?Math.max(1,Math.floor(it.n*D.MAT[it.k][2]*.4)):Math.max(1,Math.round(D.COST[it.k]*Math.pow(2,it.l-1)*.5));
// 顾客：先想好一身真能搭出来的衣服，再从里面抽要求，所以一定有解。级别从「低低中中高」的签筒里抽，抽完再洗，保证穿插着来
C.reach=s=>Math.min(D.LMAX,1.5+.72*(C.lv(s)-1)); // 口碑这一级，客人最高会要到几级
const draw=s=>{if(!s.bag||!s.bag.length)s.bag=shuf([0,0,1,1,2]);return s.bag.pop()};
const level=(s,z,min=1)=>{const m=C.reach(s),[a,b]=[[1,Math.max(1,m*.4)],[m*.4,m*.75],[m*.75,m+.4]][z];return Math.max(min,Math.min(D.LMAX,Math.round(a+rnd()*(b-a))))};
const cat=s=>{const used=s.cust.filter(Boolean).map(c=>c.cat);return pick(D.CATS.filter(c=>!used.includes(c)))};
const byK=(a,b)=>KS.indexOf(a.k||a)-KS.indexOf(b.k||b);
C.newCust=(s,i)=>{const n=s.cust.filter(c=>c&&c.items).length;if(!(n<Math.min(C.slots(s)-1,3)&&(i>0&&!s.cn||s.cn&&rnd()<.55)))return C.newBuyer(s,i);return s.cn>2&&rnd()<.42&&C.newBrand(s,i)||C.newCustom(s,i)};
// 定制客：点名要货，级别要正好；头两单固定是条纹T恤和小鱼挎包。口碑 5 级起有人一次定两三件
C.newCustom=(s,i)=>{const L=C.lv(s),ks=KS.filter(k=>C.open(s,k)),z=draw(s);
 let items=[{k:pick(ks),l:level(s,z,2)}];if(s.cn===0)items=[{k:'T',l:2}];else if(s.cn===1)items=[{k:'B',l:2}];
 else if(L>=5&&z<2&&rnd()<.4){const m=L>=7&&rnd()<.35?2:1;ks.filter(k=>k!==items[0].k).sort(()=>rnd()-.5).slice(0,m).forEach(k=>items.push({k,l:Math.max(2,Math.min(items[0].l,level(s,z,2)))}))}
 items.sort(byK);s.cn++;const pay=Math.round(sum(items.map(C.val))*D.CUSTOM.rate);
 return s.cust[i]={id:s.uid++,cat:cat(s),want:items.map(t=>t.k),items,tags:[],budget:pay,dep:Math.round(pay*D.CUSTOM.dep),acc:0,wear:{},say:pick(D.ASK),t:0}};
// 指定品牌的客：只要正品，要的货一定正摆在品牌店里
C.newBrand=(s,i)=>{for(const x in D.SHOPS)if(C.shopOpen(s,x)&&!s.shop[x])stock(s);const m=C.reach(s)+1,w=wanted(s),a=Object.keys(s.shop).flatMap(x=>s.shop[x].filter(g=>g.n&&g.l<=m&&!w.some(t=>C.eq(t,{...g,b:1}))));if(!a.length)return null;
 const g=pick(a),t={k:g.k,l:g.l,b:1},pay=Math.round(C.val(t)*D.CUSTOM.brand);s.cn++;
 return s.cust[i]={id:s.uid++,cat:cat(s),br:1,want:[t.k],items:[t],tags:[],budget:pay,dep:Math.round(pay*.5),acc:0,wear:{},say:pick(D.ASKB),t:0}};
C.accept=(s,ci)=>{const c=s.cust[ci];if(!c||!c.items||c.acc)return 0;c.acc=1;s.coin+=c.dep;led(s,'made',c.dep);bump(s,'take');return c.dep};
// 还没接单、没穿衣服的客人可以请走，不扣口碑
C.refuse=(s,ci,now)=>{const c=s.cust[ci];if(!c||c.acc||Object.keys(c.wear).length)return false;s.cust[ci]=null;s.next[ci]=now+2500;return true};
// 定制还差多少：货架、仓库、正在缝的同类低级货都折成 1 级来算
C.lack=(s,it)=>{let n=Math.pow(2,it.l-1);const f=(b,c=1)=>{if(b&&!b.b&&b.k===it.k&&b.l<=it.l)n-=c*Math.pow(2,b.l-1)};for(let i=0;i<C.cells(s);i++)f(s.board[i]);s.inbox.forEach(b=>f(b));C.ms(s).forEach(w=>w.q.forEach(b=>f(b)));for(const x in s.wh.m)f(C.unkey(x),s.wh.m[x]);return Math.max(0,n)};
// 已接的单子正等着的成品，员工不许动
C.keep=s=>{const r=new Set();for(const c of s.cust)if(c&&c.acc)for(const t of c.items)if(!c.wear[t.k]){const i=s.board.findIndex((b,j)=>!r.has(j)&&C.eq(b,t));if(i>=0)r.add(i)}return r};
// 单子要用来合成的半成品也算上，奶油不许卖
C.hold=s=>{const r=C.keep(s),done=new Set(r);for(const c of s.cust)if(c&&c.acc&&!c.br)for(const t of c.items)if(!c.wear[t.k]){const g=[...done].find(j=>C.eq(s.board[j],t));if(g!==undefined){done.delete(g);continue}
 let n=2**(t.l-1);for(let l=t.l-1;l>0;l--)for(let i=0;i<C.cells(s)&&2**(l-1)<=n;i++){const b=s.board[i];if(b&&b.k===t.k&&b.l===l&&!b.b&&!r.has(i)){r.add(i);n-=2**(l-1)}}}if(s.bulk&&s.bulk.acc){let n=s.bulk.n-s.bulk.done;for(let i=0;i<C.cells(s)&&n>0;i++)if(!r.has(i)&&C.eq(s.board[i],s.bulk)){r.add(i);n--}}return r};
// 买成衣的客：有的只说感觉，有的讲究级别，有的只想省钱，有的要一整身
const adv=s=>!!s.made||s.prog.top>1; // 做出过 2 级货，客人才开始讲究
C.newBuyer=(s,i)=>{const L=C.lv(s),ks=KS.filter(k=>C.open(s,k)),z=draw(s),x=rnd();let n=1;
 if(ks.length>1&&rnd()<Math.min(.7,.2+L*.07))n=2;if(ks.length>2&&rnd()<Math.min(.4,(L-3)*.08))n=3;if(ks.length>3&&L>=6&&rnd()<.12)n=4;
 let min=0,max=0;if(L>=2&&adv(s)){if(z===0&&x<.5)max=1;else if(z>0&&x<.4)min=1}if(z===2&&min)n=Math.min(n,2);
 const want=ks.map(k=>[rnd(),k]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]).sort(byK),tar=want.map(k=>({k,l:adv(s)?level(s,z):1}));
 if(min){min=Math.min(...tar.map(t=>t.l));if(min<2)min=0}if(max)max=Math.max(...tar.map(t=>t.l));
 const tags=[];for(const t of tar){const o=C.tags(t).filter(x=>!tags.includes(x));if(o.length&&tags.length<((min||max)?rnd()<.5?1:0:3))tags.push(o.includes(s.hot)&&rnd()<.6?s.hot:pick(o))}
 if(!tags.length&&!min&&!max)tags.push(pick(C.tags(tar[0])));
 const b=sum(tar.map(C.val))*(1.05+rnd()*.25)*(min?1.2:1)*(1+(s.decor>=4?.1:0)+(s.decor>=6?.1:0));
 let say=min||max?pick(min?D.SAYMIN:D.SAYMAX).replace('#',min||max):pick(D.SAY[tags[0]]);const more=min||max?tags:tags.slice(1);if(more.length)say+=pick(D.AND)+more.map(t=>D.TAGS[t]).join('、')+'。';
 return s.cust[i]=Object.assign({id:s.uid++,cat:cat(s),want,tags,budget:Math.round(b),wear:{},say,t:0},min?{min}:{},max?{max}:{})};
C.look=(s,c)=>{if(c.items){const all=c.want.every(k=>c.wear[k]);return {hit:[],lv:0,val:c.budget,all,mood:all?'full':'ok',pay:c.budget-(c.acc?c.dep:0)}}
 const w=Object.values(c.wear),hit=c.tags.filter(t=>w.some(x=>C.tags(x).includes(t))),val=w.reduce((a,x)=>a+C.val(x),0),all=c.want.every(k=>c.wear[k]);
 const lv=w.length>0&&w.every(x=>lvOk(c,x)),mood=hit.length===c.tags.length&&all&&lv?'full':hit.length||lv&&!c.tags.length?'ok':'bad',m={full:1.25+(s.decor>=2?.1:0),ok:1,bad:.75}[mood],hot=Math.round(w.filter(x=>C.isHot(s,x)).reduce((a,x)=>a+C.val(x),0)*Math.min(1,val?c.budget/val:1)*D.HOT);
 return {hit,lv,val,all,mood,base:Math.min(val,c.budget),hot,pay:Math.round(Math.min(val,c.budget)*m)+hot,over:val>c.budget}};
// 崩飞的扣子跟着这件上衣走：c.pop={v 值多少,got 接到没}。上衣拿下来或换掉，接到的钱要退；退不够的，这位客人不再崩扣子（kept）
C.grab=(s,p)=>{if(!p||p.got||p.off)return 0;p.got=1;C.tip(s,p.v);return p.v};
const unpop=(s,c)=>{const p=c.pop;if(!p)return 0;const n=p.got?Math.min(p.v,s.coin):0;C.tip(s,-n);if(p.got&&n<p.v)c.kept=1;p.off=1;delete c.pop;return n};
C.dress=(s,ci,p)=>{const c=s.cust[ci],it=s.board[p];if(!c||!it)return {err:'none'};if(!c.want.includes(it.k))return {err:'want'};
 if(c.items&&!c.items.some(t=>C.eq(t,it)))return {err:'exact'};const dep=C.accept(s,ci);
 s.board[p]=c.wear[it.k]||null;c.wear[it.k]=it;const back=it.k==='T'?unpop(s,c):0;if(it.k==='T'&&adv(s)&&!c.kept&&rnd()<.3)c.pop={v:Math.max(2,Math.round(C.val(it)*.18)),got:0};return {it,pop:it.k==='T'&&c.pop||null,back,dep}};
C.undress=(s,ci,k)=>{const c=s.cust[ci];if(!c||!c.wear[k])return false;const i=C.vac(s);if(i<0)return false;s.board[i]=c.wear[k];delete c.wear[k];return {back:k==='T'?unpop(s,c):0}};
const finish=(s,ci,now,pay,mood,c)=>{const a=C.lv(s);s.coin+=pay;led(s,c&&c.items?'made':'sale',pay);led(s,mood==='full'?'full':'part',1);s.rep+=mood==='full'?2:mood==='ok'?1:0;if(!c||!c.items)bump(s,'deal');if(mood==='full')bump(s,'happy');
 s.cust[ci]=null;s.next[ci]=now+C.sign(s)[3];const b=C.lv(s);return {pay,mood,up:b>a?b:0}};
// 已接的单子不做了：定金全退，穿上的衣服回货架，客人走。位子空出来，下一位照样算在今天的人数里。最后几位退不起时差的先记账，不然会一直打不了烊
C.quit=(s,ci,now)=>{const c=s.cust[ci];if(!c||!c.acc)return {err:'none'};const short=Math.max(0,c.dep-s.coin);if(short&&s.tin<s.quo)return {err:'poor'};const w=Object.values(c.wear);if(C.free(s)<w.length)return {err:'full'};
 w.forEach(it=>s.board[C.vac(s)]=it);s.coin-=c.dep-short;s.debt+=short;led(s,'back',c.dep);const back=unpop(s,c);s.cust[ci]=null;s.next[ci]=now+2500;return {dep:c.dep,back}};
C.deal=(s,ci,now)=>{const c=s.cust[ci];if(!c||!Object.keys(c.wear).length)return null;const r=C.look(s,c);if(c.items&&!r.all)return null;if(c.items)bump(s,c.br?'br':'made');return Object.assign(finish(s,ci,now,r.pay,r.mood,c),{custom:!!c.items})};
C.decorate=s=>{const d=D.DECOR[s.decor];if(!d||!C.can(s,d[1]))return false;s.coin-=d[1];led(s,'inv',d[1]);s.decor++;return true};
C.hire=(s,k,now)=>{const p=s.staff[k],d=D.STAFF[k],c=p.lv?d.up:d.cost;if(p.lv>1||!C.can(s,c))return false;s.coin-=c;led(s,'inv',c);p.lv++;p.t=now;return true};
C.wake=(s,now)=>{const m=s.staff.mei;if(!m.nap)return false;m.nap=0;m.work=0;m.t=now;return true};
C.canOwn=(s,k)=>!s.fac[k]&&C.hearts(s,k)>=3&&C.can(s,D.SUP[k].buy);
C.own=(s,k,now)=>{if(!C.canOwn(s,k))return false;s.coin-=D.SUP[k].buy;led(s,'inv',D.SUP[k].buy);s.fac[k]={lv:1,n:20,t:now,sell:0,sold:0};return true};
C.facUp=(s,k)=>{const f=s.fac[k],c=f&&C.facCost(k,f.lv+1);if(!c||!C.can(s,c))return false;s.coin-=c;led(s,'inv',c);f.lv++;return true};
C.facCost=(k,lv)=>D.FAC[lv]?Math.round(D.SUP[k].buy*D.FAC[lv].x/100)*100:0;
// 大型纺织机 s.mill{lv,t,q:{k,l,n,done},st:{T3:12}}：料开工时一次付清（厂里有的不要钱，不够的从外面补），做好的先放在厂里，再叫车拉回店
C.millCost=s=>{const n=D.MILL[s.mill?s.mill.lv+1:1];return n?n[5]:0};
C.millUp=(s,now)=>{const c=C.millCost(s);if(!s.fac.C||!c||!C.can(s,c))return false;s.coin-=c;led(s,'inv',c);if(s.mill)s.mill.lv++;else s.mill={lv:1,t:now,q:null,st:{}};return true};
C.millN=s=>s.mill?sum(Object.values(s.mill.st)):0;
C.millTime=(s,l)=>D.MILL[s.mill.lv][2]*(1+.3*(l-1))*1000;
C.millNeed=(s,k,l,n)=>{const o=C.need(k,l);for(const m in o)o[m]=Math.ceil(o[m]*n*(1-D.MILL[s.mill.lv][8]));return o};
C.millPay=(s,k,l,n)=>{const o=C.millNeed(s,k,l,n);return sum(Object.keys(o).map(m=>C.matCost(s,m,o[m])))};
C.millGo=(s,k,l,n,now)=>{const w=s.mill;if(!w||w.q||!C.open(s,k)||n<1)return 'busy';const d=D.MILL[w.lv];if(l>d[1]||n>d[3])return 'busy';if(C.millN(s)+n>d[4])return 'full';const c=C.millPay(s,k,l,n);if(s.coin<c)return 'poor';
 const o=C.millNeed(s,k,l,n);for(const m in o)if(s.fac[m])s.fac[m].n=Math.max(0,s.fac[m].n-o[m]);else s.sup[m].n+=o[m];s.coin-=c;led(s,'buy',c);w.q={k,l,n,done:0};w.t=now;return ''};
// 同行批量订货 s.bulk{p 第几位同行,k,l,n,done,price,gift,acc}：bd 是下次来的日子，每七天抽一天；上一单没做完就往后推
const newBulk=(s,now)=>{const L=C.lv(s),k=pick(KS.filter(k=>C.open(s,k))),l=Math.max(1,Math.min(C.sewTop(s),Math.round(C.reach(s)*(.5+rnd()*.25)))),n=pick(s.mill?[[40,50,60],[50,60,80],[60,80,100]][s.mill.lv-1]:L<4?[12,15,18]:L<7?[18,24,30]:[30,36,48]);
 const o=C.need(k,l),price=Math.round(Math.max(sum(Object.keys(o).map(m=>o[m]*D.MAT[m][2]))*1.25,D.VAL(k,l)*D.BULK.rate));s.bulk={p:s.bp++%D.PEER.length,k,l,n,done:0,price,gift:Math.round(price*n*D.BULK.gift),acc:0}};
const peer=s=>{if((s.day-1)%7===0&&s.bd<s.day)s.bd=s.day+Math.floor(rnd()*7);if(s.day<s.bd||s.bdone===s.bd)return;if(s.bulk){s.bd=s.day+1;return}s.bdone=s.bd;newBulk(s)};
// 手上能交的件数：厂里、仓库、货架都算（同行自己开车去提），留下定制客等着要的
const bulkNeed=s=>s.cust.filter(c=>c&&c.acc&&!c.br&&c.items.some(t=>C.eq(t,s.bulk)&&!c.wear[t.k])).length;
C.bulkHave=s=>{const b=s.bulk,x=b.k+b.l;return Math.max(0,(s.mill&&s.mill.st[x]||0)+(s.wh.m[x]||0)+s.board.filter(i=>C.eq(i,b)).length-bulkNeed(s))};
C.bulkGive=s=>{const b=s.bulk;if(!b||!b.acc)return null;const n=Math.min(b.n-b.done,C.bulkHave(s)),x=b.k+b.l;if(!n)return null;let r=n;for(const m of [s.mill&&s.mill.st,s.wh.m])if(m&&m[x]){const y=Math.min(r,m[x]);r-=y;if(!(m[x]-=y))delete m[x]}
 for(let i=0;i<s.board.length&&r>0;i++)if(C.eq(s.board[i],b)){s.board[i]=null;r--}
 b.done+=n;const end=b.done>=b.n,pay=n*b.price+(end?b.gift:0);s.coin+=pay;led(s,'bulk',pay);if(end){bump(s,'bulk');s.bulk=null}return {n,pay,end}};
C.facPay=(k,lv)=>D.MAT[k][2]/2*D.FAC[lv].pay; // 批发一份材料赚多少
// 挑货：先满足要求，再尽量不超预算；只动 max 级以下。no=1 时不碰正品（奶油用）
C.pickFor=(s,c,max,no)=>{const out={},left=c.tags.slice();let bud=c.budget;const used=no?C.hold(s):C.keep(s);if(no&&s.held>=0)used.add(s.held); /* 玩家正拿着的也不碰 */
 for(const k of c.want){let best=-1,bs=-1e9;for(let i=0;i<C.cells(s);i++){const it=s.board[i];if(!it||it.k!==k||it.l>max||no&&it.b||!lvOk(c,it)||used.has(i))continue;
  const v=C.val(it),hit=C.tags(it).filter(t=>left.includes(t)).length,sc=hit*1e6-Math.abs(bud/c.want.length-v)*(v>bud?3:1)+(C.isHot(s,it)?v*D.HOT:0);if(sc>bs){bs=sc;best=i}}
  if(best>=0){out[k]=best;used.add(best);const it=s.board[best];bud-=C.val(it);C.tags(it).forEach(t=>{const j=left.indexOf(t);if(j>=0)left.splice(j,1)})}}
 return {out,left}};
// 裁缝猫线团：先缝定制缺的，再照单子 ls{哪类:几级，0 是不备} 备货，每样备到 caiKeep 件。料直接从仓库和货架拿，不碰玩家放进机器的；玩家备齐了料的机器让给玩家
C.caiMax=s=>Math.min(C.sewTop(s),s.staff.cai.lv>1?D.LMAX:3);
C.caiKeep=s=>s.staff.cai.lv>1?4:2;
C.caiOn=s=>s.staff.cai.lv>0&&!!s.staff.cai.on;
const have=(s,k,l)=>s.board.concat(s.inbox,...C.ms(s).map(w=>w.q)).filter(b=>b&&b.k===k&&b.l===l&&!b.b).length+(s.wh.m[k+l]||0);
const spare=(s,m)=>s.mat[m]+sum(s.board.map(b=>b&&b.k===m?b.n:0));
C.caiPlan=s=>{const m=C.caiMax(s),ok=(t,r)=>{const o=C.need(t.k,t.l);return Object.keys(o).every(x=>spare(s,x)-(r||0)>=o[x])},rest=Math.round(C.matCap(s)*.15); /* 备货时每种料留一点给定制 */let lack=0;
 for(const x of C.todo(s)){const t={k:x.t.k,l:aim(x,m)};if(!C.free(s)&&s.inbox.length)return {why:'space'};if(ok(t))return t;lack=1}
 const p=s.staff.cai.ls,a=KS.filter(k=>C.open(s,k)&&p[k]).map(k=>({k,l:Math.min(m,p[k])})).filter(t=>have(s,t.k,t.l)<C.caiKeep(s)).sort((x,y)=>have(s,x.k,x.l)-have(s,y.k,y.l));
 const b=s.bulk;if(!a.length&&b&&b.acc&&b.l<=m&&C.bulkHave(s)<b.n-b.done)a.push({k:b.k,l:b.l}); // 单子备齐了，帮忙做同行订的货
 if(!a.length)return {why:lack?'mat':'done'};if(C.free(s)<6)return {why:'space'};return a.find(t=>ok(t,rest))||{why:'mat'}};
const caiWork=(s,now)=>{const p=s.staff.cai;if(!C.caiOn(s)||now-p.t<(p.lv>1?1200:2500))return;const ms=C.ms(s),ns=p.lv>1?ms.map((w,n)=>n):[ms.length-1];
 for(const n of ns){if(ms[n].q.length||C.ready(s,n))continue;const t=C.caiPlan(s);if(!t.k)return;p.t=now;const o=C.need(t.k,t.l);
  for(const m in o){let x=o[m];const f=Math.min(x,s.mat[m]);s.mat[m]-=f;x-=f;s.board.forEach((b,i)=>{if(x&&b&&b.k===m){const y=Math.min(x,b.n);b.n-=y;x-=y;if(!b.n)s.board[i]=null}})}
  ms[n].q.push({k:t.k,l:t.l,by:1});ms[n].end=now+C.sewTime(s,t.l);return}};
// 每次 tick 推进时间，返回发生的事给界面放动画。hold=界面正在用的顾客，员工别抢
C.tick=(s,now,hold)=>{const ev=[];
 if(s.truck&&now>=s.truck.end){const t=s.truck;s.truck=null;for(const k in t.mat)for(let n=t.mat[k];n>0;n-=D.STACK)s.inbox.push({k,n:Math.min(n,D.STACK)});t.items.forEach(it=>s.inbox.push(it));for(const x in t.gar||{}){s.wh.m[x]=(s.wh.m[x]||0)+t.gar[x];see(s,C.unkey(x))}ev.push({e:'truck',n:t.box,g:C.gN({g:t.gar})})}
 C.ms(s).forEach((w,no)=>{while(w.q.length&&now>=w.end&&s.inbox.length<6){const q=w.q.shift(),it={k:q.k,l:q.l},i=s.inbox.length?-1:near(s,no);if(i<0)s.inbox.push(it);else s.board[i]=it;bump(s,'sew');ev.push({e:'sew',it,i,by:q.by,isNew:make(s,it)});w.end=w.q.length?Math.max(w.end,now-3e4)+C.sewTime(s,w.q[0].l):0}});
 if(s.inbox.length){const n=C.unpack(s);if(n)ev.push({e:'unpack',n})}
 for(let i=0;i<C.slots(s);i++){const c=s.cust[i];if(!c&&!s.shut&&now>=s.next[i]&&s.tin<s.quo){C.newCust(s,i).t=now;s.tin++;ev.push({e:'cust',i});if(s.tin===s.quo)ev.push({e:'last'})}}
 // 客人都来过了、最后一位也招呼完，就打烊
 if(!s.shut&&s.tin>=s.quo&&!s.cust.some(Boolean)){C.close(s);ev.push({e:'close'})}
 for(const k of D.STF)if(s.staff[k].lv&&s.staff[k].on&&!s.shut)s.staff[k].w=1;
 if(!s.shut)caiWork(s,now);
 if(!s.hike&&C.lv(s)>=3&&!s.fac.C){s.hike=1;ev.push({e:'hike'})}
 if(now-s.pt>75000){s.pt=now;for(const k of MS){const r=rnd();s.sup[k].f=r<.3?.8:r<.7?1:r<.9?1.2:1.4}if(++s.pc%2===0)stock(s);ev.push({e:'price'})}
 for(const i in D.SHOPS)if(!s.shop[i]&&C.shopOpen(s,i))stock(s);
 for(const k in s.fac){const f=s.fac[k],d=D.FAC[f.lv];let n=Math.floor((now-f.t)/(d.t*1000));if(n<1)continue;f.t+=n*d.t*1000;
  if(f.sell){const m=Math.min(n,d.whole-(f.sold||0)),c=m*C.facPay(k,f.lv);n-=m;if(m>0){f.sold=(f.sold||0)+m;s.coin+=c;led(s,'whole',c);ev.push({e:'whole',k,c,n:m})}}f.n=Math.min(d.max,Math.max(f.n,0)+(f.sell?0:n))}
 const w=s.mill;if(w&&w.q){const q=w.q,ms=C.millTime(s,q.l),n=Math.min(q.n-q.done,Math.floor((now-w.t)/ms));if(n>0){const it={k:q.k,l:q.l},x=C.id(it),isNew=make(s,it);w.t+=n*ms;q.done+=n;w.st[x]=(w.st[x]||0)+n;if(q.done>=q.n)w.q=null;if(isNew||!w.q)ev.push({e:'mill',it,isNew,end:!w.q,n:q.n})}}
 const a=s.staff.nai;if(a.lv&&a.on&&now-a.t>(a.lv>1?9000:18000)){a.t=now;
  for(let i=0;i<C.slots(s);i++){const c=s.cust[i];if(!c||c.items||i===hold||now-c.t<7000||Object.keys(c.wear).length)continue;const {out,left}=C.pickFor(s,c,a.lv>1?5:3,1);
   if(Object.keys(out).length<c.want.length||c.tags.length&&left.length===c.tags.length)continue;
   for(const k in out){c.wear[k]=s.board[out[k]];s.board[out[k]]=null}
   const r=C.look(s,c),wear=c.wear,cat=c.cat,x=finish(s,i,now,Math.round(Math.min(r.val,c.budget)*(a.lv>1?1:.9))+r.hot,r.mood);ev.push({e:'nai',i,wear,cat,...x});break}}
 const m=s.staff.mei;if(m.nap&&now>m.nap)C.wake(s,now);
 if(m.lv&&m.on&&!m.nap&&now-m.t>4500){m.t=now;let ok=0;
  // 店里客人要的、货架上没有、仓库里有：搬一件出来
  if(C.free(s)>3)for(let i=0;i<C.slots(s)&&!ok;i++){const c=s.cust[i];if(!c||c.items&&!c.acc)continue;for(const k of c.want){if(c.wear[k]||s.board.some(b=>b&&b.k===k&&C.fits(c,b)))continue;const x=Object.keys(s.wh.m).filter(x=>x[0]===k&&C.fits(c,C.unkey(x))&&(c.items||!x[2])).sort((a,b)=>Math.abs(C.val(C.unkey(a))-c.budget/c.want.length)-Math.abs(C.val(C.unkey(b))-c.budget/c.want.length))[0];if(x){const to=C.fetch(s,x);if(to>=0){ev.push({e:'mei',to});ok=1;break}}}}
 const kp=C.keep(s),top=m.lv>1?2:1,ls=s.staff.cai.ls;
  // 线团正在备的那几样、店里客人只要这么低级的，都别合掉
  const no=b=>s.bulk&&s.bulk.acc&&C.eq(b,s.bulk)||C.caiOn(s)&&Math.min(C.caiMax(s),ls[b.k])===b.l||s.cust.some(c=>c&&c.max===b.l&&c.want.includes(b.k)&&!c.wear[b.k]);
  for(let l=1;l<=top&&!ok;l++)for(let i=0;i<C.cells(s)&&!ok;i++)if(s.board[i]&&s.board[i].l===l&&i!==s.held&&!kp.has(i)&&!no(s.board[i]))for(let j=i+1;j<C.cells(s);j++)if(j!==s.held&&!kp.has(j)&&C.canMerge(s,i,j)){const r=C.move(s,j,i);ev.push({e:'mei',to:i,from:j,...r});ok=1;break}
  if(ok&&++m.work>=(m.lv>1?20:9)){m.nap=now+45000;ev.push({e:'nap'})}}
 s.last=now;return ev};
// 离开期间：只有工厂在动，最多算 4 小时
C.away=(s,now)=>{const gap=Math.min(now-s.last,4*36e5);let c=0;const lost=now-s.last-gap;
 for(const k in s.fac){const f=s.fac[k],d=D.FAC[f.lv];if(lost>0)f.t+=lost;if(f.sell){const n=Math.max(0,Math.floor((now-f.t)/(d.t*1000))),m=Math.min(n,d.whole-(f.sold||0));f.sold=(f.sold||0)+Math.max(0,m);c+=Math.max(0,m)*C.facPay(k,f.lv);f.t+=n*d.t*1000}}
 s.coin+=c;led(s,'whole',c);if(s.staff.mei.nap)C.wake(s,now);s.staff.nai.t=s.staff.mei.t=s.staff.cai.t=now;s.last=now;s.pt=now;return c};
g.CC=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
