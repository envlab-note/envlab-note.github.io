/* ---- 3 % 換算 ---- */
const S=[["塩化ナトリウム NaCl",58.44,1],["水酸化ナトリウム NaOH",40.00,1],["塩化水素 HCl（塩酸の溶質）",36.46,1,"L"],["硫酸 H₂SO₄",98.08,2,"L"],["硝酸 HNO₃",63.01,1,"L"],["酢酸 CH₃COOH",60.05,1,"L"],["炭酸ナトリウム Na₂CO₃",105.99,2],["しゅう酸ナトリウム Na₂C₂O₄",134.00,2],["過マンガン酸カリウム KMnO₄",158.03,5,"",'過マンガン酸カリウムの価数 5 は、酸性での酸化還元反応（MnO₄⁻ → Mn²⁺）での値です。'],["チオ硫酸ナトリウム五水和物",248.18,1],["EDTA二ナトリウム二水和物",372.24,1],["グルコース C₆H₁₂O₆",180.16,1],["その他",null,1]];
const U=[["wv","%（w/v）"],["ww","%（w/w）"],["gL","g/L"],["mgL","mg/L"],["ugL","µg/L"],["M","mol/L"],["mM","mmol/L"],["N","N（規定）"]];
$('p-sub').innerHTML=S.map((s,i)=>`<option value="${i}">${s[0]}${s[1]?`（${s[1].toFixed(2)}）`:''}</option>`).join('');
$('p-cu').innerHTML=U.map(u=>`<option value="${u[0]}">${u[1]}</option>`).join('');
function pPick(){const s=S[+$('p-sub').value];$('p-m').value=s[1]?s[1].toFixed(2):'';$('p-n').value=s[2];if(s[1]==null)$('p-more').open=true;pCalc()}
function pCalc(){
  const c=num($('p-c').value),u=$('p-cu').value,M=num($('p-m').value),n=num($('p-n').value),d=num($('p-d').value),V=num($('p-v').value);
  const sx=S[+$('p-sub').value],pw=$('p-warn'),pn=$('p-note');
  pw.hidden=sx[3]!=='L';if(sx[3]==='L')pw.innerHTML=`この「溶かす量」は純物質（${esc(sx[0].split(' ')[0])} 100%）の質量です。<b>市販の${sx[0].includes('HCl')?'塩酸':esc(sx[0].split(' ')[0])}を量る量ではありません。</b>市販品から作るときは<a href="${LINK.acid}">酸・アルカリの調製ページ</a>を使ってください。`;
  const notes=[];if(/水和物/.test(sx[0]))notes.push('水和物は、水和水を含めた分子量で計算しています。');if(sx[4])notes.push(sx[4]);if(u==='ww')notes.push('%（w/w）の換算には溶液の密度を使います。下の「分子量・価数・密度」で密度を確認してください（薄い水溶液なら 1.00）。');pn.hidden=!notes.length;pn.textContent=notes.join(' ');if(u==='ww')$('p-more').open=true;
  if(!(c>=0)||!(M>0)||!(n>0)||!(d>0)||!(V>0)){$('p-out').textContent='–';$('p-sub2').textContent=sx[1]==null?'下の「分子量・価数・密度」に分子量を入力してください':'数値を確認してください';$('p-tab').innerHTML='';return}
  const toG={wv:c*10,ww:c*d*10,gL:c,mgL:c/1000,ugL:c/1e6,M:c*M,mM:c*M/1000,N:c/n*M}[u];
  const from={wv:toG/10,ww:toG/(d*10),gL:toG,mgL:toG*1000,ugL:toG*1e6,M:toG/M,mM:toG/M*1000,N:toG/M*n};
  const g=toG*V/1000;
  $('p-lab').textContent=`${fmt(V)} mL 作るときに溶かす量${sx[3]==='L'?'（純物質として）':''}`;
  $('p-out').innerHTML=g<1?`${fmt(g*1000)}<small>mg</small>`:`${fmt(g)}<small>g</small>`;
  $('p-sub2').textContent=`${fmt(c)} ${U.find(x=>x[0]===u)[1]} ＝ ${fmt(toG)} g/L`;
  $('p-tab').innerHTML='<thead><tr><th>単位</th><th>値</th></tr></thead><tbody>'+U.map(x=>`<tr${x[0]===u?' style="font-weight:700"':''}><td>${x[1]}</td><td class="n">${fmt(from[x[0]],4)}</td></tr>`).join('')+'</tbody>';
}
$('p-sub').addEventListener('change',pPick);$('p-cu').addEventListener('change',pCalc);
['p-c','p-m','p-n','p-d','p-v'].forEach(id=>$(id).addEventListener('input',pCalc));
pPick();

