// ============================================
// Life Span Grid — Logic + Animations
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const dobDay = document.getElementById('dobDay');
  const dobMonth = document.getElementById('dobMonth');
  const dobYear = document.getElementById('dobYear');
  const dobError = document.getElementById('dobError');
  const generateBtn = document.getElementById('generateBtn');
  const viewTabs = document.getElementById('viewTabs');
  const viewLabel = document.getElementById('viewLabel');
  const expSlider = document.getElementById('expSlider');
  const expValue = document.getElementById('expValue');
  const summary = document.getElementById('summary');
  const sumLived = document.getElementById('sumLived');
  const sumRemaining = document.getElementById('sumRemaining');
  const sumTotal = document.getElementById('sumTotal');
  const sumPercent = document.getElementById('sumPercent');
  const gridEmpty = document.getElementById('gridEmpty');
  const lifeGrid = document.getElementById('lifeGrid');
  const tooltip = document.getElementById('tooltip');

  let currentView = 'years';
  let birthDate = null;
  let expectancy = 73;

  // Read DOB from URL params (passed from main calculator)
  const params = new URLSearchParams(window.location.search);
  if (params.get('d') && params.get('m') && params.get('y')) {
    dobDay.value = params.get('d');
    dobMonth.value = params.get('m');
    dobYear.value = params.get('y');
    // Auto-generate
    setTimeout(() => generateBtn.click(), 600);
  }

  // (Intro animations handled by script.js in the SPA setup)

  // Events
  generateBtn.addEventListener('click', handleGenerate);
  [dobDay, dobMonth, dobYear].forEach(inp => {
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); handleGenerate(); } });
    inp.addEventListener('input', () => {
      dobError.textContent = '';
      autoAdvance(inp);
    });
  });

  viewTabs.addEventListener('click', e => {
    const tab = e.target.closest('.tab');
    if (!tab || tab.classList.contains('active')) return;
    viewTabs.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentView = tab.dataset.view;
    viewLabel.textContent = currentView.charAt(0).toUpperCase() + currentView.slice(1);
    if (birthDate) renderGrid();
  });

  expSlider.addEventListener('input', () => {
    expectancy = parseInt(expSlider.value);
    expValue.textContent = expectancy;
    if (birthDate) renderGrid();
  });

  // Tooltip
  document.addEventListener('mousemove', e => {
    tooltip.style.left = e.clientX + 14 + 'px';
    tooltip.style.top = e.clientY - 10 + 'px';
  });

  function handleGenerate() {
    const d = parseInt(dobDay.value);
    const m = parseInt(dobMonth.value);
    const y = parseInt(dobYear.value);

    if (!d || !m || !y || d < 1 || d > 31 || m < 1 || m > 12 || y < 1900 || y > new Date().getFullYear()) {
      dobError.textContent = 'Please enter a valid date of birth.';
      return;
    }
    const dim = new Date(y, m, 0).getDate();
    if (d > dim) { dobError.textContent = `Day exceeds max (${dim}) for this month.`; return; }

    birthDate = new Date(y, m - 1, d);
    if (birthDate > new Date()) { dobError.textContent = 'Date cannot be in the future.'; return; }

    dobError.textContent = '';
    renderGrid();
  }

  function renderGrid() {
    const today = new Date();
    let totalUnits, livedUnits, unitLabel;
    const ageMs = today - birthDate;
    const ageDays = ageMs / 864e5;

    if (currentView === 'years') {
      totalUnits = expectancy;
      livedUnits = Math.floor(ageDays / 365.25);
      unitLabel = 'Year';
    } else if (currentView === 'months') {
      totalUnits = expectancy * 12;
      livedUnits = Math.floor(ageDays / 30.44);
      unitLabel = 'Month';
    } else {
      totalUnits = expectancy * 52;
      livedUnits = Math.floor(ageDays / 7);
      unitLabel = 'Week';
    }

    // Cap lived at total
    livedUnits = Math.min(livedUnits, totalUnits);
    const remaining = totalUnits - livedUnits - 1; // -1 for current
    const pct = ((livedUnits / totalUnits) * 100).toFixed(1);

    // Update summary
    summary.classList.remove('hidden');
    sumLived.textContent = livedUnits.toLocaleString();
    sumRemaining.textContent = Math.max(remaining, 0).toLocaleString();
    sumTotal.textContent = totalUnits.toLocaleString();
    sumPercent.textContent = pct + '%';

    // Animate summary
    if (typeof gsap !== 'undefined') {
      gsap.from('.sum-card', { y: 15, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' });
    }

    // Calculate cell size based on view
    let cellSize = 14; // Fixed size for all views

    // Build grid
    gridEmpty.classList.add('hidden');
    lifeGrid.classList.remove('hidden');
    lifeGrid.innerHTML = '';
    
    // Apply grid layout classes
    lifeGrid.className = `life-grid view-${currentView}`;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < totalUnits; i++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.style.width = cellSize + 'px';
      cell.style.height = cellSize + 'px';

      if (i < livedUnits) {
        cell.classList.add('lived');
      } else if (i === livedUnits) {
        cell.classList.add('current');
      } else {
        cell.classList.add('remaining');
      }

      // Tooltip data
      const unitNum = i + 1;
      let tooltipText;
      if (currentView === 'years') {
        const yr = birthDate.getFullYear() + i;
        const status = i < livedUnits ? '✓ Lived' : i === livedUnits ? '● Now' : '○ Ahead';
        tooltipText = `${unitLabel} ${unitNum} · ${yr} · ${status}`;
      } else if (currentView === 'months') {
        const date = new Date(birthDate);
        date.setMonth(date.getMonth() + i);
        const label = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        const status = i < livedUnits ? '✓ Lived' : i === livedUnits ? '● Now' : '○ Ahead';
        tooltipText = `${unitLabel} ${unitNum} · ${label} · ${status}`;
      } else {
        const status = i < livedUnits ? '✓ Lived' : i === livedUnits ? '● Now' : '○ Ahead';
        tooltipText = `${unitLabel} ${unitNum} of ${totalUnits} · ${status}`;
      }

      cell.addEventListener('mouseenter', () => {
        tooltip.textContent = tooltipText;
        tooltip.classList.remove('hidden');
      });
      cell.addEventListener('mouseleave', () => {
        tooltip.classList.add('hidden');
      });

      fragment.appendChild(cell);
    }
    lifeGrid.appendChild(fragment);

    // Stagger animation with GSAP
    if (typeof gsap !== 'undefined') {
      const cells = lifeGrid.querySelectorAll('.cell');
      gsap.from(cells, {
        scale: 0, opacity: 0, duration: 0.3,
        stagger: { amount: 1.5, from: 'start' },
        ease: 'back.out(1.5)',
      });
    }
  }

  function autoAdvance(inp) {
    const max = inp === dobYear ? 4 : 2;
    if (inp.value.length >= max) {
      if (inp === dobDay) dobMonth.focus();
      else if (inp === dobMonth) dobYear.focus();
    }
  }
});
