/* main.js — Flipbook logic
   Phase 2: StPageFlip init, arrows, keyboard
   Phase 3: Finalized page dimensions
   Phase 4: Responsive mobile/desktop switching, swipe confirmed
*/

(function () {
  'use strict';

  var TOTAL_PAGES = 10;
  var MOBILE_BP   = 640; // px — single-page below this width

  // ── Elements ────────────────────────────────────────────────────────────
  var container = document.getElementById('flipbook');
  var btnPrev   = document.getElementById('btn-prev');
  var btnNext   = document.getElementById('btn-next');
  var counter   = document.getElementById('page-counter');

  // Snapshot the original .page nodes BEFORE StPageFlip restructures the DOM.
  // We re-clone these every time buildFlipbook() runs so the DOM is fresh.
  var originalPages = Array.from(container.querySelectorAll('.page'))
    .map(function (p) { return p.cloneNode(true); });

  var pageFlip   = null;
  var activeMode = null; // 'desktop' | 'mobile'

  // ── Counter + arrow state ──────────────────────────────────────────────
  function updateCounter() {
    if (!pageFlip) return;
    var idx = pageFlip.getCurrentPageIndex();
    counter.textContent = (idx + 1) + ' / ' + TOTAL_PAGES;
    btnPrev.disabled = (idx === 0);
    btnNext.disabled = (idx >= TOTAL_PAGES - 1);
  }

  // ── Build / rebuild the flipbook ───────────────────────────────────────
  function buildFlipbook() {
    var isMobile = window.innerWidth < MOBILE_BP;
    var newMode  = isMobile ? 'mobile' : 'desktop';

    // Skip if mode hasn't changed and we're already initialized
    if (newMode === activeMode && pageFlip) return;
    activeMode = newMode;

    // Restore fresh page nodes — StPageFlip rewrites the container DOM on init
    container.innerHTML = '';
    originalPages.forEach(function (p) {
      container.appendChild(p.cloneNode(true));
    });

    // Page dimensions — maintain 2009:2600 portrait ratio (width ÷ height ≈ 0.7727)
    // Desktop: 456 × 590  |  Mobile: scales to fit the viewport width
    var pageW = isMobile ? Math.min(window.innerWidth - 40, 380) : 456;
    var pageH = Math.round(pageW / 0.7727);

    pageFlip = new St.PageFlip(container, {
      width:               pageW,
      height:              pageH,
      usePortrait:         isMobile,  // single page on mobile, spread on desktop
      showCover:           true,      // pages 1 & 10 render as single-page covers
      drawShadow:          true,
      flippingTime:        700,
      mobileScrollSupport: false,
      clickEventForward:   true,
      maxShadowOpacity:    0.5,
      showPageCorners:     !isMobile,
      disableFlipByClick:  false,
      swipeDistance:       30,        // built-in touch swipe — no extra code needed
    });

    pageFlip.loadFromHTML(container.querySelectorAll('.page'));

    // Re-wire flip events after each rebuild
    pageFlip.on('flip', updateCounter);
    pageFlip.on('init', updateCounter);
  }

  // ── Arrow navigation ───────────────────────────────────────────────────
  btnPrev.addEventListener('click', function () {
    if (pageFlip) pageFlip.flipPrev();
  });

  btnNext.addEventListener('click', function () {
    if (pageFlip) pageFlip.flipNext();
  });

  // Keyboard arrow keys
  document.addEventListener('keydown', function (e) {
    if (!pageFlip) return;
    if (e.key === 'ArrowLeft')  { pageFlip.flipPrev(); }
    if (e.key === 'ArrowRight') { pageFlip.flipNext(); }
  });

  // ── Resize handler (debounced) — switches mode when crossing 640px ─────
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(buildFlipbook, 200);
  });

  // ── Initial build ──────────────────────────────────────────────────────
  buildFlipbook();

}());
