/* ---- 5 内部標準液 ---- */
['i-u0','i-uf'].forEach(id=>$(id).innerHTML=cuOpts('mg/L'));$('i-uf').value='µg/L';
let im='fix';
$('i-mode').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;im=b.dataset.m;iCalc()});
function iCalc(){
  readCond();
  document.querySelectorAll('#i-mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===im));
  $('i-vfl').textContent=im==='fix'?'最終液量（定容量）':'試料の量（定容済み）';$('i-incl').hidden=im!=='add';const inc=im==='add'&&$('i-inc').checked;
  const c0=num($('i-c0').value),u0=$('i-u0').value,cf=num($('i-cf').value),uf=$('i-uf').value,add=num($('i-add').value)*($('i-addu').value==='uL'?0.001:1),Vf=num($('i-vf').value),Vw=num($('i-vw').value);
  const needM=mixed(u0,uf);$('i-mbox').hidden=!needM;const M=num($('i-m').value);
  const w=$('i-warn');w.hidden=true;
  const clear=m=>{$('i-out').textContent='–';$('i-sub').textContent=m;$('i-steps').innerHTML=$('i-calc').innerHTML=''};
  if(!(c0>0&&cf>0&&add>0&&Vf>0&&Vw>0))return clear('数値を確認してください');
  if(needM&&!(M>0))return clear('mol と質量の単位をまたぐので、分子量を入れてください');
  const Vt=inc?Vf+add:Vf; if(im==='fix'&&add>=Vf)return clear('添加量が最終液量以上になっています');
  const cw=cf*Vt/add; // 使用液の濃度（目標と同じ単位）
  const X=conv(c0,u0,uf,M)/cw;
  $('i-out').innerHTML=`${fmt(cw)}<small>${esc(uf)}</small>`;
  const alt=uf==='µg/L'&&cw>=1000?`${fmt(cw/1000)} mg/L と同じです。`:'';
  $('i-sub').textContent=`${alt}原液を ${fmt(X)} 倍に薄めた液です`;
  $('i-calc').innerHTML=`使用液 = ${fmt(cf)} ${esc(uf)} × ${fmt(Vt)} mL ÷ ${fa(add)} = <b>${fmt(cw)} ${esc(uf)}</b><br>検算：${fmt(cw)} × ${fa(add)} ÷ ${fmt(Vt)} mL = ${fmt(cw*add/Vt)} ${esc(uf)}`+(inc?`<br>試料 ${fmt(Vf)} mL ＋ 添加 ${fa(add)} ＝ 最終 ${fmt(Vt)} mL で計算しています。`:im==='add'?`<br>添加量による液量の増加は無視しています（添加後に定容と同じ計算）。無視による差は約 ${fmt(add/(Vf+add)*100,2)}%です。`:'');
  if(q(add)===0&&add<0.5){w.hidden=false;w.textContent='添加量が 0.5 mL 未満です。マイクロシリンジを使う場合は「分取・定容の条件」でオンにしてください。'}
  if(X<1){$('i-steps').innerHTML='';w.hidden=false;w.textContent='使用液の濃度が原液より高くなります。添加量を増やすか、最終濃度を下げてください。';return}
  if(X<1.0001){$('i-steps').innerHTML='<li>原液をそのまま使用液として使えます。</li>';return}
  const p=pick(plan(X,Vw));
  if(!p){$('i-steps').innerHTML='';w.hidden=false;w.textContent='この条件では3段階までの希釈で使用液を作れません。使用液を作る量やフラスコの条件を見直してください。';return}
  $('i-steps').innerHTML=stepsHTML(p,'原液',c0,esc(u0))+`<li>試験液ごとに使用液を <b>${fa(add)}</b>（${tool(add)}）加える${im==='fix'?`→ ${fmt(Vf)} mL に定容`:''}</li>`;
}
['i-c0','i-cf','i-add','i-vf','i-vw','i-m'].forEach(id=>$(id).addEventListener('input',iCalc));['i-u0','i-uf','i-addu','i-inc'].forEach(id=>$(id).addEventListener('change',iCalc));

function all(){readCond();iCalc()}
$('cond').addEventListener('change',all);all();
