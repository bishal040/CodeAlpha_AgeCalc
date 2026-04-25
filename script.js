// ============================================
// Age Calculator Pro — Main Logic + GSAP Animations
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Refs ---
  const dayInput = document.getElementById('dayInput');
  const monthInput = document.getElementById('monthInput');
  const yearInput = document.getElementById('yearInput');
  const dayError = document.getElementById('dayError');
  const monthError = document.getElementById('monthError');
  const yearError = document.getElementById('yearError');
  const calculateBtn = document.getElementById('calculateBtn');
  const emptyState = document.getElementById('emptyState');
  const resultsContent = document.getElementById('resultsContent');
  const yearsValue = document.getElementById('yearsValue');
  const monthsValue = document.getElementById('monthsValue');
  const daysValue = document.getElementById('daysValue');
  const yearsBar = document.getElementById('yearsBar');
  const monthsBar = document.getElementById('monthsBar');
  const daysBar = document.getElementById('daysBar');
  const zodiacSymbol = document.getElementById('zodiacSymbol');
  const zodiacName = document.getElementById('zodiacName');
  const zodiacDates = document.getElementById('zodiacDates');
  const statTotalDays = document.getElementById('statTotalDays');
  const statHours = document.getElementById('statHours');
  const statHeartbeats = document.getElementById('statHeartbeats');
  const statBreaths = document.getElementById('statBreaths');
  const lifePercent = document.getElementById('lifePercent');
  const lifeFill = document.getElementById('lifeFill');
  const nextBirthday = document.getElementById('nextBirthday');
  const bornDay = document.getElementById('bornDay');
  const seasonBorn = document.getElementById('seasonBorn');

  // --- Tab Navigation Refs ---
  const navTabs = document.querySelectorAll('.nav-tab');
  const sections = document.querySelectorAll('.view-section');

  // --- Sync to Life Grid Refs ---
  const lgDay = document.getElementById('dobDay');
  const lgMonth = document.getElementById('dobMonth');
  const lgYear = document.getElementById('dobYear');
  const lgGenBtn = document.getElementById('generateBtn');

  // Set current date in navbar
  const now = new Date();
  document.getElementById('currentDate').textContent = now.toLocaleDateString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
  });

  // --- Intro animations with GSAP ---
  if (typeof gsap !== 'undefined') {
    gsap.from('.navbar', { y: -30, opacity: 0, duration: 0.7, ease: 'power3.out' });
    gsap.from('.hero-title .hero-line', { y: 40, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out', delay: 0.2 });
    gsap.from('.hero-desc', { y: 20, opacity: 0, duration: 0.7, ease: 'power3.out', delay: 0.55 });
    gsap.from('.panel-input', { x: -40, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 0.4 });
    gsap.from('.panel-results', { x: 40, opacity: 0, duration: 0.8, ease: 'power3.out', delay: 0.5 });
    gsap.from('.footer', { opacity: 0, duration: 0.6, delay: 0.8 });
  }

  // --- Events ---
  calculateBtn.addEventListener('click', handleCalculate);

  [dayInput, monthInput, yearInput].forEach(input => {
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); handleCalculate(); } });
    input.addEventListener('input', () => { clearError(input); autoAdvance(input); });
  });

  // --- Tab Logic ---
  navTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Update active tab
      navTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      // Update active section
      const targetId = tab.getAttribute('data-target');
      sections.forEach(sec => {
        if (sec.id === targetId) sec.classList.remove('hidden');
        else sec.classList.add('hidden');
      });
      
      // Animate section entrance
      if (typeof gsap !== 'undefined') {
        gsap.from('#' + targetId, { y: 20, opacity: 0, duration: 0.4, ease: 'power2.out' });
      }
    });
  });

  // --- Calculate ---
  function handleCalculate() {
    clearAllErrors();
    const d = parseInt(dayInput.value);
    const m = parseInt(monthInput.value);
    const y = parseInt(yearInput.value);
    if (!validate(d, m, y)) return;
    clearAllErrors();

    const birth = new Date(y, m - 1, d);
    const today = new Date();
    
    // Sync data to Life Grid
    if (lgDay && lgMonth && lgYear && lgGenBtn) {
      lgDay.value = d;
      lgMonth.value = m;
      lgYear.value = y;
      lgGenBtn.click();
    }

    if (birth > today) { showError(dayInput, dayError, 'Future date'); return; }

    // Button press animation
    if (typeof gsap !== 'undefined') {
      gsap.fromTo(calculateBtn, { scale: 0.96 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
    }

    const age = calcAge(birth, today);
    showResults(age, birth, today);
  }

  // --- Validation ---
  function validate(d, m, y) {
    let ok = true;
    if (!d || d < 1 || d > 31) { showError(dayInput, dayError, d ? 'Invalid' : 'Required'); ok = false; }
    if (!m || m < 1 || m > 12) { showError(monthInput, monthError, m ? 'Invalid' : 'Required'); ok = false; }
    if (!y || y < 1900 || y > new Date().getFullYear()) { showError(yearInput, yearError, y ? 'Invalid' : 'Required'); ok = false; }
    if (ok) {
      const dim = new Date(y, m, 0).getDate();
      if (d > dim) { showError(dayInput, dayError, `Max ${dim}`); ok = false; }
    }
    return ok;
  }

  function showError(inp, el, msg) { inp.classList.add('error'); el.textContent = msg; }
  function clearError(inp) { inp.classList.remove('error'); inp.parentElement.querySelector('.field-error').textContent = ''; }
  function clearAllErrors() { [dayInput, monthInput, yearInput].forEach(clearError); }

  // --- Age Calculation ---
  function calcAge(birth, today) {
    let years = today.getFullYear() - birth.getFullYear();
    let months = today.getMonth() - birth.getMonth();
    let days = today.getDate() - birth.getDate();
    if (days < 0) { months--; days += new Date(today.getFullYear(), today.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }
    const totalDays = Math.floor(Math.abs(today - birth) / 864e5);
    return { years, months, days, totalDays };
  }

  // --- Display Results ---
  function showResults(age, birth, today) {
    emptyState.classList.add('hidden');
    resultsContent.classList.remove('hidden');

    // Animate numbers with GSAP
    animateNum(yearsValue, age.years);
    animateNum(monthsValue, age.months);
    animateNum(daysValue, age.days);

    // Progress bars
    setTimeout(() => {
      yearsBar.style.width = Math.min((age.years / 100) * 100, 100) + '%';
      monthsBar.style.width = (age.months / 12) * 100 + '%';
      daysBar.style.width = (age.days / 31) * 100 + '%';
    }, 200);

    // Zodiac
    const z = getZodiac(birth.getMonth() + 1, birth.getDate());
    zodiacSymbol.textContent = z.symbol;
    zodiacName.textContent = z.name;
    zodiacDates.textContent = z.dates;

    // Life stats
    const hours = age.totalDays * 24;
    const heartbeats = Math.round(age.totalDays * 24 * 60 * 72);
    const breaths = Math.round(age.totalDays * 24 * 60 * 16);
    animateStat(statTotalDays, age.totalDays);
    animateStat(statHours, hours);
    animateStat(statHeartbeats, heartbeats);
    animateStat(statBreaths, breaths);

    // Life progress
    const pct = Math.min((age.years / 73) * 100, 100).toFixed(1);
    lifePercent.textContent = pct + '%';
    setTimeout(() => { lifeFill.style.width = pct + '%'; }, 300);

    // Insights
    const dub = getDaysUntilBirthday(birth);
    nextBirthday.innerHTML = dub === 0
      ? '<strong>Happy Birthday!</strong> Today is your special day! 🎉'
      : `Next birthday in <strong>${dub} day${dub !== 1 ? 's' : ''}</strong>`;
    const dayName = birth.toLocaleDateString('en-US', { weekday: 'long' });
    bornDay.innerHTML = `Born on a <strong>${dayName}</strong>`;
    seasonBorn.innerHTML = `Season: <strong>${getSeason(birth.getMonth() + 1)}</strong>`;

    // Life Grid link
    const lifeGridLink = document.getElementById('lifeGridLink');
    if (lifeGridLink) {
      lifeGridLink.classList.remove('hidden');
      lifeGridLink.href = `lifespan.html?d=${birth.getDate()}&m=${birth.getMonth()+1}&y=${birth.getFullYear()}`;
    }

    // GSAP stagger animation for result elements
    if (typeof gsap !== 'undefined') {
      gsap.from('.age-card', { y: 30, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'power3.out' });
      gsap.from('.zodiac-strip', { y: 20, opacity: 0, duration: 0.5, delay: 0.35, ease: 'power3.out' });
      gsap.from('.stat-tile', { y: 20, opacity: 0, duration: 0.5, stagger: 0.08, delay: 0.45, ease: 'power3.out' });
      gsap.from('.life-progress', { y: 20, opacity: 0, duration: 0.5, delay: 0.7, ease: 'power3.out' });
      gsap.from('.insight-row', { x: -15, opacity: 0, duration: 0.4, stagger: 0.1, delay: 0.85, ease: 'power2.out' });
      gsap.from('.btn-lifegrid', { y: 15, opacity: 0, duration: 0.5, delay: 1.1, ease: 'power3.out' });
    }
  }

  // --- Animated Counter ---
  function animateNum(el, target) {
    if (typeof gsap !== 'undefined') {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 1, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(obj.val); }
      });
    } else {
      el.textContent = target;
    }
  }

  function animateStat(el, target) {
    if (typeof gsap !== 'undefined') {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target, duration: 1.2, ease: 'power2.out', delay: 0.4,
        onUpdate: () => { el.textContent = formatNum(Math.round(obj.val)); }
      });
    } else {
      el.textContent = formatNum(target);
    }
  }

  function formatNum(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return n.toLocaleString();
  }

  // --- Zodiac Signs ---
  function getZodiac(month, day) {
    const signs = [
      { name:'Capricorn',   symbol:'♑', start:[12,22], end:[1,19],  dates:'Dec 22 – Jan 19' },
      { name:'Aquarius',    symbol:'♒', start:[1,20],  end:[2,18],  dates:'Jan 20 – Feb 18' },
      { name:'Pisces',      symbol:'♓', start:[2,19],  end:[3,20],  dates:'Feb 19 – Mar 20' },
      { name:'Aries',       symbol:'♈', start:[3,21],  end:[4,19],  dates:'Mar 21 – Apr 19' },
      { name:'Taurus',      symbol:'♉', start:[4,20],  end:[5,20],  dates:'Apr 20 – May 20' },
      { name:'Gemini',      symbol:'♊', start:[5,21],  end:[6,20],  dates:'May 21 – Jun 20' },
      { name:'Cancer',      symbol:'♋', start:[6,21],  end:[7,22],  dates:'Jun 21 – Jul 22' },
      { name:'Leo',         symbol:'♌', start:[7,23],  end:[8,22],  dates:'Jul 23 – Aug 22' },
      { name:'Virgo',       symbol:'♍', start:[8,23],  end:[9,22],  dates:'Aug 23 – Sep 22' },
      { name:'Libra',       symbol:'♎', start:[9,23],  end:[10,22], dates:'Sep 23 – Oct 22' },
      { name:'Scorpio',     symbol:'♏', start:[10,23], end:[11,21], dates:'Oct 23 – Nov 21' },
      { name:'Sagittarius', symbol:'♐', start:[11,22], end:[12,21], dates:'Nov 22 – Dec 21' },
    ];
    for (const s of signs) {
      if (s.name === 'Capricorn') {
        if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return s;
      } else {
        if ((month === s.start[0] && day >= s.start[1]) || (month === s.end[0] && day <= s.end[1])) return s;
      }
    }
    return signs[0];
  }

  // --- Season ---
  function getSeason(month) {
    if (month >= 3 && month <= 5) return 'Spring 🌸';
    if (month >= 6 && month <= 8) return 'Summer ☀️';
    if (month >= 9 && month <= 11) return 'Autumn 🍂';
    return 'Winter ❄️';
  }

  // --- Days Until Birthday ---
  function getDaysUntilBirthday(birth) {
    const today = new Date();
    const bday = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
    if (bday.toDateString() === today.toDateString()) return 0;
    if (bday < today) bday.setFullYear(today.getFullYear() + 1);
    return Math.ceil((bday - today) / 864e5);
  }

  // --- Auto-advance ---
  function autoAdvance(inp) {
    const max = inp.id === 'yearInput' ? 4 : 2;
    if (inp.value.length >= max) {
      if (inp === dayInput) monthInput.focus();
      else if (inp === monthInput) yearInput.focus();
    }
  }
});
