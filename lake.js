(() => {
  'use strict';
  const root = document.documentElement;
  const theme = document.querySelector('.theme');
  const motion = document.querySelector('.motion');
  const landscape = document.querySelector('.landscape');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const W = 270, H = 78;
  const night = {
    paper: '#101823', sky: ['#101823', '#14243c', '#214065', '#41669a', '#779db3', '#f8bb95'],
    mountain: ['#3e6284', '#60849c', '#243f60', '#365477'],
    forest: ['#172e46', '#0d1e2a', '#0a1924'],
    water: ['#538399', '#406b84', '#2f526e', '#223e58', '#182e45', '#142337'],
    glint: '#ffdeb6', ripple: ['#112736', '#84c7c9']
  };
  const day = {
    paper: '#faf8ef', sky: ['#80c5ec', '#7dc9f1', '#9ddaf5', '#c6ecf5', '#fff3cf', '#ffdb9d'],
    mountain: ['#759ab1', '#cce1e2', '#477f8f', '#78abac'],
    forest: ['#397378', '#285854', '#163f43'],
    water: ['#80c9cf', '#65b5c5', '#529eb5', '#398daa', '#287995', '#226580'],
    glint: '#fffbd7', ripple: ['#175177', '#caffec']
  };

  // Stable terrain and pixel positions, independent of the animation clock.
  function generator(seed) {
    return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
  }
  function layer(draw) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    draw(c.getContext('2d'));
    return c;
  }
  function dot(ctx, x, y, color, w = 1, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }

  function background(p) {
    return layer(ctx => {
      const grad = ctx.createLinearGradient(0, 2, 0, 56);
      p.sky.forEach((color, i) => grad.addColorStop(i / 5, color));
      dot(ctx, 0, 0, grad, W, H);
      const rand = generator(2250392496);
      if (p === night) {
        for (let i = 0; i < 96; i++) dot(ctx, rand()*W, rand()*37, rand() > .7 ? '#f6e8b9' : '#698ba2');
      }
      for (let y = -10; y <= 10; y++) {
        for (let x = -10; x <= 10; x++) {
          const r = x*x + y*y;
          if (p === night && r <= 61 && (x-4)**2 + (y+3)**2 > 52) dot(ctx, 183+x, 15+y, '#ffedbe');
          if (p === day && r <= 92) dot(ctx, 183+x, 17+y, r < 72 ? '#fff4ad' : '#ffd66d');
        }
      }
      for (let i = 0; i < 45; i++) dot(ctx, rand()*W, 31+rand()*14, p === day ? '#ffffff80' : '#a1b7cc60', rand()*18+1);
      for (let y = 55; y < H; y++) dot(ctx, 0, y, p.water[Math.floor((y-55)/4)], W);
    });
  }

  function backdrop(p) {
    return layer(ctx => {
      const rand = generator(5246);
      const px = (...args) => dot(ctx, ...args);
      function ridge(points, shadow, light, snowy) {
        let noise = 0;
        for (let i = 1; i < points.length; i++) {
          const [left, a] = points[i-1], [right, b] = points[i];
          for (let x = left; x < right; x++) {
            noise = noise*.76 + rand()*2 - 1;
            const y = Math.floor(a + (b-a)*(x-left)/(right-left) + noise);
            px(x, y, shadow, 1, 55-y);
            const depth = rand()*4 + 1;
            if (b > a) px(x, y, light, 1, depth);
            if (snowy && y < 29) px(x, y, b > a ? '#fffcee' : '#d0e9ee', 1, (29-y)*.6 + depth*.36);
          }
        }
      }
      ridge([[0,33],[35,39],[65,23],[84,37],[101,30],[123,44],[151,34],[176,46],[201,35],[235,26],[270,34]],
        p.mountain[0], p.mountain[1], p === day);
      ridge([[0,27],[48,45],[70,39],[118,51],[155,43],[180,49],[216,37],[230,41],[270,20]],
        p.mountain[2], p.mountain[3], false);

      function pine(x, y, h, color) {
        px(x, y-h, color, 1, h);
        for (let j = 2; j < h*.89; j++) {
          const r = Math.floor((j%5*.33 + j*.15)*(.58 + rand()*.49));
          px(x-r, y-h+j, color, 2*r+1);
        }
      }
      const [far, near, front] = p.forest;
      for (let x = 0; x < W; x++) {
        const y = Math.floor(55 - 13*Math.pow(Math.abs(x-137)/137, 1.6) + 2*Math.sin(x*.08));
        px(x, y, far, 1, 55-y);
        pine(x, y, 3+rand()*4, far);
      }
      for (let x = 0; x < W; x++) {
        const k = Math.min(x, W-1-x);
        if (k < (x < W/2 ? 87 : 70)) {
          const edge = Math.floor(66 - k*.05 - Math.max(0, k-70)*.16 + .6*Math.sin(x*.52));
          const top = Math.floor(50 + k*.075 + Math.max(0, k-71)*.21);
          px(x, top, near, 1, edge-top);
          if (p === day) {
            px(x, top, '#62945c', 1, Math.min(3, edge-top));
            px(x, edge-1, '#46716a');
          }
        }
        if (k < 60 && rand() < .62) pine(x, 55, Math.floor((61-k)*.52*rand()+7), near);
      }

      // Cedar cabin
      const sunny = p === day;
      px(48, 48, sunny ? '#de8a44' : '#5d3731', 25, 10);
      px(48, 49, sunny ? '#88472c' : '#291f29', 14, 10);
      for (let j = 0; j < 9; j++) {
        px(40+j, 49-j, sunny ? '#923e2c' : '#0a1722', 21);
        px(58+j, 49-j, sunny ? '#f1aa58' : '#713b2a', 17-j*2);
        px(58+j, 49-j, sunny ? '#793826' : '#ffbd82', 2);
        px(74-j, 49-j, sunny ? '#a4472b' : '#f5a463', 2);
      }
      px(51, 38, sunny ? '#704232' : '#0c1b2c', 3, 6);
      for (const x of [50,55,63,68]) {
        px(x, 51, sunny ? '#fff2c2' : '#fa8954', 3, 4);
        px(x, 51, sunny ? '#23434e' : '#ffedbe', 2, 3);
      }
      px(66, 46, sunny ? '#35444c' : '#ffedbe', 2, 2);
      for (const x of [7,18,25,39,82,225,237,248,260,268]) pine(x, 60, Math.floor(12+rand()*32), front);
      for (let x = 0; x < W; x++) {
        const y = Math.min(H, Math.floor(58+Math.min(x,W-1-x)*.28+Math.sin(x*.1)*2));
        const color = sunny ? front : p.paper;
        px(x, y, color, 1, H-y);
        if (y < 75 && rand() < .27) pine(x, y+2, Math.floor(5+rand()*14), color);
      }
      // Scatter pixels along the vignette to soften the edge without blurring it.
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const edge = Math.min(x, W-1-x, y*3, (H-1-y)*3);
          const scatter = rand();
          if (edge < scatter*17) px(x, y, p.paper);
          else if (sunny && edge < 21) {
            ctx.globalAlpha = (1-edge/21)*.65;
            px(x, y, p.paper);
            ctx.globalAlpha = 1;
          }
        }
      }
    });
  }

  const stars = [[45,16],[82,25],[124,10],[218,22],[166,30]];
  function nightSky(ctx, t) {
    stars.forEach(([x, y], i) => {
      ctx.globalAlpha = .57 + .39*Math.cos(t*(1.1+i*.15) + i*2);
      dot(ctx, x, y-1, '#b4dff4', 1, 3);
      dot(ctx, x-1, y, '#b4dff4', 3);
      ctx.globalAlpha = 1;
      dot(ctx, x, y, '#fff8d9');
    });
  }
  function daySky(ctx, t) {
    for (const [start, y, speed] of [[22,16,.8],[97,22,1.1],[134,11,.65],[211,25,1.25],[260,9,.75]]) {
      const x = (start + t*speed + 40) % 320 - 40;
      ctx.globalAlpha = .9;
      dot(ctx, x, y, '#fffcea', 32, 2);
      dot(ctx, x+4, y-2, '#fffcea', 21, 3);
      dot(ctx, x+9, y-4, '#fffcea', 9, 2);
      dot(ctx, x+11, y-5, '#fffcea', 5);
      dot(ctx, x-5, y+2, '#effbff', 27);
      dot(ctx, x+35, y+1, '#effbff', 5);
    }
    ctx.globalAlpha = 1;
  }

  const random = generator(213);
  const ripples = [];
  for (let y = 55; y < H; y++) {
    for (let i = 0; i < 19; i++) {
      ripples.push({x: random()*W, y, length: 2+random()*9, phase: random()*6.28,
        speed: .6+random()*.6, light: random()>.5});
    }
  }
  function lake(ctx, p, t) {
    for (const r of ripples) {
      const phase = t*r.speed + r.phase;
      const x = r.x + Math.sin(phase)*1.6;
      ctx.globalAlpha = .21 + .12*Math.sin(phase*1.24);
      dot(ctx, x, r.y, p.ripple[Number(r.light)], r.length + Math.cos(phase)*1.8);
    }
    for (let y = 55; y < H; y++) {
      const d = y-55, wave = Math.sin(d*1.35-t*1.6);
      const center = 183 + wave*1.5;
      for (let i = -1; i <= 1; i++) {
        const pulse = Math.cos(t*1.8 + d*3.4 + i*8);
        ctx.globalAlpha = (.55 + pulse*.3)*(1-d/30);
        dot(ctx, center + i*(4+d*.28) + pulse*2, y, p.glint, 4+pulse*2);
      }
      if (p === night && d > 6 && d < 17) {
        ctx.globalAlpha = (.54 + wave*.2)*(17-d)/10;
        dot(ctx, 63+wave*2, y, '#ff9959', 5+2*Math.sin(d*3+t));
      }
    }
    ctx.globalAlpha = 1;
  }
  function smoke(ctx, t) {
    for (let j = 0; j < 6; j++) {
      const age = (t*.17 + j/6) % 1;
      const x = 52 + age*(5+2*Math.sin(age*8-t));
      ctx.globalAlpha = .32*(1-age);
      dot(ctx, x, 37-12*age, '#dce5dc', 2+age*3, 2);
    }
    ctx.globalAlpha = 1;
  }

  // Cache the still layers. Only draw the visible canvas between theme changes.
  const scenes = [...landscape.querySelectorAll('canvas')].map((canvas, i) => {
    const p = i ? day : night;
    const ctx = canvas.getContext('2d');
    const sky = background(p), hills = backdrop(p);
    return t => {
      ctx.drawImage(sky, 0, 0);
      if (p === night) nightSky(ctx, t);
      else daySky(ctx, t);
      lake(ctx, p, t);
      ctx.drawImage(hills, 0, 0);
      if (p === night) smoke(ctx, t);
    };
  });

  let isDay = root.dataset.theme === 'day';
  let seconds = 0, last = 0, timer;
  function showTheme() {
    root.dataset.theme = isDay ? 'day' : 'night';
    document.querySelector('meta[name="theme-color"]').content = (isDay ? day : night).paper;
    theme.title = 'Switch to ' + (isDay ? 'night' : 'day') + ' mode';
    theme.setAttribute('aria-label', theme.title);
    landscape.setAttribute('aria-label', isDay
      ? 'A cabin on a sunny mountain lake with clouds over the peaks'
      : 'A lakeside cabin in the mountains under a crescent moon');
    scenes.forEach(draw => draw(seconds));
  }
  systemDark.addEventListener('change', () => {
    if (themePreference) return;
    isDay = !systemDark.matches;
    showTheme();
  });
  theme.addEventListener('click', () => {
    isDay = !isDay;
    showTheme();
    // Switching back to the system palette restores automatic changes.
    themePreference = root.dataset.theme === systemTheme() ? null : root.dataset.theme;
    try {
      if (themePreference) localStorage.setItem('xp-theme', themePreference);
      else localStorage.removeItem('xp-theme');
    } catch {}
  });

  let paused = reduced.matches;
  function tick() {
    const now = performance.now();
    seconds += Math.min(now-last, 250)/1000;
    last = now;
    scenes[Number(isDay)](seconds);
  }
  function updateMotion() {
    clearInterval(timer);
    motion.classList.toggle('paused', paused);
    motion.title = (paused ? 'Play' : 'Pause') + ' landscape animation';
    motion.setAttribute('aria-label', motion.title);
    if (!paused && !document.hidden) {
      last = performance.now();
      timer = setInterval(tick, 1000/12);
    }
  }
  motion.addEventListener('click', () => { paused = !paused; updateMotion(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; updateMotion(); });
  document.addEventListener('visibilitychange', updateMotion);
  showTheme();
  updateMotion();
})();
