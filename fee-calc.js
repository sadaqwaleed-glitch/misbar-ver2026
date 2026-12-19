/* حاسبة الأتعاب في ملف القضية: المتفق عليه، المدفوع، المتبقي، ومعاينة دفعة جديدة قبل تسجيلها.
   الحساب نفسه المستعمل في شريط القضية (case-hub.js): أتعاب القضية إن سُجّلت لها، وإلا أتعاب الموكل الإجمالية. */
(function(){
 if(typeof V==='undefined'||typeof V.case!=='function')return;
 const esc2=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=(n,cur)=>{try{return window.MQ_CUR&&MQ_CUR.fmt?MQ_CUR.fmt(n,cur):Number(n||0).toLocaleString('en-US')}catch(e){return String(n)}};
 function feeOf(k){const c=(typeof C==='function'&&C(k.client))||{},cs=(typeof cases!=='undefined'?cases:[]).filter(x=>x.client===k.client);
  const kp=(c.payments||[]).filter(p=>p.k===k.id).reduce((t,p)=>t+(+p.amount||0),0),own=(+k.fee||0)>0;
  const fee=own?+k.fee:+c.fee||0,paid=own?kp:+c.paid||0;return {fee,paid,due:Math.max(0,fee-paid),over:Math.max(0,paid-fee),own,shared:!own&&cs.length>1,cur:c.cur,client:k.client}}
 const FC={open:false};
 function panel(k){const f=feeOf(k),pct=f.fee?Math.min(100,Math.round(f.paid/f.fee*100)):0;
  const cell=(t,v,col)=>`<div style="flex:1;min-width:130px;padding:10px 12px;border-radius:12px;background:#fff;border:1px solid #e5dccb"><small style="color:#7a6f5f">${t}</small><div class="num" style="font-size:20px;font-weight:900;color:${col||'#1f2a44'}">${v}</div></div>`;
  return `<details class="fee-calc" ${FC.open?'open':''} style="margin:10px 0;border:1px solid #e5dccb;border-radius:14px;background:#fbf8f1;padding:0 14px">
  <summary style="cursor:pointer;padding:10px 0;font-weight:800;color:#1f2a44">🧮 حاسبة الأتعاب <small style="font-weight:600;color:#7a6f5f">· المتبقي ${f.due?fmt(f.due,f.cur):'لا شيء'}</small></summary>
  <div style="padding:0 0 14px">
   <div style="display:flex;gap:10px;flex-wrap:wrap">${cell('المتفق عليه',fmt(f.fee,f.cur))}${cell('المدفوع',fmt(f.paid,f.cur),'#2e7d4f')}${cell(f.over?'دُفع زيادة':'المتبقي',fmt(f.over||f.due,f.cur),f.over?'#b26b00':f.due?'#b3261e':'#2e7d4f')}</div>
   <div style="margin:10px 0 4px;height:9px;background:#eee6d3;border-radius:6px;overflow:hidden"><div style="width:${pct}%;height:100%;background:#2e7d4f"></div></div>
   <small style="color:#7a6f5f">نسبة السداد ${pct}%${f.own?' · أتعاب هذه القضية':' · '+(f.shared?'الأتعاب مسجلة على مستوى الموكل (له أكثر من قضية)':'أتعاب الموكل')}${f.fee?'':' · لم تُسجَّل أتعاب متفق عليها بعد'}</small>
   <div style="display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-top:10px">
    <label style="font-size:13px">دفعة جديدة (معاينة)<input class="field num" id="fcPay" type="number" min="0" step="any" dir="ltr" style="max-width:160px" placeholder="0"></label>
    <div id="fcAfter" style="font-size:13px;padding-bottom:8px;color:#1f2a44"></div>
    <button type="button" class="btn sm pri" data-act="hubPay" data-v="${esc2(f.client)}" style="margin-inline-start:auto">تسجيل دفعة</button>
   </div></div></details>`}
 const v0=V.case;
 V.case=function(){let h=v0.apply(this,arguments);try{const k=typeof K==='function'&&S&&K(S.caseId);if(!k)return h;
  const i=h.indexOf('class="hub-strip"');let at=-1;if(i>=0){const j=h.indexOf('\n </div>',i);if(j>0)at=j+8}
  const p=panel(k);h=at>0?h.slice(0,at)+p+h.slice(at):h+p}catch(e){try{window.MQ_report&&MQ_report('fee-calc',e)}catch(x){}}return h};
 document.addEventListener('toggle',e=>{if(e.target&&e.target.classList&&e.target.classList.contains('fee-calc'))FC.open=e.target.open},true);
 document.addEventListener('input',e=>{if(!e.target||e.target.id!=='fcPay')return;const out=document.getElementById('fcAfter');if(!out)return;
  const k=typeof K==='function'&&K(S.caseId);if(!k)return;const f=feeOf(k),n=Math.max(0,Number(e.target.value)||0),rest=f.fee-f.paid-n;
  out.innerHTML=n?(rest>=0?'المتبقي بعد الدفعة: <b class="num">'+fmt(rest,f.cur)+'</b>':'<b style="color:#b26b00">تزيد على المتبقي بمقدار '+fmt(-rest,f.cur)+'</b>'):''});
 window.MQ_feeOf=feeOf;window.MQ_feePanel=panel;
})();
