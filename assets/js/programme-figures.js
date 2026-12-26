(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const list = (svg, name) => Array.from(svg.querySelectorAll('[data-' + name + ']'));
  const set = (node, key, value) => node.setAttribute(key, value);
  const place = (node, x, y) => {
    set(node, 'cx', x);
    set(node, 'cy', y);
  };
  const connect = (line, a, b) => {
    set(line, 'x1', a[0]); set(line, 'y1', a[1]);
    set(line, 'x2', b[0]); set(line, 'y2', b[1]);
  };
  const positions = nodes => nodes.map(el => ['cx','cy'].map(k => Number(el.getAttribute(k))));
  const lerp = (a,b,u) => a+(b-a)*u;
  const ease = t => (1-Math.cos(Math.PI*Math.max(0,Math.min(1,t)))) / 2;
  const animations = {
    jackson(svg) {
      const line = svg.querySelector('[data-secant]');
      const dot = svg.querySelector('[data-moving]');
      const projection = svg.querySelector('[data-projection]');
      const label = svg.querySelector('[data-abscissa]');
      // The secant y = 1 + (1+q)(t−1) extends continuously to q = 1.
      const point = (t, y) => [29+130*t, 196-40*y];
      return time => {
        const phase = time % 10;
        const q = 2 - ease((phase-.8)/4.8) + ease((phase-7)/3);
        const [x,y] = point(q,q*q);
        connect(line,point(q/(1+q),0),point(2.15,1+1.15*(1+q)));
        place(dot,x,y);
        set(dot,'opacity',ease((q-1)/.1));
        set(projection,'d','M'+x+' '+y+' V196');
        set(projection,'opacity',ease((q-1)/.12));
        set(label,'x',x);
        set(label,'opacity',ease((q-1.1)/.13));
      };
    },
    kummer(svg) {
      const roots = positions(list(svg,'root'));
      const chord = svg.querySelector('[data-chord]');
      const point = svg.querySelector('[data-orbit]');
      const compare = svg.closest('.programme-body');
      return time => {
        // In the article, contrast a half-turn with a full orbit of step five.
        const t = time/1.55;
        const step = Math.floor(t) % (compare ? 16 : 12);
        const stride = step < 12 ? 5 : 6;
        const i = (step*stride)%12;
        const a = roots[i], b = roots[(i+stride)%12];
        const u = ease((t%1-.24)*1.75);
        connect(chord,a,b);
        place(point, lerp(a[0],b[0],u), lerp(a[1],b[1],u));
      };
    },
  };
  const scenes = new Map();
  document.querySelectorAll('svg[data-plate]').forEach(svg => {
    const name = svg.dataset.plate;
    if (animations[name]) scenes.set(svg, {name, time: 0, draw: animations[name](svg), ratio: 0});
  });
  if (!scenes.size) return;
  let active, elapsed = 0;
  const duration = {jackson: 10, kummer: 24.8};
  let paused = reduced.matches;
  let frame = null, previous = null;
  function draw(now) {
    frame = null;
    const dt = previous === null ? 0 : Math.min(.075,(now-previous)/1000);
    if (previous === null || dt >= 1/40) {
      previous = now;
      active.time += dt;
      active.draw(active.time);
      elapsed += dt;
      if (scenes.size>1 && elapsed >= (duration[active.name] || 8)) {
        elapsed = 0;
        playback(true);
        return;
      }
    }
    frame = requestAnimationFrame(draw);
  }
  function playback(advance=false) {
    const visible = [...scenes.values()].filter(s=>s.ratio>0);

    const full = visible.filter(s=>s.ratio>=.7);
    const candidates = full.length ? full : visible.sort((a,b)=>b.ratio-a.ratio);
    const i = candidates.indexOf(active);
    const choice = i < 0 ? candidates[0] : candidates[(i + Number(advance === true)) % candidates.length];
    if (choice!==active) elapsed = 0;
    if (active && choice!==active && !paused) {
      const step = active.name === 'kummer' ? 1.55 : 0;
      if (step) {
        active.time = Math.round(active.time/step)*step;
        active.draw(active.time);
      }
    }
    active = choice;
    const play = !paused && !document.hidden && active;
    if (play && frame === null) frame = requestAnimationFrame(draw);
    if (!play) {
      cancelAnimationFrame(frame);
      previous = frame = null;
    }
  }
  reduced.addEventListener('change', () => {
    paused = reduced.matches;
    playback();
  });
  document.addEventListener('visibilitychange',()=>playback());
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) scenes.get(entry.target).ratio=entry.intersectionRatio;
    playback();
  }, {threshold:[0,.01,.25,.5,.75,1]});
  scenes.forEach((_,svg)=>observer.observe(svg));
  playback();
})();
