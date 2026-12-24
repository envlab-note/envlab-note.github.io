/* ---- 2 薄め方 ---- */
let dm='x',dk=0; // dk: 0=自動, 1〜3=段階数を固定
$('d-c1u').innerHTML=cuOpts('mg/L');$('d-c2u').innerHTML=cuOpts('mg/L');
$('d-mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;dm=b.dataset.m;dk=0;dCalc()});
$('d-alt').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;dk=+b.dataset.k;dCalc()});
function dCalc(){
  readCond();
  document.querySelectorAll('#d-mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===dm));
  $('d-xbox').hidden=dm!=='x';$('d-abbox').hidden=dm!=='ab';$('d-cbox').hidden=dm!=='c';
  const c1u=$('d-c1u').value,c2u=$('d-c2u').value,needM=dm==='c'&&mixed(c1u,c2u);$('d-mbox').hidden=!needM;
  const V=num($('d-v').value);let X,src='',c1=null,c2;const w=$('d-warn');w.hidden=true;
  const clear=m=>{$('d-out').textContent='–';$('d-sub').textContent=m;$('d-steps').innerHTML=$('d-alt').innerHTML=''};
  if(dm==='x'){X=num($('d-x').value);src=`希釈倍率 ${fmt(X)} 倍`}
  else if(dm==='ab'){const a=num($('d-a').value),b=num($('d-b').value);X=(a+b)/a;src=`(${fmt(a)}+${fmt(b)}) は ${fmt(X)} 倍`}
  else{c1=num($('d-c1').value);c2=num($('d-c2').value);if(needM&&!(num($('d-m').value)>0))return clear('mol と質量の単位をまたぐので、分子量を入れてください');X=conv(c1,c1u,c2u,num($('d-m').value))/c2;c1=X*c2;src=`${fmt(num($('d-c1').value))} ${c1u} → ${fmt(c2)} ${c2u} は ${fmt(X)} 倍`+(c1u!==c2u&&!needM?`（1 ${c1u} = ${fmt(conv(1,c1u,c2u))} ${c2u} として計算）`:'')}
  if(!(X>=1)||!(V>0))return clear(dm==='c'&&X<1?'目標の濃度が原液より高くなっています':'倍率は1以上、仕上がり量は0より大きい値にしてください');
  const jis=r=>Math.abs(r-Math.round(r))<1e-6?`(1+${Math.round(r)})`:`約 (1+${fmt(r)})`;
  const B=plan(X,V),auto=pick(B);if(dk&&!B[dk-1])dk=0;const p=dk?B[dk-1]:auto;
  if(!p){clear('この条件では、3段階までの希釈で分取量を確保できません。');w.hidden=false;w.textContent='使えるフラスコを増やす、仕上がり量を増やす、マイクロシリンジを使う、のいずれかを試してください。';return}
  const k=p.st.length;
  $('d-lab').textContent=k===1?'原液の分取量':k===2?'分取量（1段目 → 2段目）':'分取量（1段目 → 2段目 → 3段目）';
  $('d-out').classList.toggle('multi',k>1);
  $('d-out').innerHTML=p.st.map(x=>{const t=fa(x.a).split(' ');return `${t[0]}<small>${t[1]}</small>`}).join(' → ');
  $('d-sub').textContent=`${src}。JIS の表記では ${jis(X-1)}`+(k>1?`。${p.st.map(x=>fmt(x.f)+' 倍').join(' × ')} の${k}段階`:'');
  $('d-steps').innerHTML=stepsHTML(p,'原液',dm==='c'?num($('d-c1').value):null,c1u);
  const one=V/X;
  if(k===1&&one<C.pref&&!B[1]&&!B[2]){w.hidden=false;w.textContent=`分取量が ${C.pref} mL 未満ですが、段階を分ける案は条件に合いませんでした。`}
  if(dm==='x')$('d-steps').insertAdjacentHTML('beforeend',`<li style="list-style:none;margin-left:-1.4em" class="note">参考：「1:${fmt(X)}」を原液1＋水${fmt(X)}と読む場合は ${fmt(X+1)} 倍です。</li>`);
  $('d-alt').innerHTML='<div class="lab">ほかの案（押すと切り替わります）</div><div class="scroll"><table><tbody>'+B.map((b,i)=>b?`<tr class="${b===p?'on':''}"><td>${i+1}段階</td><td class="n">${b.st.map(x=>fa(x.a)).join(' → ')}</td><td>${b===p?'表示中':`<button type="button" data-k="${i+1}">この案にする</button>`}</td></tr>`:`<tr><td>${i+1}段階</td><td class="note" colspan="2">条件に合う案なし</td></tr>`).join('')+'</tbody></table></div>'+(dk?'<p class="note" style="margin:6px 0 0"><button type="button" data-k="0" style="all:unset;color:var(--cobalt);cursor:pointer;text-decoration:underline">おすすめの案に戻す</button></p>':'');
}
['d-x','d-a','d-b','d-c1','d-c2','d-v','d-m'].forEach(id=>$(id).addEventListener('input',()=>{dk=0;dCalc()}));['d-c1u','d-c2u'].forEach(id=>$(id).addEventListener('change',()=>{dk=0;dCalc()}));

function all(){readCond();dCalc()}
$('cond').addEventListener('change',all);all();
