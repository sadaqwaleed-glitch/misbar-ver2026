/* ── مستكشف أنطولوجيا التشريعات الفلسطينية (حُجّة / هايدرا V2.5) داخل منصة ميثاق ── */
(function () {
  const HY = { data: null, busy: false, tab: 'concepts', branch: '', q: '', sel: null };

  const BRANCH_AR = {
    civil: 'القانون المدني والالتزامات',
    commercial: 'القانون التجاري والشركات',
    criminal: 'القانون الجزائي والعقوبات',
    labor: 'قانون العمل',
    real_estate: 'الأراضي والعقارات',
    procedure: 'أصول المحاكمات والإثبات',
    personal_status: 'الأحوال الشخصية',
    administrative: 'القانون الإداري والوظيفة العامة',
    cyber: 'الجرائم والمعاملات الإلكترونية'
  };

  const UNIT_AR = {
    ELM: { label: 'ركن جوهري', cls: 'elm', bg: '#e8f1fb', col: '#1f3a5f' },
    CND: { label: 'شرط انعقاد/صحة', cls: 'cnd', bg: '#eaf7f0', col: '#1e6b43' },
    EXC: { label: 'استثناء / مانع', cls: 'exc', bg: '#fdf1ef', col: '#a12' },
    EFF: { label: 'أثر قانوني', cls: 'eff', bg: '#fff6e0', col: '#8a6100' }
  };

  const st = document.createElement('style');
  st.textContent = `
    .hy-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px;background:#faf6ec;padding:12px;border-radius:10px;border:1px solid #e5dccb}
    .hy-grid{display:grid;grid-template-columns:minmax(0,1fr) 410px;gap:14px}
    @media(max-width:1100px){.hy-grid{grid-template-columns:1fr}}
    .hy-card{background:#fff;border:1px solid #e5dccb;border-radius:10px;padding:12px;margin-bottom:8px;cursor:pointer;transition:.15s}
    .hy-card:hover,.hy-card.sel{border-color:#1f3a5f;background:#fffdf8;box-shadow:0 2px 8px rgba(31,58,95,.08)}
    .hy-badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:bold;margin-inline-end:6px}
    .hy-side{position:sticky;top:10px;align-self:start;background:#fffdf8;border:1px solid #d4b872;border-radius:12px;padding:14px;max-height:calc(100vh - 40px);overflow:auto}
    .hy-unit{border-radius:8px;padding:8px 10px;margin:6px 0;font-size:13px;line-height:1.7}
    .hy-auth-box{background:#eaf7f0;border:1px solid #9fd4b8;border-radius:8px;padding:10px;margin:8px 0;font-size:13px;line-height:1.8}
    .hy-pend-box{background:#fff8e6;border:1px solid #ebd089;border-radius:8px;padding:10px;margin:8px 0;font-size:13px}
  `;
  st.textContent += `
    /* 8183: focus the embedded analysis without changing its own navigation. */
    html body[data-view="hydra_ontology"]:has(#mq-qanoon-workspace){overflow:hidden!important}
    html body[data-view="hydra_ontology"]:has(#mq-qanoon-workspace) #app.app,
    html body[data-view="hydra_ontology"]:has(#mq-qanoon-workspace) #app.app>.main{height:100dvh!important;min-height:0!important;overflow:hidden!important;padding:0!important;margin:0!important}
    html body[data-view="hydra_ontology"]:has(#mq-qanoon-workspace) #app.app>.main>.top,
    html body[data-view="hydra_ontology"]:has(#mq-qanoon-workspace) .side-art{display:none!important}
    html body[data-view="hydra_ontology"] #app.app>.main>#page.page:has(>#mq-qanoon-workspace){position:fixed!important;inset:0!important;height:100dvh!important;width:100%!important;max-width:none!important;min-height:0!important;margin:0!important;padding:0!important;gap:0!important;overflow:hidden!important;z-index:20}
    #mq-qanoon-workspace{position:relative;display:flex;flex-direction:column;height:100%;width:100%;min-height:0;min-width:0;background:#f8f6f0}
    #mq-qanoon-workspace>iframe{display:block;width:100%;height:100%;flex:1 1 auto;min-height:0;min-width:0;border:0;border-radius:0;background:#fff}
    #mq-qanoon-exit{position:absolute;z-index:2;top:9px;left:12px;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:6px 10px;border:1px solid #d4b872;border-radius:7px;background:#0b132b;color:#f6df9a;font:600 12px Cairo,Arial,sans-serif;line-height:1.4;cursor:pointer;white-space:nowrap}
    #mq-qanoon-exit:hover,#mq-qanoon-exit:focus-visible{background:#203854;color:#fff}
    @media(max-width:1680px){#mq-qanoon-workspace{padding-top:34px;box-sizing:border-box;background:#0b132b}#mq-qanoon-exit{top:3px;left:8px;padding:4px 10px}}
`;
  document.head.appendChild(st);

  const applyPrev = window.MQ_applyUser;
  window.MQ_applyUser = function (u, s) {
    if (typeof applyPrev === 'function') applyPrev(u, s);
    if (!NAV.some(n => n[0] === 'hydra_ontology')) {
      NAV.splice(4, 0, ['hydra_ontology', 'أنطولوجيا التشريعات']);
      if (typeof drawNav === 'function') drawNav();
    }
  };

  function loadUnifiedEngine(){
    if(window.MQ_HYDRA_UNIFIED)return Promise.resolve(window.MQ_HYDRA_UNIFIED);
    return new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='/api/hydra/browser.js';script.onload=()=>window.MQ_HYDRA_UNIFIED?resolve(window.MQ_HYDRA_UNIFIED):reject(Error('تعذر تحميل محرك التقييم الموحد'));script.onerror=()=>reject(Error('تعذر تحميل محرك التقييم الموحد'));document.head.appendChild(script);});
  }
  function loadHydra() {
    if (HY.busy) return;
    HY.busy = true;
    Promise.all([fetch('/api/hydra/ontology',{cache:'no-store'}).then(r=>r.json()),loadUnifiedEngine()])
      .then(([d,engine]) => {
        HY.engine=engine;
        if (d.error) throw new Error(d.error);
        HY.data = d;
        if (!HY.sel && d.concepts && d.concepts.length) HY.sel = d.concepts[0].id;
      })
      .catch(e => typeof toast === 'function' && toast(e.message))
      .finally(() => {
        HY.busy = false;
        if (S.view === 'hydra_ontology' && typeof render === 'function') render();
      });
  }

  function renderDetails(concept) {
    if (!concept) return '<div class="empty">اختر مفهوماً قانونياً لعرض أركانه ومراجعه الموثقة.</div>';
    const d = HY.data;
    const authRefs = (d.boundReferences || []).filter(r => r.concept_id === concept.id);
    const relations = (d.relations || []).filter(r => r.from === concept.id || r.to === concept.id || r.sourceConceptId === concept.id || r.targetConceptId === concept.id);
    const distinctions = (d.distinctions || []).filter(x => x.primaryConceptId === concept.id || x.comparedConceptId === concept.id || x.conceptA === concept.id || x.conceptB === concept.id || (x.concepts && x.concepts.includes(concept.id)));

    let html = `
      <div style="border-bottom:1px solid #e5dccb;padding-bottom:8px;margin-bottom:10px">
        <span class="hy-badge" style="background:#1f3a5f;color:#fff">${esc(concept.code || concept.id)}</span>
        <span class="hy-badge" style="background:#f3e9d2;color:#5c4514">${esc(BRANCH_AR[concept.branch] || concept.branch || '')}</span>
        <h3 style="margin:6px 0 4px;font-size:17px;color:#1f3a5f">${esc(concept.label)}</h3>
        <div style="font-size:12px;color:#666">${esc(concept.ontologyPath || '')}</div>
      </div>
    `;

    html += `<h4 style="margin:8px 0 4px;font-size:14px">📜 السند التشريعي الموثق في «ميثاق»:</h4>`;
    if (authRefs.length) {
      for (const ref of authRefs) {
        html += `
          <div class="hy-auth-box">
            <div><strong>✅ مرجع موثق محلياً</strong> — ${esc(ref.source_doc_title)} (المادة ${esc(ref.article_no)})</div>
            <div style="margin-top:6px;background:#fff;padding:8px;border-radius:6px;border:1px solid #cce8d8;white-space:pre-wrap">${esc(ref.quote)}</div>
            <div style="font-size:11px;color:#2e6b4e;margin-top:4px">SHA-256: ${esc(String(ref.quote_sha256 || '').slice(0, 16))}… | إزاحة UTF-16: [${ref.start_offset_utf16}..${ref.end_offset_utf16}]</div>
          </div>
        `;
      }
    } else {
      html += `<div class="hy-pend-box">⏳ هذا المفهوم قيد المراجعة اليدوية للربط بمواد المدونة المحلية.</div>`;
    }

    const units = concept.units || [];
    const evaluation=HY.engine.evaluateFactAgainstConcept(concept.id,{unitEvidence:{},roleSwapDetected:false});
    const unitStates=new Map(evaluation.unitResults.map(u=>[u.unitId,u.state]));
    html += '<div class="hy-pend-box">التقييم الأولي دون إدخال أدلة: '+esc(evaluation.overallStateLabelAr)+' — مرشح للمراجعة</div>';
    if (units.length) {
      html += `<h4 style="margin:12px 0 4px;font-size:14px">⚖️ البنية التحليلية (${units.length} وحدة):</h4>`;
      for (const u of units) {
        const typeKey = ({element:'ELM',condition:'CND',exception:'EXC',effect:'EFF',legal_effect:'EFF'})[u.unitType] || (u.type || u.unitType || '').toUpperCase().slice(0, 3);
        const meta = UNIT_AR[typeKey] || { label: u.type || 'وحدة', bg: '#f5f5f5', col: '#333' };
        html += `
          <div class="hy-unit" style="background:${meta.bg};border-inline-start:3px solid ${meta.col}">
            <strong style="color:${meta.col}">[${esc(meta.label)}]</strong> ${esc(u.rawText || u.text || u.label || u.description || '')} <small>— ${esc(HY.engine.EPISTEMIC_STATE_LABELS_AR[unitStates.get(u.unitId)] || 'مجهول')}</small>
          </div>
        `;
      }
    }

    if (distinctions.length) {
      html += `<h4 style="margin:12px 0 4px;font-size:14px">🔍 ضوابط التمييز عن المفاهيم المشابهة (${distinctions.length}):</h4>`;
      for (const dist of distinctions) {
        const decision=HY.engine.evaluateDistinctionControl(dist,{presentIndicators:[],negatedIndicators:[],roleSwapDetected:false});
        html += `
          <div style="background:#f9f6f0;border:1px solid #e5dccb;border-radius:8px;padding:8px;margin-bottom:6px;font-size:13px">
            <strong>${esc(dist.primaryConceptLabel && dist.comparedConceptLabel ? dist.primaryConceptLabel+' / '+dist.comparedConceptLabel : dist.title || dist.criterion || 'ضابط تمييز')}:</strong>
            <div>${esc(dist.distinctionBasis || dist.rule || dist.summary || dist.description || '')}</div><small>${esc(decision.reasoning || '')}</small>
          </div>
        `;
      }
    }

    if (relations.length) {
      html += `<h4 style="margin:12px 0 4px;font-size:14px">🔗 العلاقات التشريعية (${relations.length}):</h4><ul style="padding-inline-start:18px;font-size:13px">`;
      for (const rel of relations) {
        const from = rel.sourceConceptLabel || rel.from || rel.sourceConceptId || 'غير محدد';
        const to = rel.targetConceptLabel || rel.to || rel.targetConceptId || 'غير محدد';
        const kind = rel.relationKind || rel.type || rel.relationType || '';
        const description = rel.inferenceRuleAr || rel.description || rel.label || '';
        html += `<li><strong>${esc(kind)}:</strong> ${esc(from)} ← ${esc(to)}${description ? ` — ${esc(description)}` : ''}</li>`;
      }
      html += `</ul>`;
    }

    return html;
  }

  const renderOntologyOriginal = () => {
    if (!HY.data) {
      loadHydra();
      return '<div class="empty">جارٍ تحميل أنطولوجيا التشريعات الفلسطينية (هايدرا V2.5)...</div>';
    }
    const d = HY.data;
    const q = HY.q.trim();
    const branches = [...new Set((d.concepts || []).map(c => c.branch).filter(Boolean))];

    const filtered = (d.concepts || []).filter(c => {
      if (HY.branch && c.branch !== HY.branch) return false;
      if (!q) return true;
      return [c.id,c.label,c.code,c.ontologyPath,c.category,...(c.units||[]).map(u=>u.rawText)].join(' ').toLowerCase().includes(q.toLowerCase());
    });

    const selectedConcept = filtered.find(c => c.id === HY.sel) || filtered[0];

    setTimeout(() => {
      const qInp = document.getElementById('hy-q');
      if (qInp) qInp.oninput = e => { HY.q = e.target.value; const pos=e.target.selectionStart; render(); setTimeout(()=>{const el=document.getElementById('hy-q');if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch{}}},0); };
      const bSel = document.getElementById('hy-branch');
      if (bSel) bSel.onchange = e => { HY.branch = e.target.value; render(); };
      document.querySelectorAll('[data-hy-id]').forEach(el => {
        el.onclick = () => { HY.sel = el.getAttribute('data-hy-id'); render(); };
      });
    }, 0);

    return `
      <div class="hy-bar">
        <strong style="font-size:16px;color:#1f3a5f">🏛️ أنطولوجيا التشريعات الفلسطينية (هايدرا V2.5)</strong>
        <span class="pill">المفاهيم: ${d.stats.concepts}</span>
        <span class="pill">الوحدات: ${d.stats.units}</span>
        <span class="pill">العلاقات: ${d.stats.relations}</span>
        <span class="pill">ضوابط التمييز: ${d.stats.distinctions}</span>
        <span class="pill" style="background:#eaf7f0;color:#1e6b43">ارتباطات معتمدة في الحزمة: ${d.stats.boundAuthoritative}</span>
        <div style="margin-inline-start:auto;display:flex;gap:8px;flex-wrap:wrap">
          <select id="hy-branch" style="padding:6px 10px;border-radius:8px;border:1px solid #d4b872">
            <option value="">كل الفروع القانونية</option>
            ${branches.map(b => `<option value="${esc(b)}" ${HY.branch === b ? 'selected' : ''}>${esc(BRANCH_AR[b] || b)}</option>`).join('')}
          </select>
          <input id="hy-q" type="search" value="${esc(HY.q)}" placeholder="ابحث في المفاهيم والأركان..." style="padding:6px 12px;border-radius:8px;border:1px solid #d4b872;min-width:220px">
        </div>
      </div>

      <div class="hy-grid">
        <div>
          ${filtered.map(c => {
            const isAuth = (d.boundReferences || []).some(r => r.concept_id === c.id);
            return `
              <div class="hy-card ${selectedConcept && selectedConcept.id === c.id ? 'sel' : ''}" data-hy-id="${esc(c.id)}">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <div>
                    <span class="hy-badge" style="background:#1f3a5f;color:#fff">${esc(c.code || '')}</span>
                    <span class="hy-badge" style="background:#f3e9d2;color:#5c4514">${esc(BRANCH_AR[c.branch] || c.branch || '')}</span>
                  </div>
                  ${isAuth ? '<span style="color:#1e6b43;font-size:12px;font-weight:bold">✅ موثق بالمادة</span>' : '<span style="color:#8a6100;font-size:11px">⏳ قيد الربط</span>'}
                </div>
                <div style="font-weight:bold;font-size:15px;margin:6px 0 2px">${esc(c.label)}</div>
                <div style="font-size:12px;color:#666">${esc(c.ontologyPath || '')}</div>
              </div>
            `;
          }).join('') || '<div class="empty">لا توجد مفاهيم مطابقة للبحث.</div>'}
        </div>
        <div class="hy-side">${renderDetails(selectedConcept)}</div>
      </div>
    `;
  };
  let ontologyPage = "ontology";
  V.hydra_ontology = () => {
    setTimeout(() => {
      document.querySelectorAll('[data-ontology-page]').forEach(button => {
        button.onclick = () => { ontologyPage = button.dataset.ontologyPage; render(); };
      });
    }, 0);
    if (ontologyPage === 'qanoon') {
      return '<div id="mq-qanoon-workspace"><button type="button" id="mq-qanoon-exit" data-ontology-page="ontology" aria-label="الرجوع إلى أنطولوجيا التشريعات">↩ رجوع</button><iframe title="مسبار القانون" src="/legis/qanoon-app/index.html" allowfullscreen></iframe></div>';
    }
    const tabs = '<div role="group" aria-label="أنطولوجيا التشريعات" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">' +
      '<button type="button" data-ontology-page="ontology" aria-pressed="' + (ontologyPage==="ontology") + '" style="padding:10px 16px;border:1px solid #d4b872;border-radius:8px;background:' + (ontologyPage==="ontology" ? '#1f3a5f;color:white' : '#faf6ec;color:#1f3a5f') + '">استعراض مفاهيم وعلاقات الأنطولوجيا</button>' +
      '<button type="button" data-ontology-page="qanoon" aria-pressed="' + (ontologyPage==='qanoon') + '" style="padding:10px 16px;border:1px solid #d4b872;border-radius:8px;background:' + (ontologyPage==='qanoon' ? '#1f3a5f;color:white' : '#faf6ec;color:#1f3a5f') + '">مسبار القانون — التحليل القانوني والاستراتيجي</button>' + '<button type="button" data-ontology-page="brain" aria-pressed="' + (ontologyPage==='brain') + '" style="padding:10px 18px;border:1px solid #d4b872;border-radius:8px;background:' + (ontologyPage==='brain'?'#1f3a5f;color:white':'#faf6ec;color:#1f3a5f') + '">عقل مسبار</button></div>';
    const legacyLink=typeof window.MQ_can==='function'&&window.MQ_can('manage')?'<div style="margin-bottom:10px"><button class="btn sm" data-act="nav" data-v="ontology_legacy">إدارة سجل العلاقات السابق (للمسؤول)</button></div>':'';
    return tabs + legacyLink + (ontologyPage==='brain' ? '<iframe title="عقل مسبار" src="/legis/qanoon-app/brain.html" allowfullscreen style="display:block;width:100%;height:calc(100vh - 180px);min-height:600px;border:1px solid #d4b872;border-radius:10px;background:#050a12"></iframe>' : renderOntologyOriginal());
  };
  V.ontology = () => { S.view='hydra_ontology'; ontologyPage='ontology'; return V.hydra_ontology(); };
})();

