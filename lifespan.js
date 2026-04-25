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
  let lastView = null;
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
    if (viewLabel) viewLabel.textContent = currentView.charAt(0).toUpperCase() + currentView.slice(1);
    if (birthDate) renderGrid();
  });

  expSlider.addEventListener('input', () => {
    expValue.textContent = expSlider.value;
  });

  expSlider.addEventListener('change', () => {
    expectancy = parseInt(expSlider.value);
    lastView = null; // Force grid rebuild
    if (birthDate) renderGrid();
  });

  // Tooltip
  document.addEventListener('mousemove', e => {
    tooltip.style.left = e.clientX + 14 + 'px';
    tooltip.style.top = e.clientY - 10 + 'px';
  });

  // Wallpaper Download
  const downloadBtn = document.getElementById('downloadBtn');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      const exportArea = document.getElementById('exportArea');
      if (!exportArea || typeof html2canvas === 'undefined') return;

      const originalBg = exportArea.style.background;
      exportArea.style.background = '#080812'; // Deep dark background for wallpaper

      downloadBtn.textContent = '📸 Generating...';

      html2canvas(exportArea, {
        backgroundColor: '#080812',
        scale: 3 // Ultra high-res
      }).then(canvas => {
        exportArea.style.background = originalBg;
        downloadBtn.textContent = '📸 Download Wallpaper';

        const link = document.createElement('a');
        link.download = `My_Life_in_${currentView}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }).catch(err => {
        console.error('Error generating wallpaper:', err);
        exportArea.style.background = originalBg;
        downloadBtn.textContent = '📸 Download Failed';
        setTimeout(() => downloadBtn.textContent = '📸 Download Wallpaper', 2000);
      });
    });
  }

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

    const daysPerYear = 365.2425;
    
    if (currentView === 'years') {
      totalUnits = expectancy;
      livedUnits = Math.floor(ageDays / daysPerYear);
      unitLabel = 'Year';
    } else if (currentView === 'months') {
      totalUnits = expectancy * 12;
      livedUnits = Math.floor(ageDays / (daysPerYear / 12));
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

    // Update summary once per render
    if (lastView !== currentView) {
      summary.classList.remove('hidden');
      if (typeof gsap !== 'undefined') {
        gsap.from('.sum-card', { y: 15, opacity: 0, duration: 0.5, stagger: 0.08, ease: 'power3.out' });
      }
    }
    sumLived.textContent = livedUnits.toLocaleString();
    sumRemaining.textContent = Math.max(remaining, 0).toLocaleString();
    sumTotal.textContent = totalUnits.toLocaleString();
    sumPercent.textContent = pct + '%';

    // Rebuild or Update Grid
    if (lastView !== currentView) {
      gridEmpty.classList.add('hidden');
      lifeGrid.classList.remove('hidden');
      lifeGrid.innerHTML = '';
      lifeGrid.className = `life-grid view-${currentView}`;
      
      let cellSize = 14;



      const fragment = document.createDocumentFragment();
      for (let i = 0; i < totalUnits; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.style.width = cellSize + 'px';
        cell.style.height = cellSize + 'px';

        if (i < livedUnits) cell.classList.add('lived');
        else if (i === livedUnits) cell.classList.add('current');
        else cell.classList.add('remaining');

        cell.dataset.index = i;
        cell.addEventListener('mouseenter', (e) => {
          const idx = parseInt(e.target.dataset.index);
          const unitNum = idx + 1;
          const status = idx < livedUnits ? '✓ Passed' : idx === livedUnits ? '● Current' : '○ Remaining';
          tooltip.textContent = `${unitLabel} ${unitNum.toLocaleString()} of ${totalUnits.toLocaleString()} · ${status}`;
          tooltip.classList.remove('hidden');
        });
        cell.addEventListener('mouseleave', () => {
          tooltip.classList.add('hidden');
        });

        fragment.appendChild(cell);
      }

      lifeGrid.appendChild(fragment);

      if (typeof gsap !== 'undefined') {
        gsap.from(lifeGrid, { opacity: 0, duration: 0.4, y: 10, ease: 'power2.out' });
      }
      
      lastView = currentView;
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
