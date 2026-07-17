
(() => {
  const menuButton = document.querySelector('.mobile-menu');
  const nav = document.querySelector('.main-nav');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(open));
    });
    nav.querySelectorAll('a,button').forEach(el => el.addEventListener('click', () => {
      nav.classList.remove('open');
      menuButton.setAttribute('aria-expanded','false');
    }));
  }

  const modal = document.getElementById('consultModal');
  const steps = [...document.querySelectorAll('.consult-step')];
  const progress = [...document.querySelectorAll('.consult-progress span')];
  const prev = document.querySelector('.consult-prev');
  const next = document.querySelector('.consult-next');
  const submit = document.querySelector('.consult-submit');
  const form = document.getElementById('consultForm');
  let current = 0;

  function updateWizard() {
    steps.forEach((step, i) => step.classList.toggle('active', i === current));
    progress.forEach((dot, i) => dot.classList.toggle('active', i <= current));
    if (prev) prev.style.visibility = current === 0 ? 'hidden' : 'visible';
    if (next) next.style.display = current === steps.length - 1 ? 'none' : 'inline-flex';
    if (submit) submit.style.display = current === steps.length - 1 ? 'inline-flex' : 'none';
  }

  function validateStep() {
    const required = [...steps[current].querySelectorAll('[required]')];
    return required.every(el => {
      if (el.type === 'radio') {
        return !!steps[current].querySelector(`[name="${el.name}"]:checked`);
      }
      return el.checkValidity();
    });
  }

  function openModal(plan = '') {
    if (!modal) return;
    current = 0;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    if (plan) {
      const radio = form?.querySelector(`input[name="size"][value="${plan}"]`);
      if (radio) radio.checked = true;
    }
    updateWizard();
  }
  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
  }

  document.querySelectorAll('.js-open-consult').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.plan || ''));
  });
  document.querySelectorAll('.js-close-consult').forEach(btn => btn.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  next?.addEventListener('click', () => {
    if (!validateStep()) {
      steps[current].querySelector('[required]')?.reportValidity();
      return;
    }
    current = Math.min(current + 1, steps.length - 1);
    updateWizard();
  });
  prev?.addEventListener('click', () => {
    current = Math.max(current - 1, 0);
    updateWizard();
  });
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const result = form.querySelector('.consult-result');
    result.textContent = '상담 신청이 접수되었습니다. 프로토타입이므로 실제 전송은 이루어지지 않습니다.';
    form.reset();
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('visible');
    });
  }, {threshold:.12});
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();


// V6.2 mobile social app launcher
(() => {
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  document.querySelectorAll('.js-app-link').forEach(link => {
    link.addEventListener('click', event => {
      if (!isMobile) return;

      event.preventDefault();
      const appUrl = link.dataset.app;
      const webUrl = link.dataset.web || link.href;
      const startedAt = Date.now();

      window.location.href = appUrl;

      setTimeout(() => {
        if (Date.now() - startedAt < 1800) {
          window.location.href = webUrl;
        }
      }, 1200);
    });
  });
})();
// V7 booking / chat / artwork
(() => {
  const booking=document.getElementById('bookingModal');
  const form=document.getElementById('bookingForm');
  const steps=booking?[...booking.querySelectorAll('.booking-step')]:[];
  const dots=booking?[...booking.querySelectorAll('.booking-stepper span')]:[];
  const prev=booking?.querySelector('.booking-prev');
  const next=booking?.querySelector('.booking-next');
  const submit=booking?.querySelector('.booking-submit');
  let step=0, selectedDate='', selectedTime='', year=2026, month=6;
  const update=()=>{steps.forEach((s,i)=>s.classList.toggle('active',i===step));dots.forEach((d,i)=>d.classList.toggle('active',i<=step));if(prev)prev.style.display=step?'block':'none';if(next)next.style.display=step?'none':'block';if(submit)submit.style.display=step?'block':'none';if(step){const br=form?.querySelector('input[name="branch"]:checked')?.value||'';const s=document.getElementById('bookingSummary');if(s)s.textContent=`${br} · ${selectedDate} · ${selectedTime} [변경]`;}};
  const open=()=>{if(!booking)return;booking.classList.add('open');booking.setAttribute('aria-hidden','false');document.body.classList.add('modal-open');step=0;update();renderCalendar();renderTimes();};
  const close=()=>{booking?.classList.remove('open');booking?.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open');};
  document.querySelectorAll('.js-open-booking').forEach(b=>b.addEventListener('click',open));document.querySelectorAll('.js-close-booking').forEach(b=>b.addEventListener('click',close));
  next?.addEventListener('click',()=>{const w=form?.querySelector('input[name="weight"]:checked'),br=form?.querySelector('input[name="branch"]:checked');if(!(w&&br&&selectedDate&&selectedTime)){alert('체중, 지점, 날짜와 시간을 모두 선택해 주세요.');return;}step=1;update();});prev?.addEventListener('click',()=>{step=0;update();});
  document.getElementById('agreeAll')?.addEventListener('change',e=>document.querySelectorAll('.agree-item').forEach(c=>c.checked=e.target.checked));
  form?.addEventListener('submit',e=>{e.preventDefault();const r=form.querySelector('.booking-result');if(r)r.textContent='예약 신청이 접수되었습니다. 프로토타입이므로 실제 예약은 저장되지 않습니다.';});
  function renderCalendar(){const grid=document.getElementById('calendarGrid'),label=document.getElementById('calendarLabel');if(!grid)return;label.textContent=`${year}년 ${month+1}월`;grid.innerHTML='';const first=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate();for(let i=0;i<first;i++)grid.appendChild(document.createElement('span'));for(let d=1;d<=days;d++){const b=document.createElement('button');b.type='button';b.textContent=d;b.className='enabled';if(d===17)b.classList.add('today');b.onclick=()=>{grid.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');selectedDate=`${year}.${String(month+1).padStart(2,'0')}.${String(d).padStart(2,'0')}`;document.getElementById('barDate').textContent=selectedDate;};grid.appendChild(b);}}
  document.querySelectorAll('.calendar-nav').forEach(b=>b.addEventListener('click',()=>{month+=Number(b.dataset.dir);if(month<0){month=11;year--}if(month>11){month=0;year++}renderCalendar();}));
  function renderTimes(){const grid=document.getElementById('timeGrid');if(!grid)return;const period=form?.querySelector('input[name="period"]:checked')?.value||'오전';grid.innerHTML='';const times=period==='오전'?['09:00','09:30','10:00','10:30','11:00','11:30']:['13:00','13:30','14:00','14:30','15:00','15:30','16:00','16:30'];times.forEach(t=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.className='available';b.onclick=()=>{grid.querySelectorAll('button').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');selectedTime=`${period} ${t}`;document.getElementById('barTime').textContent=selectedTime;};grid.appendChild(b);});}
  form?.querySelectorAll('input[name="period"]').forEach(r=>r.addEventListener('change',renderTimes));form?.querySelectorAll('input[name="branch"]').forEach(r=>r.addEventListener('change',()=>document.getElementById('barBranch').textContent=r.value));
  const chat=document.getElementById('chatPanel'),body=document.getElementById('chatBody');document.querySelectorAll('.js-open-chat').forEach(b=>b.addEventListener('click',()=>chat?.classList.add('open')));document.querySelectorAll('.js-close-chat').forEach(b=>b.addEventListener('click',()=>chat?.classList.remove('open')));
  const add=(text,type='user')=>{if(!body)return;const d=document.createElement('div');d.className=`message ${type}`;d.innerHTML=`<p>${text}</p>`;body.appendChild(d);body.scrollTop=body.scrollHeight;};
  const reply=q=>{let a='문의 내용을 확인했습니다. 자세한 안내는 방문 예약 또는 전화 상담을 이용해 주세요.';if(q.includes('당일'))a='당일 방문은 지점 상황에 따라 달라집니다. 예약 화면에서 날짜와 시간을 확인해 주세요.';else if(q.includes('가격'))a='13cm 22만원, 15cm 35만원, 20cm 이상 120만원부터이며 메모리얼함 합체 옵션은 8만원입니다.';else if(q.includes('제작'))a='사진 분석 → 3D 스컬핑 → 출력 → 후가공 → 수작업 채색 → 검수·출고 순서로 진행됩니다.';else if(q.includes('예약'))a='예약 화면에서 지점, 날짜와 시간을 선택할 수 있습니다.';else if(q.includes('전화'))a='고객센터 010-9491-4288로 연결해 드립니다.';setTimeout(()=>add(a,'bot'),250);};
  document.querySelectorAll('.quick-questions button').forEach(b=>b.addEventListener('click',()=>{const q=b.dataset.question;add(q);reply(q);if(q.includes('예약'))open();if(q.includes('전화'))location.href='tel:01094914288';}));document.getElementById('chatForm')?.addEventListener('submit',e=>{e.preventDefault();const i=document.getElementById('chatInput'),q=i.value.trim();if(!q)return;add(q);i.value='';reply(q);});
  const art=document.getElementById('artModal');const openArt=el=>{if(!art)return;document.getElementById('artModalImage').src=el.dataset.image;document.getElementById('artModalTitle').textContent=el.dataset.title;document.getElementById('artModalSpec').textContent=el.dataset.spec;document.getElementById('artModalDescription').innerHTML=`<p>${el.dataset.description}</p><ul class="clean-list"><li>사진 기반 1:1 맞춤 조형</li><li>아티스트 수작업 채색</li><li>메모리얼 베이스 선택 가능</li></ul>`;art.classList.add('open');document.body.classList.add('modal-open');};document.querySelectorAll('.art-clickable').forEach(el=>{el.addEventListener('click',()=>openArt(el));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')openArt(el);});});document.querySelectorAll('.js-close-art').forEach(b=>b.addEventListener('click',()=>{art?.classList.remove('open');document.body.classList.remove('modal-open');}));
})();


// V7.1: V6.2 1:1 작품 상담 원복
(() => {
  const modal = document.getElementById('consultModal');
  const steps = modal ? [...modal.querySelectorAll('.consult-step')] : [];
  const progress = modal ? [...modal.querySelectorAll('.consult-progress span')] : [];
  const prev = modal?.querySelector('.consult-prev');
  const next = modal?.querySelector('.consult-next');
  const submit = modal?.querySelector('.consult-submit');
  const form = document.getElementById('consultForm');
  let current = 0;

  function update() {
    steps.forEach((step, i) => step.classList.toggle('active', i === current));
    progress.forEach((dot, i) => dot.classList.toggle('active', i <= current));
    if (prev) prev.style.visibility = current === 0 ? 'hidden' : 'visible';
    if (next) next.style.display = current === steps.length - 1 ? 'none' : 'inline-flex';
    if (submit) submit.style.display = current === steps.length - 1 ? 'inline-flex' : 'none';
  }
  function validate() {
    if (!steps[current]) return true;
    const required = [...steps[current].querySelectorAll('[required]')];
    for (const el of required) {
      if (el.type === 'radio') {
        if (!steps[current].querySelector(`[name="${el.name}"]:checked`)) {
          el.reportValidity(); return false;
        }
      } else if (!el.checkValidity()) {
        el.reportValidity(); return false;
      }
    }
    return true;
  }
  function open(plan='') {
    if (!modal) return;
    current = 0;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    if (plan && form) {
      const radio = form.querySelector(`input[name="size"][value="${plan}"]`);
      if (radio) radio.checked = true;
    }
    update();
  }
  function close() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
  }
  document.querySelectorAll('.js-open-consult').forEach(btn => btn.addEventListener('click', () => open(btn.dataset.plan || '')));
  document.querySelectorAll('.js-close-consult').forEach(btn => btn.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  next?.addEventListener('click', () => { if (validate()) { current = Math.min(current + 1, steps.length - 1); update(); } });
  prev?.addEventListener('click', () => { current = Math.max(current - 1, 0); update(); });
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const result = form.querySelector('.consult-result');
    if (result) result.textContent = '상담 신청이 접수되었습니다. 프로토타입이므로 실제 전송은 이루어지지 않습니다.';
  });
  update();
})();

// V7.5.1: 작품 상세 → 1:1 상담 전환 및 선택 작품 자동 세팅
(() => {
  const artModal = document.getElementById('artModal');
  const consultModal = document.getElementById('consultModal');
  const consultForm = document.getElementById('consultForm');
  if (!artModal || !consultModal || !consultForm) return;

  const artButton = artModal.querySelector('.js-open-consult');
  const artImage = document.getElementById('artModalImage');
  const artTitle = document.getElementById('artModalTitle');
  const artSpec = document.getElementById('artModalSpec');
  const artDescription = document.getElementById('artModalDescription');

  function ensureArtworkSummary() {
    let summary = consultForm.querySelector('.selected-artwork-summary');
    if (summary) return summary;

    summary = document.createElement('section');
    summary.className = 'selected-artwork-summary';
    summary.hidden = true;
    summary.innerHTML = `
      <div class="selected-artwork-thumb"><img alt="선택한 작품" /></div>
      <div class="selected-artwork-info">
        <span>SELECTED ARTWORK</span>
        <strong class="selected-artwork-title"></strong>
        <p class="selected-artwork-spec"></p>
        <button class="selected-artwork-clear" type="button">선택 해제</button>
      </div>
      <input type="hidden" name="selectedArtworkTitle" />
      <input type="hidden" name="selectedArtworkSpec" />
      <input type="hidden" name="selectedArtworkImage" />`;

    const firstStep = consultForm.querySelector('.consult-step');
    consultForm.insertBefore(summary, firstStep || consultForm.firstChild);

    summary.querySelector('.selected-artwork-clear')?.addEventListener('click', () => {
      summary.hidden = true;
      summary.querySelector('img').removeAttribute('src');
      summary.querySelectorAll('input[type="hidden"]').forEach(input => { input.value = ''; });
    });
    return summary;
  }

  function inferPetType(title) {
    if (/고양이|캣|샴/i.test(title)) return '고양이';
    if (/앵무|조류|새|버드/i.test(title)) return '조류';
    if (/견|말티|불도그|강아지|도그/i.test(title)) return '강아지';
    return '기타';
  }

  function inferSize(spec) {
    if (/13\s*cm/i.test(spec)) return 'SMALL 13cm';
    if (/15\s*cm/i.test(spec)) return 'STANDARD 15cm';
    if (/20\s*cm/i.test(spec)) return 'PREMIUM 20cm 이상';
    return '상담 후 결정';
  }

  function setRadio(name, value) {
    const input = [...consultForm.querySelectorAll(`input[name="${name}"]`)]
      .find(el => el.value === value);
    if (input) input.checked = true;
  }

  function applyArtworkToConsult() {
    const title = artTitle?.textContent?.trim() || '선택 작품';
    const spec = artSpec?.textContent?.trim() || '';
    const image = artImage?.getAttribute('src') || '';
    const description = artDescription?.querySelector('p')?.textContent?.trim() || '';
    const summary = ensureArtworkSummary();

    summary.hidden = false;
    const preview = summary.querySelector('img');
    if (preview) {
      preview.src = image;
      preview.alt = `${title} 선택 작품`;
    }
    summary.querySelector('.selected-artwork-title').textContent = title;
    summary.querySelector('.selected-artwork-spec').textContent = spec;
    summary.querySelector('input[name="selectedArtworkTitle"]').value = title;
    summary.querySelector('input[name="selectedArtworkSpec"]').value = spec;
    summary.querySelector('input[name="selectedArtworkImage"]').value = image;

    setRadio('petType', inferPetType(title));
    setRadio('size', inferSize(spec));

    const story = consultForm.querySelector('textarea[name="story"]');
    if (story && !story.value.trim()) {
      story.value = `${title}${spec ? ` (${spec})` : ''} 작품을 참고하여 1:1 맞춤 제작 상담을 희망합니다.${description ? `\n참고 작품: ${description}` : ''}`;
    }
  }

  function closeArtworkModal() {
    artModal.classList.remove('open');
    artModal.setAttribute('aria-hidden', 'true');
  }

  function openConsultModal() {
    consultModal.classList.add('open');
    consultModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => consultModal.querySelector('.consult-close')?.focus());
  }

  // 캡처 단계에서 기존 중복 클릭 핸들러보다 먼저 처리합니다.
  artButton?.addEventListener('click', event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    applyArtworkToConsult();
    closeArtworkModal();
    // 화면이 겹쳐 보이지 않도록 다음 프레임에 상담창을 표시합니다.
    requestAnimationFrame(openConsultModal);
  }, true);
})();
