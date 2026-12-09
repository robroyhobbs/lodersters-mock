/* Loadsters site interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var VIMEO_ID = '1119256052';
  var VIMEO_HASH = 'c196f23e30';
  var DEMO_URL = 'https://player.vimeo.com/video/' + VIMEO_ID + '?h=' + VIMEO_HASH + '&autoplay=1&dnt=1';

  var BIOS = {
    bill: {
      name: 'Bill Kearns', role: 'Chief Executive Officer',
      photo: 'https://cdn.prod.website-files.com/6864371a59ad28768163838f/687d845e310ecde1bedda215_William%20Kerns.png',
      linkedin: 'https://www.linkedin.com/in/bill-kearns/',
      text: [
        'Bill brings over two decades of senior finance and corporate development experience across public companies, private enterprises, venture-backed startups and regulated industries, including leadership roles at Alaska Air Group, PACCAR, Reside and Zipwhip.',
        'He is known for bridging strategic vision with operational execution, from contract structuring and negotiations to scaling startups and building capital strategies for long-term growth. Bill was named CEO in January 2026 after serving as CFO.'
      ]
    },
    gerry: {
      name: 'Gerry Cutler', role: 'Founder, President and COO',
      photo: 'https://cdn.prod.website-files.com/6864371a59ad28768163838f/687d807c4e8dc11e691d094f_Gerry%20Cutler.png',
      linkedin: 'https://www.linkedin.com/in/gerald-cutler-125ba6/',
      text: [
        'Gerry began his aviation career as a ramp agent, where a workplace injury gave him a first-hand understanding of the risks and inefficiencies in ground handling. That experience helped inspire Loadsters.',
        'He has spent over 40 years in aviation since, including leading aviation operations modeling, customer engagement and marketing for Asia-Pacific at Boeing, and managing daily flight operations at Alaska Airlines.'
      ]
    },
    dan: {
      name: 'Dan Knodle', role: 'Director of Product Development',
      photo: 'https://cdn.prod.website-files.com/6864371a59ad28768163838f/687d80f6eef2e76ea5b0dfbd_Dan%20Knodle.png',
      linkedin: 'https://www.linkedin.com/in/knodle/',
      text: [
        'Dan has spent more than three decades turning complex ideas into manufacturable products. He is named on 26 U.S. patents, developed a product with over a billion units sold, and set up six contract manufacturing operations.',
        'His work spans medical devices, infrared sensing, consumer electronics and connected hardware.'
      ]
    },
    dmitry: {
      name: 'Dmitry Kaplan, PhD', role: 'Chief Technical Officer',
      photo: 'https://cdn.prod.website-files.com/6864371a59ad28768163838f/68a75535b1e783fcee5d323e_Dmitry%20Kaplan.png',
      linkedin: 'https://www.linkedin.com/in/dmitrykaplan/',
      text: [
        'Dmitry earned his PhD in Electronics and AI from the University of Washington and founded KaplanDesign, LLC, leading work in data discovery, medical diagnostic instrumentation and complex signal processing.',
        'His contributions include diagnostic and therapeutic ultrasound systems, seizure prediction and defibrillator algorithms, alongside engineering work in fields from spam detection to cellular fraud prevention.'
      ]
    },
    jon: {
      name: 'Jon Mitchell', role: 'Head of Business Development',
      photo: 'https://cdn.prod.website-files.com/6864371a59ad28768163838f/68a755272f90418ec3b6e87b_Jon%20Mitchell.png',
      linkedin: 'https://www.linkedin.com/in/jonathon-w-mitchell/',
      text: [
        'Jon has more than 20 years leading global sales, marketing and product strategy in commercial aviation. He founded Lele Aviation Consulting, advising start-ups on sales growth, capture planning and M&A due diligence.',
        'He was previously VP of Sales and Marketing at Pexco Aerospace (a TransDigm company), with senior roles at HAECO CabinSolutions and B/E Aerospace, where he launched product lines and opened markets in Asia and the Middle East.'
      ]
    }
  };

  var PARTS = {
    1: { title: 'Unibody frame', body: 'A one-piece frame built for tough, changing ramp conditions, carrying loads up to 150 lb.', spec: 'Under 32 lb per board' },
    2: { title: 'End-to-end connection', body: 'Boards connect quickly end to end, so you can adjust the overall length to fit the hold.', spec: '42 in per board, up to 17.5 ft' },
    3: { title: 'Controls and safety stop', body: 'Standard controls for speed, direction and safety stops, right on the board.', spec: '6, 12 or 18 bags a minute' },
    4: { title: 'Wireless sync', body: 'Boards communicate wirelessly for fast setup and synchronized operation. No cables on the hold floor.', spec: 'Synchronized speed and stops' },
    5: { title: 'Battery and hub', body: 'Each board is battery powered and recharges between flights in the hub, mounted on the belt loader or in a baggage cart.', spec: '5 boards and 1 charging hub' }
  };

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ---------- Modals ---------- */
  var lastFocus = null;
  function openModal(m) {
    lastFocus = document.activeElement;
    m.classList.add('open');
    document.body.style.overflow = 'hidden';
    var c = $('[data-close]', m); if (c) c.focus();
  }
  function closeModal(m) {
    m.classList.remove('open');
    document.body.style.overflow = '';
    var mount = $('[data-video-mount]', m); if (mount) mount.innerHTML = '';
    if (lastFocus) lastFocus.focus();
  }
  function initModals() {
    $$('.modal').forEach(function (m) {
      $$('[data-close]', m).forEach(function (b) { b.addEventListener('click', function () { closeModal(m); }); });
      m.addEventListener('click', function (e) { if (e.target === m) closeModal(m); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') $$('.modal.open').forEach(closeModal);
    });
  }

  /* ---------- Header ---------- */
  function initHeader() {
    var btn = $('[data-menu-btn]');
    var menu = $('[data-menu]');
    if (btn && menu) {
      btn.addEventListener('click', function () {
        var open = menu.classList.toggle('open');
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      });
      $$('a', menu).forEach(function (a) {
        a.addEventListener('click', function () { menu.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); });
      });
    }
    var links = $$('.nav a');
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach(function (a) { var s = document.getElementById(a.getAttribute('href').slice(1)); if (s) io.observe(s); });
  }

  /* ---------- Vimeo clips: muted loops of a segment of the 3D demo ---------- */
  var clipId = 0;
  function makeClip(holder) {
    var start = Number(holder.dataset.start || 0);
    var end = Number(holder.dataset.end || 0);
    var id = 'clip' + (++clipId);
    var iframe = document.createElement('iframe');
    iframe.src = 'https://player.vimeo.com/video/' + VIMEO_ID + '?h=' + VIMEO_HASH +
      '&background=1&autoplay=1&muted=1&loop=1&playsinline=1&autopause=0&dnt=1&api=1&player_id=' + id + '#t=' + start + 's';
    iframe.title = 'Loadsters 3D demo clip';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture';
    iframe.setAttribute('tabindex', '-1');
    iframe.setAttribute('aria-hidden', 'true');
    holder.appendChild(iframe);

    // Size the 16:9 player to cover its frame. The demo has captions burned into its top band and a
    // letterbox bar along its bottom, so those shares of the video sit outside the frame and the
    // rest is centred in it.
    var zoom = Number(holder.dataset.zoom || 1.04);
    var crop = Number(holder.dataset.crop || 0.22);
    var cropBottom = Number(holder.dataset.cropBottom || 0.09);
    var keep = 1 - crop - cropBottom;
    var fit = function () {
      var r = holder.getBoundingClientRect();
      var unit = Math.max(r.width / 16, r.height / (9 * keep)) * zoom;
      var w = unit * 16, h = unit * 9;
      iframe.style.width = Math.ceil(w) + 'px';
      iframe.style.height = Math.ceil(h) + 'px';
      iframe.style.left = Math.floor((r.width - w) / 2) + 'px';
      iframe.style.top = Math.floor((r.height - h * keep) / 2 - h * crop) + 'px';
    };
    fit();
    window.addEventListener('resize', fit);

    var post = function (method, value) {
      if (!iframe.contentWindow) return;
      var msg = value === undefined ? { method: method } : { method: method, value: value };
      iframe.contentWindow.postMessage(JSON.stringify(msg), 'https://player.vimeo.com');
    };

    window.addEventListener('message', function (e) {
      if (e.source !== iframe.contentWindow) return;
      var d = e.data;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
      if (!d || !d.event) return;
      if (d.event === 'ready') {
        // The postMessage API reports progress as playProgress; newer players also send timeupdate.
        post('addEventListener', 'playProgress');
        post('addEventListener', 'timeupdate');
        if (start) post('setCurrentTime', start);
        post('play');
      }
      if ((d.event === 'playProgress' || d.event === 'timeupdate') && d.data) {
        var t = d.data.seconds;
        // Show the player only once it is inside its segment, so the title card at 0:00 never flashes.
        if (t >= start - 0.25 && (!end || t < end)) iframe.classList.add('ready');
        if (end && t >= end) post('setCurrentTime', start);
      }
    });

    // Fallback in case timeupdate events never arrive; the poster stays visible until then.
    iframe.addEventListener('load', function () { setTimeout(function () { iframe.classList.add('ready'); }, 6000); });
    return { iframe: iframe, play: function () { post('play'); }, pause: function () { post('pause'); } };
  }

  function initVideo() {
    if (reduceMotion) return;
    var holders = $$('[data-vimeo]');
    if (!('IntersectionObserver' in window)) { holders.forEach(makeClip); return; }
    var clips = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var h = en.target;
        if (en.isIntersecting) {
          if (!clips.has(h)) clips.set(h, makeClip(h));
          else clips.get(h).play();
        } else if (clips.has(h)) {
          clips.get(h).pause();
        }
      });
    }, { rootMargin: '200px 0px' });
    holders.forEach(function (h) { io.observe(h); });
  }

  function initVideoModal() {
    var modal = $('#video-modal');
    if (!modal) return;
    $$('[data-open-video]').forEach(function (b) {
      b.addEventListener('click', function () {
        $('[data-video-mount]', modal).innerHTML = '<iframe src="' + DEMO_URL + '" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Loadsters walkthrough video"></iframe>';
        openModal(modal);
      });
    });
  }

  /* ---------- Hardware inspector ---------- */
  function initInspector() {
    var root = $('#hardware-inspector');
    if (!root) return;
    var pins = $$('[data-hotspot]', root);
    var btns = $$('[data-hotspot-btn]', root);
    function select(id) {
      var p = PARTS[id]; if (!p) return;
      $('[data-hs-title]', root).textContent = p.title;
      $('[data-hs-body]', root).textContent = p.body;
      $('[data-hs-spec]', root).textContent = p.spec;
      pins.forEach(function (el) { var on = el.dataset.hotspot === String(id); el.classList.toggle('active', on); el.setAttribute('aria-pressed', String(on)); });
      btns.forEach(function (el) { var on = el.dataset.hotspotBtn === String(id); el.classList.toggle('active', on); el.setAttribute('aria-pressed', String(on)); });
    }
    pins.forEach(function (el) { el.addEventListener('click', function () { select(el.dataset.hotspot); }); });
    btns.forEach(function (el) { el.addEventListener('click', function () { select(el.dataset.hotspotBtn); }); });
  }

  /* ---------- Simulator ---------- */
  function initSimulator() {
    $$('[data-hold-simulator]').forEach(function (shell) {
      var state = { speed: 12, dir: 'load', boards: 5, stopped: false };
      var DUR = { 6: '2.4s', 12: '1.35s', 18: '0.8s' };
      var REACH = { 3: '10.5 ft', 4: '14 ft', 5: '17.5 ft' };
      var speedBtns = $$('[data-sim-speed]', shell), dirBtns = $$('[data-sim-dir]', shell), boardBtns = $$('[data-sim-boards]', shell);
      var estop = $('[data-sim-estop]', shell), units = $$('[data-board-index]', shell), lane = $('[data-boards-lane]', shell);
      var status = $('[data-sim-status-text]', shell), dot = $('[data-sim-status-dot]', shell);
      var clear = $('[data-tel-clear]', shell), reach = $('[data-tel-reach]', shell), weight = $('[data-tel-weight]', shell);
      function press(list, test) { list.forEach(function (b) { var on = test(b); b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); }); }
      function render() {
        shell.style.setProperty('--belt-speed', DUR[state.speed]);
        shell.classList.toggle('dir-unload', state.dir === 'unload');
        shell.classList.toggle('is-stopped', state.stopped);
        lane.style.setProperty('--active-reach-pct', Math.round((state.boards / 5) * 100) + '%');
        units.forEach(function (u) { var a = Number(u.dataset.boardIndex) <= state.boards; u.classList.toggle('inactive', !a); u.classList.toggle('estop', a && state.stopped); });
        press(speedBtns, function (b) { return Number(b.dataset.simSpeed) === state.speed; });
        press(dirBtns, function (b) { return b.dataset.simDir === state.dir; });
        press(boardBtns, function (b) { return Number(b.dataset.simBoards) === state.boards; });
        estop.classList.toggle('engaged', state.stopped);
        estop.textContent = state.stopped ? 'Release safety stop' : 'Test safety stop';
        dot.classList.toggle('stop', state.stopped);
        status.textContent = state.stopped ? 'Stopped. All ' + state.boards + ' boards halted together.' : (state.dir === 'load' ? 'Loading' : 'Unloading') + ' at ' + state.speed + ' bags a minute';
        var mins = 120 / state.speed;
        clear.textContent = state.stopped ? 'Paused' : (Number.isInteger(mins) ? mins : mins.toFixed(1)) + ' min';
        reach.textContent = REACH[state.boards];
        weight.textContent = 'Under ' + state.boards * 32 + ' lb';
      }
      speedBtns.forEach(function (b) { b.addEventListener('click', function () { state.speed = Number(b.dataset.simSpeed); state.stopped = false; render(); }); });
      dirBtns.forEach(function (b) { b.addEventListener('click', function () { state.dir = b.dataset.simDir; state.stopped = false; render(); }); });
      boardBtns.forEach(function (b) { b.addEventListener('click', function () { state.boards = Number(b.dataset.simBoards); render(); }); });
      estop.addEventListener('click', function () { state.stopped = !state.stopped; render(); });
      render();
    });
  }

  /* ---------- EASA countdown ---------- */
  function initCountdown() {
    $$('[data-countdown]').forEach(function (el) {
      var target = new Date(el.dataset.countdown + 'T00:00:00');
      el.textContent = Math.max(0, Math.ceil((target - new Date()) / 86400000)).toLocaleString('en-US');
    });
  }

  /* ---------- Bios ---------- */
  function initBios() {
    var modal = $('#bio-modal');
    if (!modal) return;
    $$('[data-bio]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var b = BIOS[btn.dataset.bio]; if (!b) return;
        $('[data-bio-name]', modal).textContent = b.name;
        $('[data-bio-role]', modal).textContent = b.role;
        var img = $('[data-bio-photo]', modal);
        var cardImg = $('img', btn);
        img.src = cardImg ? cardImg.currentSrc || cardImg.src : b.photo;
        img.alt = b.name;
        $('[data-bio-text]', modal).innerHTML = b.text.map(function (t) { return '<p>' + t + '</p>'; }).join('');
        $('[data-bio-link]', modal).href = b.linkedin;
        openModal(modal);
      });
    });
  }

  /* ---------- Contact and trade-show forms ---------- */
  var SHOW_NEXT = {
    'Just looking': 'we would email you the spec sheet and the walkthrough video',
    'Interested': 'Jon Mitchell would follow up by email to answer your questions',
    'Trial': 'Jon Mitchell would reach out to plan a field trial. You can also pick a time now'
  };
  function initForm() {
    var params = new URLSearchParams(window.location.search);
    var select = $('[data-topic-select]');
    var urlTopic = params.get('topic');
    if (select && urlTopic) {
      Array.prototype.forEach.call(select.options, function (o) { if (o.value === urlTopic || o.text === urlTopic) select.value = o.value; });
    }
    $$('[data-topic]').forEach(function (a) {
      a.addEventListener('click', function () { if (select) select.value = a.dataset.topic; });
    });
    var form = $('[data-form]'), done = $('[data-form-done]');
    if (!form || !done) return;
    // Prefill from a link or a badge-scan QR code: ?name=&email=&company=&role=&event=
    ['name', 'email', 'company'].forEach(function (k) {
      var v = params.get(k);
      if (v && form.elements[k]) form.elements[k].value = v;
    });
    var role = params.get('role');
    if (role && form.elements.role) {
      Array.prototype.forEach.call(form.elements.role.options, function (o) { if (o.text.toLowerCase() === role.toLowerCase()) form.elements.role.value = o.value; });
    }
    if (form.elements.event) form.elements.event.value = params.get('event') || '';
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.elements.name.value || 'there').trim().split(' ')[0];
      var text, cta = $('[data-done-cta]', done);
      if (form.hasAttribute('data-show-form')) {
        var picked = form.querySelector('input[name="interest"]:checked');
        var level = picked ? picked.value : 'Interested';
        text = 'Thanks, ' + name + '. This is a prototype, so nothing was sent. On the live site, ' + SHOW_NEXT[level] + '.';
        if (cta) cta.hidden = level !== 'Trial';
      } else {
        text = 'Thanks, ' + name + '. This is a prototype, so nothing was sent. On the live site, your request about ' + form.elements.topic.options[form.elements.topic.selectedIndex].text.toLowerCase() + ' goes straight to the Loadsters team.';
      }
      $('[data-form-done-text]', done).textContent = text;
      form.hidden = true;
      done.classList.add('visible');
      done.focus();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initModals();
    initHeader();
    initVideo();
    initVideoModal();
    initInspector();
    initSimulator();
    initCountdown();
    initBios();
    initForm();
  });
})();
