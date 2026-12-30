/* MDINU — Fine Art Takeovers
   Filter state, lightbox, and mint copy. No dependencies. */
(() => {
  'use strict';

  const COLLECTION_LABELS = {
    'fine-art': 'Fine Art Takeovers',
    'lore-panels': 'Lore Panels',
    clips: 'Moving Pictures',
    archive: 'The Archive',
    'great-work': 'The Great Work',
    glitchcore: 'Glitchcore',
  };

  const MINT_ADDRESS = 'FTvSPxKyvfPGtySyvsqjPZJDJLd8CnWRQtqttCgHxn5L';

  /* ---------------------------------------------------------------- Filters */

  const pieces = Array.from(document.querySelectorAll('#gallery .piece'));
  const chips = Array.from(document.querySelectorAll('[data-filter]'));
  const countEl = document.getElementById('gallery-count');
  const greatWorkGroups = Array.from(document.querySelectorAll('[data-great-work-act]'));
  const greatWorkNote = document.getElementById('great-work-note');

  function applyFilter(filter) {
    const showGreatWorkMode = filter === 'great-work';
    let visibleCount = 0;
    pieces.forEach((piece) => {
      const show = filter === 'all' || piece.dataset.collection === filter;
      piece.hidden = !show;
      if (show) visibleCount += 1;
    });
    greatWorkGroups.forEach((group) => {
      group.hidden = !showGreatWorkMode;
    });
    if (greatWorkNote) greatWorkNote.hidden = !showGreatWorkMode;
    chips.forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.dataset.filter === filter));
    });
    if (countEl) {
      countEl.textContent = filter === 'all'
        ? `Showing all ${pieces.length} pieces`
        : `Showing ${visibleCount} of ${pieces.length} pieces · ${COLLECTION_LABELS[filter] || filter}`;
    }
  }

  function visiblePieces() {
    return pieces.filter((piece) => !piece.hidden);
  }

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      applyFilter(chip.dataset.filter || 'all');
    });
  });

  applyFilter('all');

  /* --------------------------------------------------------------- Lightbox */

  const dialog = document.getElementById('lightbox');
  const mediaEl = document.getElementById('lightbox-media');
  const countLabel = document.getElementById('lightbox-count');
  const metaEl = document.getElementById('lightbox-meta');
  const titleEl = document.getElementById('lightbox-title');
  const captionEl = document.getElementById('lightbox-caption');
  const sourceEl = document.getElementById('lightbox-source');

  let currentIndex = -1;
  let lastOpener = null;

  function textOf(root, selector) {
    const el = root.querySelector(selector);
    return el ? el.textContent.trim() : '';
  }

  function readPiece(piece) {
    const stageImg = piece.querySelector('.piece__stage img');
    const isVideo = piece.dataset.media === 'video';
    const collectionSlug = piece.dataset.collection || '';
    const dateEl = piece.querySelector('.piece__date');
    const sourceLink = piece.querySelector('.piece__source a');

    return {
      number: piece.dataset.number || '',
      title: textOf(piece, '.piece__trigger'),
      collection: COLLECTION_LABELS[collectionSlug] || collectionSlug,
      date: dateEl ? dateEl.textContent.trim() : '',
      caption: textOf(piece, '.piece__caption'),
      source: textOf(piece, '.piece__source'),
      sourceUrl: sourceLink ? sourceLink.getAttribute('href') || '' : '',
      kind: isVideo ? 'video' : 'image',
      src: isVideo ? piece.dataset.src || '' : stageImg ? stageImg.getAttribute('src') || '' : '',
      poster: isVideo ? piece.dataset.poster || '' : '',
      alt: stageImg ? stageImg.getAttribute('alt') || '' : '',
      width: Number(piece.dataset.width) || 0,
      height: Number(piece.dataset.height) || 0,
    };
  }

  function stopMedia() {
    if (!mediaEl) return;
    const video = mediaEl.querySelector('video');
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    mediaEl.replaceChildren();
  }

  function renderLightbox() {
    if (!dialog || !mediaEl) return;
    const list = visiblePieces();
    if (!list.length) return;

    currentIndex = ((currentIndex % list.length) + list.length) % list.length;
    const data = readPiece(list[currentIndex]);

    stopMedia();

    if (data.kind === 'video') {
      const video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.poster = data.poster;
      video.src = data.src;
      if (data.width && data.height) {
        video.width = data.width;
        video.height = data.height;
      }
      video.setAttribute('aria-label', `Video: ${data.title}. ${data.caption}`);
      mediaEl.appendChild(video);
    } else {
      const img = document.createElement('img');
      img.src = data.src;
      img.alt = data.alt;
      img.decoding = 'async';
      if (data.width && data.height) {
        img.width = data.width;
        img.height = data.height;
      }
      mediaEl.appendChild(img);
    }

    countLabel.textContent = `No. ${data.number} · ${currentIndex + 1} / ${list.length}`;
    metaEl.textContent = `${data.collection} · ${data.date}`;
    titleEl.textContent = data.title;
    captionEl.textContent = data.caption;
    sourceEl.replaceChildren();
    if (data.sourceUrl) {
      const link = document.createElement('a');
      link.setAttribute('href', data.sourceUrl);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = data.source || 'Source on X';
      link.setAttribute('aria-label', `${link.textContent} for No. ${data.number} (opens in new tab)`);
      sourceEl.appendChild(link);
    } else {
      sourceEl.textContent = data.source;
    }
  }

  function openLightbox(piece, opener) {
    if (!dialog || !piece) return;
    if (piece.hidden) applyFilter('all');
    const list = visiblePieces();
    const index = list.indexOf(piece);
    if (index === -1) return;

    currentIndex = index;
    lastOpener = opener || document.activeElement;
    renderLightbox();

    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('has-lightbox');
    const closeBtn = dialog.querySelector('[data-lightbox-close]');
    if (closeBtn) closeBtn.focus();
  }

  function finishClose() {
    stopMedia();
    document.documentElement.classList.remove('has-lightbox');
    if (lastOpener && typeof lastOpener.focus === 'function' && document.contains(lastOpener)) {
      lastOpener.focus({ preventScroll: true });
    }
    lastOpener = null;
    currentIndex = -1;
  }

  function closeLightbox() {
    if (!dialog) return;
    if (!dialog.open) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      finishClose();
    }
  }

  function stepLightbox(delta) {
    if (!dialog || !dialog.open) return;
    const list = visiblePieces();
    if (!list.length) return;
    currentIndex = (currentIndex + delta + list.length) % list.length;
    renderLightbox();
  }

  if (dialog && mediaEl) {
    const closeBtn = dialog.querySelector('[data-lightbox-close]');
    const prevBtn = dialog.querySelector('[data-lightbox-prev]');
    const nextBtn = dialog.querySelector('[data-lightbox-next]');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => stepLightbox(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepLightbox(1));

    dialog.addEventListener('close', finishClose);

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      closeLightbox();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeLightbox();
    });

    dialog.addEventListener('keydown', (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const target = event.target;
      if (target instanceof Element && target.closest('video')) return;
      event.preventDefault();
      stepLightbox(event.key === 'ArrowRight' ? 1 : -1);
    });
  }

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const opener = target.closest('[data-open-piece]');
    if (!opener) return;
    const piece = document.getElementById(`piece-${opener.dataset.openPiece}`);
    if (!piece) return;
    event.preventDefault();
    openLightbox(piece, opener);
  });

  /* ------------------------------------------------------------------- Latest nav */

  const navLatest = document.querySelector('[data-nav-latest]');
  if (navLatest) {
    navLatest.addEventListener('click', () => {
      const latest = document.getElementById('piece-002');
      if (latest && latest.hidden) applyFilter('all');
    });
  }

  /* --------------------------------------------------------------- Mint copy */

  const copyBtn = document.getElementById('copy-mint');
  const copyStatus = document.getElementById('copy-status');
  let copyResetTimer = null;

  async function writeClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch (error) {
        /* fall through to the legacy path */
      }
    }
    const helper = document.createElement('textarea');
    helper.value = text;
    helper.setAttribute('readonly', '');
    helper.style.position = 'fixed';
    helper.style.top = '-1000px';
    helper.style.opacity = '0';
    document.body.appendChild(helper);
    helper.select();
    helper.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    helper.remove();
    if (!ok) throw new Error('Copy command was rejected');
  }

  function setCopyFeedback(ok) {
    if (!copyBtn) return;
    const label = copyBtn.querySelector('.copy-btn__label');
    copyBtn.classList.toggle('is-copied', ok);
    if (label) label.textContent = ok ? 'Copied' : 'Try again';
    if (copyStatus) {
      copyStatus.textContent = ok
        ? 'Mint address copied to clipboard.'
        : 'Copy failed. Select the address and copy it manually.';
    }
    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      copyBtn.classList.remove('is-copied');
      if (label) label.textContent = 'Copy';
      if (copyStatus) copyStatus.textContent = '';
    }, 2200);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      try {
        await writeClipboard(MINT_ADDRESS);
        setCopyFeedback(true);
      } catch (error) {
        setCopyFeedback(false);
      }
    });
  }
})();
