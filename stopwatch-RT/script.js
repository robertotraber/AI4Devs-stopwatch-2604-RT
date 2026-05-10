/* ============================================================
   Online-Stopwatch — Stopwatch + Countdown
   ============================================================ */

   (() => {
    'use strict';
  
    /* ---------- State ---------- */
    const state = {
      view: 'home',
      sw: {
        running: false,
        elapsed: 0,        // accumulated ms when paused
        startTs: 0,        // performance.now() when current run started
        rafId: null
      },
      cd: {
        mode: 'setup',     // setup | ready | running | paused | finished
        input: '',         // up to 6 raw digits (HHMMSS)
        totalMs: 0,        // configured duration
        remainingMs: 0,    // remaining when paused/ready
        deadlineTs: 0,     // performance.now() when timer should hit 0
        rafId: null
      }
    };
  
    /* ---------- Helpers ---------- */
    const $ = (id) => document.getElementById(id);
    const pad2 = (n) => String(n).padStart(2, '0');
    const pad3 = (n) => String(n).padStart(3, '0');
  
    function formatTime(ms) {
      if (ms < 0) ms = 0;
      const totalSec = Math.floor(ms / 1000);
      const h = Math.floor(totalSec / 3600);
      const m = Math.floor((totalSec % 3600) / 60);
      const s = totalSec % 60;
      return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
    }
    function formatMsRemainder(ms) {
      if (ms < 0) ms = 0;
      return pad3(Math.floor(ms % 1000));
    }
  
    /* ---------- View routing ---------- */
    function go(view) {
      state.view = view;
      document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
      $(`view-${view}`).classList.add('active');
      // Cosmetic: scroll to top on switch
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  
    document.querySelectorAll('[data-go]').forEach(el => {
      el.addEventListener('click', () => {
        const target = el.dataset.go;
        // Reset timers when leaving their views (e.g. via Back button)
        if (state.view === 'stopwatch' && target !== 'stopwatch') {
          swClear();
        } else if (state.view === 'countdown' && target !== 'countdown') {
          cdResetToSetup();
        }
        go(target);
      });
    });
  
    /* ============================================================
       STOPWATCH
       ============================================================ */
    const swPrimary = $('sw-primary');
    const swClearBtn = $('sw-clear');
  
    function swCurrentMs() {
      if (state.sw.running) {
        return state.sw.elapsed + (performance.now() - state.sw.startTs);
      }
      return state.sw.elapsed;
    }
  
    function swRender() {
      const ms = swCurrentMs();
      $('sw-time').textContent = formatTime(ms);
      $('sw-ms').textContent = formatMsRemainder(ms);
    }
  
    function swTick() {
      swRender();
      if (state.sw.running) {
        state.sw.rafId = requestAnimationFrame(swTick);
      }
    }
  
    function swStart() {
      state.sw.running = true;
      state.sw.startTs = performance.now();
      swTick();
      swUpdateButtons();
    }
  
    function swPause() {
      state.sw.elapsed += performance.now() - state.sw.startTs;
      state.sw.running = false;
      cancelAnimationFrame(state.sw.rafId);
      swRender();
      swUpdateButtons();
    }
  
    function swClear() {
      if (state.sw.running) cancelAnimationFrame(state.sw.rafId);
      state.sw.running = false;
      state.sw.elapsed = 0;
      swRender();
      swUpdateButtons();
    }
  
    function swUpdateButtons() {
      if (state.sw.running) {
        swPrimary.textContent = 'Pause';
        swPrimary.className = 'btn btn-pause';
      } else if (state.sw.elapsed > 0) {
        swPrimary.textContent = 'Continue';
        swPrimary.className = 'btn btn-continue';
      } else {
        swPrimary.textContent = 'Start';
        swPrimary.className = 'btn btn-start';
      }
    }
  
    swPrimary.addEventListener('click', () => {
      if (state.sw.running) swPause();
      else swStart();
    });
    swClearBtn.addEventListener('click', swClear);
  
    /* ============================================================
       COUNTDOWN
       ============================================================ */
    const cdPrimary = $('cd-primary');
    const cdClearBtn = $('cd-clear');
    const cdKeypad = $('cd-keypad');
    const cdControls = $('cd-controls');
    const cdSetBtn = $('cd-set');
    const cdKeypadClearBtn = $('cd-keypad-clear');
    const cdDisplay = $('cd-display');
  
    /* --- Setup mode (digit entry) --- */
    function cdAddDigit(d) {
      const cd = state.cd;
      if (cd.input === '' && d === '0') return; // ignore leading zero
      cd.input = (cd.input + d).slice(-6); // keep last 6
      cdRenderSetup();
    }
  
    function cdClearInput() {
      state.cd.input = '';
      cdRenderSetup();
    }
  
    function cdRenderSetup() {
      const padded = state.cd.input.padStart(6, '0');
      const hh = padded.substring(0, 2);
      const mm = padded.substring(2, 4);
      const ss = padded.substring(4, 6);
      $('cd-time').textContent = `${hh}:${mm}:${ss}`;
      $('cd-ms').textContent = '000';
    }
  
    function cdSet() {
      const padded = state.cd.input.padStart(6, '0');
      const hh = parseInt(padded.substring(0, 2), 10);
      const mm = parseInt(padded.substring(2, 4), 10);
      const ss = parseInt(padded.substring(4, 6), 10);
      const totalSec = hh * 3600 + mm * 60 + ss;
      if (totalSec <= 0) return; // nothing to set
  
      state.cd.totalMs = totalSec * 1000;
      state.cd.remainingMs = state.cd.totalMs;
      state.cd.mode = 'ready';
  
      cdRenderRemaining();
      cdShowControls();
      cdUpdateButtons();
    }
  
    /* --- Run mode --- */
    function cdShowControls() {
      cdKeypad.classList.add('hidden');
      cdControls.classList.remove('hidden');
    }
    function cdShowKeypad() {
      cdControls.classList.add('hidden');
      cdKeypad.classList.remove('hidden');
    }
  
    function cdRemainingNow() {
      if (state.cd.mode === 'running') {
        return Math.max(0, state.cd.deadlineTs - performance.now());
      }
      return state.cd.remainingMs;
    }
  
    function cdRenderRemaining() {
      const ms = cdRemainingNow();
      $('cd-time').textContent = formatTime(ms);
      $('cd-ms').textContent = formatMsRemainder(ms);
    }
  
    function cdTick() {
      const remaining = cdRemainingNow();
      cdRenderRemaining();
      if (remaining <= 0 && state.cd.mode === 'running') {
        cdFinish();
        return;
      }
      if (state.cd.mode === 'running') {
        state.cd.rafId = requestAnimationFrame(cdTick);
      }
    }
  
    function cdStart() {
      state.cd.mode = 'running';
      state.cd.deadlineTs = performance.now() + state.cd.remainingMs;
      cdTick();
      cdUpdateButtons();
    }
  
    function cdPause() {
      state.cd.remainingMs = Math.max(0, state.cd.deadlineTs - performance.now());
      state.cd.mode = 'paused';
      cancelAnimationFrame(state.cd.rafId);
      cdRenderRemaining();
      cdUpdateButtons();
    }
  
    function cdResetToSetup() {
      cancelAnimationFrame(state.cd.rafId);
      stopAlarm();
      cdDisplay.classList.remove('alarm');
      cdPrimary.classList.remove('invisible');
      state.cd.mode = 'setup';
      state.cd.input = '';
      state.cd.totalMs = 0;
      state.cd.remainingMs = 0;
      cdRenderSetup();
      cdShowKeypad();
    }
  
    function cdClear() {
      // From running/paused/finished: reset to ready, keeping the originally set time
      const m = state.cd.mode;
      if ((m === 'running' || m === 'paused' || m === 'finished') && state.cd.totalMs > 0) {
        cancelAnimationFrame(state.cd.rafId);
        stopAlarm();
        cdDisplay.classList.remove('alarm');
        cdPrimary.classList.remove('invisible');
        state.cd.remainingMs = state.cd.totalMs;
        state.cd.mode = 'ready';
        cdRenderRemaining();
        cdUpdateButtons();
        return;
      }
  
      // From ready or setup: go back to keypad to enter a new time
      cdResetToSetup();
    }
  
    function cdFinish() {
      state.cd.mode = 'finished';
      state.cd.remainingMs = 0;
      $('cd-time').textContent = '00:00:00';
      $('cd-ms').textContent = '000';
      cdDisplay.classList.add('alarm');
      cdPrimary.classList.add('invisible'); // hide Pause/Continue, only Clear visible
      playAlarm();
    }
  
    function cdUpdateButtons() {
      const m = state.cd.mode;
      if (m === 'running') {
        cdPrimary.textContent = 'Pause';
        cdPrimary.className = 'btn btn-pause';
        cdPrimary.disabled = false;
      } else if (m === 'paused') {
        cdPrimary.textContent = 'Continue';
        cdPrimary.className = 'btn btn-continue';
        cdPrimary.disabled = false;
      } else if (m === 'ready') {
        cdPrimary.textContent = 'Start';
        cdPrimary.className = 'btn btn-start';
        cdPrimary.disabled = false;
      } else if (m === 'finished') {
        cdPrimary.textContent = 'Done';
        cdPrimary.className = 'btn btn-start';
        cdPrimary.disabled = true;
      }
    }
  
    /* --- Alarm sound: bell chime (Web Audio) --- */
    let audioCtx = null;
    let activeAlarmNodes = [];
  
    function getAudioCtx() {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      return audioCtx;
    }
  
    // Single bell strike: fundamental + perfect fifth harmonic, fast attack, exp decay
    function playBellChime(t0) {
      const ctx = getAudioCtx();
      const partials = [
        { freq: 1318.5, gain: 0.28, dur: 1.6 }, // E6 fundamental
        { freq: 1975.5, gain: 0.14, dur: 1.3 }, // B6, perfect 5th
      ];
      partials.forEach(({ freq, gain: g, dur }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(0, t0);
        gain.gain.linearRampToValueAtTime(g, t0 + 0.005);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.start(t0);
        osc.stop(t0 + dur);
        activeAlarmNodes.push({ osc, gain });
      });
    }
  
    function playAlarm() {
      try {
        const ctx = getAudioCtx();
        activeAlarmNodes = [];
        // 3 chimes spaced 0.6s apart
        for (let i = 0; i < 3; i++) {
          playBellChime(ctx.currentTime + i * 0.6);
        }
      } catch (err) {
        console.warn('Alarm unavailable:', err);
      }
    }
  
    function stopAlarm() {
      if (!audioCtx) return;
      const t = audioCtx.currentTime;
      activeAlarmNodes.forEach(({ osc, gain }) => {
        try { gain.gain.cancelScheduledValues(t); } catch (e) {}
        try { gain.gain.setValueAtTime(0, t); } catch (e) {}
        try { osc.stop(t); } catch (e) {}
      });
      activeAlarmNodes = [];
    }
  
    /* --- Countdown event wiring --- */
    cdKeypad.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.digit !== undefined) cdAddDigit(btn.dataset.digit);
    });
    cdSetBtn.addEventListener('click', cdSet);
    cdKeypadClearBtn.addEventListener('click', cdClearInput);
  
    cdPrimary.addEventListener('click', () => {
      const m = state.cd.mode;
      if (m === 'ready' || m === 'paused') cdStart();
      else if (m === 'running') cdPause();
    });
    cdClearBtn.addEventListener('click', cdClear);
  
    /* --- Initial paint --- */
    cdRenderSetup();
    swRender();
    swUpdateButtons();
  })();