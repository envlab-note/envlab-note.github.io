/* ---- 4 標準液列 ---- */
['s-u','s-m1u','s-m2u','s-m3u'].forEach(id=>$(id).innerHTML=cuOpts('mg/L'));$('s-lu').innerHTML=cuOpts('µg/L');
let sm='auto';
$('s-mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sm=b.dataset.m;sCalc()});
const L=['A','B','C'];
// 標準液ごとに、最も分取しやすい分取元を選ぶ
function assign(list,src,V){return list.map(c=>{if(c===0)return{c,blank:true};let b=null;src.forEach((s,i)=>{const a=c*V/s.c;if(a>V/2+1e-9)return;const v=q(a);if(v&&(!b||v>b.v||(v===b.v&&a>b.a)))b={c,i,a,v}});return b||{c,bad:true}})}
function evalSet(list,src,V){const r=assign(list,src,V);let sc=0;for(const x of r){if(x.blank)continue;sc+=x.bad?-50:x.v}return{r,sc}}
function sCalc(){
  readCond();
  document.querySelectorAll('#s-mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===sm));
  $('s-manbox').hidden=sm!=='man';$('s-vibox').hidden=sm==='none';
  const c0=num($('s-c0').value),u0=$('s-u').value,lu=$('s-lu').value,V=num($('s-v').value),Vi=num($('s-vi').value);
  const man=[1,2,3].map(i=>({c:num($('s-m'+i).value),u:$('s-m'+i+'u').value})).filter(x=>x.c>0);
  const needM=mixed(u0,lu,...(sm==='man'?man.map(x=>x.u):[]));$('s-mbox').hidden=!needM;const M=num($('s-m').value);
  const list=$('s-list').value.split(/[,，、\s]+/).map(num).filter(x=>isFinite(x)&&x>0);
  $('s-count').textContent=list.length?`${list.length} 点`:'';
  const w=$('s-warn');w.hidden=true;const ws=[];
  const clear=m=>{$('s-tab').innerHTML=$('s-prep').innerHTML='';$('s-calc').textContent=m};
  if(!(c0>0)||!(V>0)||(sm!=='none'&&!(Vi>0))||!list.length)return clear('数値を確認してください');
  if(needM&&!(M>0))return clear('mol と質量の単位をまたぐので、分子量を入れてください');
  const S0=conv(c0,u0,lu,M);
  let src=[{c:S0,name:'原液'}],res;
  if(sm==='none'){res=evalSet(list,src,V)}
  else if(sm==='man'){
    const ms=man.map(x=>({c:conv(x.c,x.u,lu,M),show:`${fmt(x.c)} ${x.u}`})).sort((a,b)=>b.c-a.c);
    ms.forEach((m,n)=>{let b=null;src.forEach((s,i)=>{const a=m.c*Vi/s.c;if(a>Vi/2+1e-9)return;const v=q(a);if(v&&(!b||v>b.v||(v===b.v&&a>b.a)))b={i,a,v}});src.push({c:m.c,name:'中間液'+L[n],show:m.show,from:b?b.i:null,a:b?b.a:null})});
    res=evalSet(list,src,V)}
  else{ // 自動：中間液0〜3種類を全部試す
    const A=P_ML.concat(C.syr?S_UL.map(u=>u/1000):[]).filter(a=>a<=Vi/4+1e-9);
    const round=c=>{const m=c/10**Math.floor(Math.log10(c)+1e-9);return [1,2,5,10].some(r=>Math.abs(m-r)<1e-6)?1:0};let best=evalSet(list,src,V);best.src=src;
    const rec=(cur,k,ps)=>{if(k===3)return;cur.forEach((s,i)=>{for(const a of A){const c=s.c*a/Vi,p2=ps+q(a)+round(conv(c,lu,u0,M));const nx=cur.concat([{c,from:i,a}]);const e=evalSet(list,nx,V);e.sc+=p2-4.5*(k+1);
      if(e.sc>best.sc+1e-9){best=e;best.src=nx}rec(nx,k+1,p2)}})};
    rec(src,0,0);src=best.src;res=best;
    // 使われていない中間液を除く
    const used=new Set();res.r.forEach(x=>{if(x.i!=null)used.add(x.i)});let ch=true;while(ch){ch=false;src.forEach((s,i)=>{if(used.has(i)&&s.from!=null&&!used.has(s.from)){used.add(s.from);ch=true}})}
    src.forEach((s,i)=>{if(i>0){s.name='中間液'+L[i-1];s.show=`${fmt(conv(s.c,lu,u0,M))} ${u0}`}});
  }
  // 中間液の作り方
  $('s-plab').hidden=src.length<2;
  $('s-prep').innerHTML=src.slice(1).map(s=>s.from==null?`<li>${s.name}（${esc(s.show)}）：<span style="color:var(--warn)">1回の希釈では作れません。<a href="${LINK.dilution}">希釈ページ</a>で段階希釈を計算してください。</span></li>`:`<li>${s.name}（<b>${esc(s.show)}</b>）：${src[s.from].name}を <b>${fa(s.a)}</b> 分取し、${fmt(Vi)} mL に定容（${fmt(Vi/s.a)} 倍）</li>`).join('');
  const rows=res.r,mx=Math.max(...rows.map(r=>r.a||0),1e-12);
  $('s-tab').innerHTML=`<thead><tr><th>濃度（${esc(lu)}）</th><th>分取元</th><th>分取量</th><th style="width:30%"></th></tr></thead><tbody>`+rows.map(r=>r.blank?`<tr><td class="n">0</td><td class="blank" colspan="3">ブランク（分取なし、水だけで定容）</td></tr>`:r.bad?`<tr class="bad"><td class="n">${fmt(r.c)}</td><td colspan="3">条件に合う分取元がありません</td></tr>`:`<tr${r.a<C.pref?' style="color:var(--mute)"':''}><td class="n">${fmt(r.c)}</td><td>${src[r.i].name}</td><td class="n"><b>${fa(r.a)}</b></td><td><div class="bar" style="width:${(r.a/mx*100).toFixed(1)}%"></div></td></tr>`).join('')+'</tbody>';
  if(rows.some(r=>r.bad))ws.push(sm==='none'?'赤字の行は原液から直接では作れません。中間液を「自動で決める」にしてください。':'赤字の行は、分取量が条件（0.5 mL以上、または仕上がり量の半分以下）に合いません。中間液の濃度を見直してください。');
  if(ws.length){w.hidden=false;w.textContent=ws.join(' ')}
  const use=src.map((s,i)=>({s,v:rows.filter(r=>r.i===i).reduce((t,r)=>t+r.a,0)})).filter(x=>x.v>0);
  $('s-calc').innerHTML=`分取量 = 標準液の濃度 × ${fmt(V)} mL ÷ 分取元の濃度<br>使用量の合計：`+use.map(x=>`${x.s.name} <b>${fa(x.v)}</b>`).join('、')+'';
  $('s-unit').textContent=`単位：原液は ${u0}、標準液列は ${lu}`+(u0!==lu&&!needM?`（1 ${u0} = ${fmt(conv(1,u0,lu))} ${lu}）`:'')+'。分取量は mL と µL の表示に注意してください。';
  $('s-legend').textContent=rows.some(r=>r.a&&r.a<C.pref)?`灰色の行は、分取量が ${C.pref} mL 未満です（量れますが誤差が大きくなりやすい量）。`:'';
}
['s-c0','s-vi','s-v','s-list','s-m','s-m1','s-m2','s-m3'].forEach(id=>$(id).addEventListener('input',sCalc));['s-u','s-lu','s-m1u','s-m2u','s-m3u'].forEach(id=>$(id).addEventListener('change',sCalc));

function all(){readCond();sCalc()}
$('cond').addEventListener('change',all);all();
