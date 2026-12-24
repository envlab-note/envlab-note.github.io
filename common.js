const $=id=>document.getElementById(id);
const num=v=>{v=String(v).trim().replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/,/g,'');return v===''?NaN:Number(v)};
const fmt=(x,s=3)=>{if(!isFinite(x))return'–';if(x===0)return'0';const a=Math.abs(x);if(a>=1e9||a<1e-4)return x.toExponential(s-1);const d=Math.max(0,s-1-Math.floor(Math.log10(a)+1e-9));return x.toFixed(Math.min(d,6))};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const LINK={acid:'../acid/',dilution:'../dilution/'};
/* 濃度の単位（m=質量系 g/L基準, n=物質量系 mol/L基準） */
const CU=[["mg/L","m",1e-3],["µg/L","m",1e-6],["g/L","m",1],["mg/mL","m",1],["µg/mL","m",1e-3],["ng/mL","m",1e-6],["%（w/v）","m",10],["mol/L","n",1],["mmol/L","n",1e-3],["µmol/L","n",1e-6]];
const cuOpts=sel=>CU.map(u=>`<option${u[0]===sel?' selected':''}>${u[0]}</option>`).join('');
const cuG=u=>CU.find(x=>x[0]===u);
function conv(v,u,t,M){const a=cuG(u),b=cuG(t);let x=v*a[2];if(a[1]!==b[1]){if(!(M>0))return NaN;x=a[1]==='n'?x*M:x/M}return x/b[2]}
const mixed=(...us)=>new Set(us.map(u=>cuG(u)[1])).size>1;

/* ---- 分取・定容の条件（共通） ---- */
const P_ML=[0.5,1,2,3,4,5,10,15,20,25,50,100],S_UL=[1,2,5,10,20,25,50,100,200,250,500];
const FLASKS=[1,2,5,10,20,25,50,100,200,250,500,1000],FL_ON=[10,25,50,100,200,500,1000];
if($('c-fl'))$('c-fl').innerHTML=FLASKS.map(v=>`<label><input type="checkbox" value="${v}"${FL_ON.includes(v)?' checked':''}>${v}</label>`).join('');
const near=(x,arr)=>arr.some(v=>Math.abs(v-x)<=v*1e-6);
let C;
function readCond(){if(!$('c-pref')){C={pref:5,syr:false,fl:FL_ON};return}C={pref:num($('c-pref').value),syr:$('c-syr').checked,fl:[...document.querySelectorAll('#c-fl input:checked')].map(i=>+i.value)};
  const fl=C.fl.length?`${Math.min(...C.fl)}〜${Math.max(...C.fl)} mL`:'なし';$('c-sum').textContent=`${C.pref} mL以上を優先・シリンジ${C.syr?'あり':'なし'}・フラスコ ${fl}`}
// 分取量の評価（0は不可）
function q(a){if(!(a>0))return 0;let s;if(a>=C.pref)s=3;else if(a>=0.5-1e-9)s=1.5;else if(C.syr&&a>=0.001-1e-9)s=4;else return 0;if(a>=0.5-1e-9?near(a,P_ML):near(a*1000,S_UL))s+=1;return s}
const fa=a=>a<0.5?`${fmt(a*1000)} µL`:`${fmt(a)} mL`;
const tool=a=>a<0.5?'マイクロシリンジ':near(a,P_ML)?'ホールピペット':'メスピペット';
// 希釈倍率Xを仕上がりV mLにする段階希釈の案（1〜3段階それぞれの最良案）
function plan(X,V){const best=[null,null,null],PEN=4.5;
  const A=P_ML.concat(C.syr?S_UL.map(u=>u/1000):[]);
  const take=st=>{let sc=0;for(const x of st){const v=q(x.a);if(!v)return;sc+=v}sc+=-PEN*(st.length-1)-0.0005*st.reduce((t,x)=>t+x.F,0);const k=st.length-1;if(!best[k]||sc>best[k].sc)best[k]={st,sc}};
  if(X>=1)take([{a:V/X,F:V,f:X}]);
  for(const F1 of C.fl)for(const a1 of A){if(a1>F1/4)continue;const f1=F1/a1,r1=X/f1;if(r1<2)continue;const s1={a:a1,F:F1,f:f1};
    take([s1,{a:V/r1,F:V,f:r1}]);
    for(const F2 of C.fl)for(const a2 of A){if(a2>F2/4)continue;const f2=F2/a2,r2=r1/f2;if(r2<2)continue;take([s1,{a:a2,F:F2,f:f2},{a:V/r2,F:V,f:r2}])}}
  return best}
const pick=b=>b.reduce((m,p)=>p&&(!m||p.sc>m.sc+1e-9)?p:m,null);
// 手順の文章。c0とuを渡すと各段の濃度も書く
function stepsHTML(p,src,c0,u){let cum=1;return p.st.map((x,n)=>{cum*=x.f;const last=n===p.st.length-1,from=n===0?src:`中間液${n}`;
  return `<li>${p.st.length>1?n+1+'段目：':''}${from}を <b>${fa(x.a)}</b>（${tool(x.a)}）分取し、${fmt(x.F)} mL の全量フラスコで定容${last?'':`→ 中間液${n+1}`}（${last&&p.st.length>1?'合計 ':''}${fmt(cum)} 倍${c0!=null?`、${fmt(c0/cum)} ${u}`:''}）</li>`}).join('')}

/* 共通：数値ボタン */
document.querySelectorAll('.seg[data-for]').forEach(seg=>{const inp=$(seg.dataset.for);seg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;inp.value=b.dataset.x;inp.dispatchEvent(new Event('input',{bubbles:true}))});const mark=()=>seg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',num(b.dataset.x)===num(inp.value)));inp.addEventListener('input',mark);mark()});
document.querySelectorAll('form').forEach(f=>f.addEventListener('submit',e=>e.preventDefault()));

