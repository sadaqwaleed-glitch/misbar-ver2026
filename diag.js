/* تشخيص الواجهة وحمايتها — يُحمَّل آخر السكربتات:
   1) حارس إعادة الدخول: إن استُدعي render() أثناء رسم سابق (حلقة: عرض يطلب إعادة الرسم وهو يُرسم) يؤجَّل الاستدعاء بدل تراكم المكدس.
   2) كل خطأ رسم أو خطأ عام أو وعد مرفوض يُرسل بمكدسه إلى الخادم (data/client-errors.log). */
(function(){
 let sent=0;
 const send=(kind,e,extra)=>{try{if(sent++>30)return;const b=JSON.stringify({kind,view:(()=>{try{return S.view}catch(x){return ''}})()||'',msg:String(e&&e.message||e).slice(0,300),stack:String(e&&e.stack||'').slice(0,6000),extra:String(extra||'').slice(0,2000)});
  fetch('/api/admin/misbar/client-error',{method:'POST',headers:{'content-type':'application/json'},body:b,keepalive:true}).catch(()=>{})}catch(x){}};
 window.MQ_report=send;
 addEventListener('error',ev=>{if(ev&&(ev.error||ev.message))send('error',ev.error||ev.message,(ev.filename||'')+':'+(ev.lineno||''))});
 addEventListener('unhandledrejection',ev=>send('promise',ev&&ev.reason));
 const guard=(name,max)=>{const f0=window[name];if(typeof f0!=='function'||f0.__guarded)return;let depth=0,queued=false;
  const g=function(){if(depth>=max){if(!queued){queued=true;send(name+'-reentry',new Error(name+'() re-entered '+depth+' times while view '+((()=>{try{return S.view}catch(x){return ''}})()||'')+' was rendering'));setTimeout(()=>{queued=false;try{window[name]()}catch(x){}},0)}return}
   depth++;try{return f0.apply(this,arguments)}finally{depth--}};
  g.__guarded=true;window[name]=g};
 guard('render',3);guard('drawNav',3);
})();
