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
  const chargeStep = 1.45;
  const animations = {
    interchange(svg) {
      const sites = positions(list(svg, 'site'));
      const tokens = list(svg, 'label');
      const line = svg.querySelector('[data-active-edge]');
      // A fixed sequence of legal swaps makes the tagged particle easy to follow.
      const moves = [[0,1],[2,7],[1,6],[6,8],[0,4],[8,3],[3,4],[5,7],[4,9],[9,7],[0,1],[7,5],[5,0]];
      let previous = 0;
      function translate(el, [x,y]) { set(el, 'transform','translate('+x+' '+y+')'); }
      return time => {
        const t = time / 1.95;
        const step = Math.floor(t);
        if (step !== previous) {
          const [i,j] = moves[previous % moves.length];
          [tokens[i],tokens[j]] = [tokens[j],tokens[i]];
          translate(tokens[i],sites[i]);
          translate(tokens[j],sites[j]);
          previous = step;
        }
        const [i,j] = moves[step % moves.length];
        const a = sites[i], b = sites[j];
        const dx = b[0]-a[0], dy = b[1]-a[1];
        const u = ease((t-step-.2)*1.8);
        const lift = 18 * Math.sin(Math.PI*u)/Math.hypot(dx,dy);
        connect(line,a,b);
        set(line,'opacity', 1-u*.85);
        translate(tokens[i],[lerp(a[0],b[0],u)-dy*lift,lerp(a[1],b[1],u)+dx*lift]);
        translate(tokens[j],[lerp(b[0],a[0],u)+dy*lift,lerp(b[1],a[1],u)-dx*lift]);
      };
    },
    partition(svg) {
      const squares = list(svg, 'extra');
      const particles = list(svg, 'particle');
      const from = positions(particles);
      const label = svg.querySelector('[data-partition]');
      const shape = [4,2,1];
      const oneStep = Number(squares[0].getAttribute('width'));
      // Add one box to each of the three rows, then undo the same moves in reverse.
      return time => {
        const t = (time/1.9)%6, k = Math.floor(t);
        const progress = k+ease((t-k-.25)/.52);
        const n = Math.min(progress,6-progress);
        const row = k<3 ? k : 5-k;
        const parts = shape.map((length,i) => {
          const u = Math.max(0,Math.min(n-i,1));
          const colour = i===row ? 'var(--warm)' : 'var(--blue)';
          set(squares[i],'opacity',u);
          set(squares[i],'fill',colour);
          set(squares[i],'stroke',colour);
          set(particles[i],'fill',colour);
          place(particles[i],from[i][0]+oneStep*u,from[i][1]);
          return length + Math.round(u);
        });
        const name = 'λ = ('+parts.join(', ')+')';
        if (label.textContent !== name) label.textContent = name;
      };
    },
    vertex(svg) {
      const columns = list(svg,'charge').map(group=>({
        charge: Number(group.dataset.charge),
        dots: Array.from(group.querySelectorAll('[data-levels] circle')),
        title: group.querySelector('[data-charge-label]'),
        levels: group.querySelector('[data-levels]'),
        base: group.querySelector('[data-ground]')
      }));
      const degrees = list(svg,'degree');
      const trace = svg.querySelector('[data-trace]');
      const pen = svg.querySelector('[data-nib]');
      const ruler = svg.querySelector('[data-projection]');
      const x = m=>172+43*m, y = m=>187-17*m*m;
      const last = columns.length-1;
      const at = i => last - Math.abs(i%(2*last)-last);
      let previous = -1;
      return time => {
        const t = time / chargeStep + 1;
        const step = Math.floor(t), phase = t-step;
        const from = columns[at(step)], to = columns[at(step+1)];
        if (step!==previous) {
          previous = step;
          for (const c of columns) {
            set(c.levels,'opacity',1);
            set(c.base,'fill','var(--teal)');
            set(c.base,'r',4.8);
            set(c.title,'fill','var(--ink)');
            if (c===from || c===to) continue;
            for (const dot of c.dots) {
              set(dot,'r',3.2);
              set(dot,'opacity',.38);
            }
          }
        }
        // The pen follows d = m². The points themselves are discrete:
        // only the columns at integral charges carry states.
        const u = ease(phase/.52);
        const a = from.charge, b = to.charge;
        const m = lerp(a,b,u);
        place(pen,x(m),y(m));
        const tail = lerp(a,b,ease((phase-.36)/.54));
        set(trace,'d','M'+x(tail)+' '+y(tail)+' Q'+x((tail+m)/2)+' '+
          (187-17*tail*m)+' '+x(m)+' '+y(m));
        const selected = u<.5 ? from : to;
        const q = selected.charge;
        set(ruler,'d','M34 '+y(q)+' H'+x(q)+' V193');
        set(ruler,'opacity',.7*(1-Math.sin(Math.PI*u)));
        set(from.title,'fill',selected===from ? 'var(--warm)' : 'var(--ink)');
        set(to.title,'fill',selected===to ? 'var(--warm)' : 'var(--ink)');
        for (const d of degrees) set(d,'fill',Number(d.dataset.degree)===q*q ? 'var(--warm)' : 'var(--ink)');

        // Reveal the successive levels from the bottom of the new column.
        for (const dot of from.dots) {
          set(dot,'r',4.1-.9*u);
          set(dot,'opacity',1-.62*u);
        }
        to.dots.forEach((dot,i)=>{
          const level = ease((phase-.46-.36*i/Math.max(1,to.dots.length-1))/.18);
          set(dot,'r',3.2+.9*level+1.6*Math.sin(Math.PI*level));
          set(dot,'opacity',.38+.62*level);
        });
      };
    },
    icosahedron(svg) {
      const dots = list(svg,'vertex');
      const vertices = dots.map(pt=>pt.dataset.vertex.split(',').map(Number));
      const edges = list(svg,'edge').map(el=>[el,...el.dataset.edge.split(',').map(Number)]);
      const axes = list(svg,'axis');
      const project = ([x,y], r=45) => [172+x*r,116+y*r];
      return time => {
        const angle = .27+time*.21, tilt = .24+.28*Math.sin(time*.32);
        const sa = Math.sin(angle), ca = Math.cos(angle);
        const sb = Math.sin(tilt), cb = Math.cos(tilt);
        const points = vertices.map(([x,y,z])=>{
          const depth = z*ca-x*sa;
          return [x*ca+z*sa,y*cb+depth*sb,depth*cb-y*sb];
        });
        edges.forEach(([edge,i,j])=>{
          connect(edge,project(points[i]),project(points[j]));
          set(edge,'opacity',.58+.1*(points[i][2]+points[j][2]));
        });
        axes.forEach((axis,i)=>connect(axis,project(points[i],58),project(points[i+6],58)));
        dots.forEach((dot,i)=>{
          place(dot,...project(points[i]));
          set(dot,'r',4.6+.82*points[i][2]);
        });
      };
    },
    onsager(svg) {
      const faces = list(svg,'face');
      const symbols = list(svg,'symbol');
      const tilde = svg.querySelector('[data-tilde]');
      const mark = svg.querySelector('[data-place]');
      const signs = list(svg,'sign');
      // Traverse adjacent transpositions around each hexagon, changing
      // the imaginary family only at the common W−, H, W+ ordering.
      const route = faces.flatMap((face,side)=>{
        const vertices = list(face,'order').map(node=>{
          const {e:x,f:y} = node.transform.baseVal.getItem(0).matrix;
          return {x,y,side,order:node.dataset.order};
        });
        return [...vertices, vertices[0]];
      });
      return time => {
        const step = time / 1.4;
        const i = Math.floor(step)%route.length;
        const a = route[i], b = route[(i+1)%route.length];
        const u = ease((step%1-.14)/.64);
        set(mark,'transform','translate('+lerp(a.x,b.x,u)+' '+lerp(a.y,b.y,u)+')');
        const side = lerp(a.side,b.side,u);
        set(tilde,'opacity',side);
        signs.forEach((sign,k)=>{
          const moving = a.order[k] === b.order[k+1];
          set(sign,'opacity',moving ? 1-Math.sin(Math.PI*u) : 1);
        });
        faces.forEach((g,k)=>set(g,'opacity',1-.38*Math.abs(side-k)));
        symbols.forEach((label,k)=>{
          const l = a.order.indexOf(k), r = b.order.indexOf(k);
          const x = 84+88*lerp(l,r,u);
          const y = 210+(l-r)*17*Math.sin(Math.PI*u);
          set(label,'transform','translate('+x+' '+y+')');
        });
      };
    },
    weights(svg) {
      const nodes = list(svg, 'weight');
      const weights = positions(nodes);
      const string = svg.querySelector('[data-string]');
      return time => {
        const t = time / 1.5;
        const i = Math.floor(t) % nodes.length;
        const j = (i + 1) % nodes.length;
        const u = ease((t % 1 - .15) / .7);
        const a = weights[i], b = weights[j];
        connect(string, a, [lerp(a[0],b[0],u), lerp(a[1],b[1],u)]);
        nodes.forEach((node,k) => {
          const value = k === i ? 1-u : k === j ? u : 0;
          set(node, 'fill', value > .5 ? 'var(--warm)' : 'var(--blue)');
          set(node, 'r', 6.6 + 2.2 * value);
        });
      };
    },
    shells(svg) {
      const layers = list(svg,'level').map(group=>({
        circles: group.querySelectorAll('circle'), count: group.querySelector('text')
      }));
      const edges = list(svg,'step').map(group=>{
        // Trace each of the original edges as a path from layer d to d+1.
        const pen = group.cloneNode(true);
        pen.removeAttribute('data-step');
        group.after(pen);
        pen.querySelectorAll('line').forEach(line=>{
          set(line,'stroke','var(--teal)');
          set(line,'stroke-width',1.9);
          set(line,'stroke-dasharray','1 1');
        });
        return pen;
      });
      let previous = -1;
      return time => {
        const t = (time/1.55)%6;
        const current = Math.min(4,Math.floor(t));
        if (previous !== current) {
          previous = current;
          layers.forEach(({circles,count},i)=>{
            const c = i===0 ? 'var(--warm)' : i===current ? 'var(--teal)' : 'var(--blue)';
            set(count,'fill',i===current ? c : 'var(--ink)');
            set(count,'font-weight',i===current ? 'bold' : 'normal');
            circles.forEach(dot=>{
              set(dot,'fill',i<=current ? c : 'var(--base)');
              set(dot,'stroke',c);
              set(dot,'r',i===current ? 9.2 : 7);
            });
          });
        }
        edges.forEach((pen,i)=>{
          const u = ease((t-i-.3)/.7);
          set(pen,'stroke-dashoffset',1-u);
          set(pen,'opacity',u===0 ? 0 : i<current ? .35 : 1);
        });
      };
    },
    product(svg) {
      const vectors = list(svg,'complex').map(group => ({
        foot: group.querySelector('path'), ray: group.querySelector('line'),
        tip: group.querySelector('circle'), name: group.querySelector('text')
      }));
      const origin = [172,116], unit = 62;
      function drawVector({foot,ray,tip,name},r,theta) {
        const u = Math.cos(theta), v = -Math.sin(theta);
        const x = origin[0]+unit*r*u, y = origin[1]+unit*r*v;
        set(foot,'d','M172 116 H'+x+' V'+y);
        connect(ray,origin,[x,y]);
        place(tip,x,y);
        set(name,'x',x+17*u);
        set(name,'y',y+17*v+6);
      }
      return time => {
        const t = time*Math.PI/7;
        const r = 1.42+.10*Math.sin(2*t), s = .77+.12*Math.cos(t);
        const a = .7+.23*Math.cos(t), b = 2.53+.76*Math.sin(t);
        drawVector(vectors[0],r,a);
        drawVector(vectors[1],s,b);
        drawVector(vectors[2],r*s,a+b);
      };
    },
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
    if (!animations[name]) return;
    const scene = {name, time: 0, draw: animations[name](svg), ratio: 0};
    scenes.set(svg, scene);
    const tile = svg.closest('.programme-preview');
    if (!tile) return;
    const select = () => { preferred = scene; elapsed = 0; playback(); };
    const release = () => { if (preferred === scene) preferred = null; };
    tile.addEventListener('pointerenter', select);
    tile.addEventListener('pointerleave', release);
    tile.addEventListener('focusin', select);
    tile.addEventListener('focusout', release);
  });
  if (!scenes.size) return;
  let active, preferred, elapsed = 0;
  const steps = {weights: 1.5, shells: 1.55, kummer: 1.55, interchange: 1.95, onsager: 1.4, partition: 1.9, vertex: chargeStep};
  const duration = {
    weights: 9, shells: 9.3, jackson: 10, kummer: document.querySelector('.plate-jackson') ? 24.8 : 8,
    interchange: 7.8, onsager: 19.6, partition: steps.partition * 6, vertex: chargeStep * 6
  };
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
      if (!preferred && scenes.size>1 && elapsed >= (duration[active.name] || 8)) {
        elapsed = 0;
        playback(true);
        return;
      }
    }
    frame = requestAnimationFrame(draw);
  }
  function playback(advance=false) {
    const visible = [...scenes.values()].filter(s=>s.ratio>0);

    if (preferred && preferred.ratio === 0) preferred = null;
    const full = visible.filter(s=>s.ratio>=.7);
    const candidates = full.length ? full : visible.sort((a,b)=>b.ratio-a.ratio);
    const i = candidates.indexOf(active);
    const choice = preferred || (i < 0 ? candidates[0] : candidates[(i + Number(advance === true)) % candidates.length]);
    if (choice!==active) elapsed = 0;
    if (active && choice!==active && !paused) {
      const step = steps[active.name];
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
