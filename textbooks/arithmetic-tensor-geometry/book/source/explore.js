/* The paper experiments. Purely local, with no tracking or requests. */
(() => {
  'use strict';
  const get = (node, sel) => node.querySelector(sel);
  const each = (node, sel, fn) => node.querySelectorAll(sel).forEach(fn);
  const ink = '#122f3d',
    teal = '#006863',
    muted = '#445f68',
    grey = '#97acad';
  const blue = '#105b91',
    rust = '#9c3c0d',
    paper = '#fff',
    mint = '#e4f3ec';
  const pale = '#d4eaf9',
    peach = '#ffe1bf',
    neutral = '#eef2eb',
    butter = '#fff0c6';
  const n = (x) => String(Number(x.toFixed(5))).replace('-', '−');
  const xy = (x, y) => `${n(x)}, ${n(y)}`;
  const mat = (x, h) => [
    [x * (3 - h), (10 - x) * (3 - h)],
    [x * h, (10 - x) * h],
  ];
  const line = (x, y, u, v, c = grey, w = 0.85, dash = '') =>
    `<path d="M${x},${y} L${u},${v}" fill="none" stroke="${c}" stroke-width="${w}" ${dash ? 'stroke-dasharray="' + dash + '"' : ''}/>`;
  const rect = (x, y, w, h, f = paper, c = 'none', sw = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="${c}" stroke-width="${sw}"/>`;
  const poly = (pts, fill, c = 'none', sw = 1) =>
    `<polygon points="${pts.map((pair) => pair.join(',')).join(' ')}" fill="${fill}" stroke="${c}" stroke-width="${sw}"/>`;
  function arrow(x, y, u, v, col = teal, both = false) {
    const angle = Math.atan2(v - y, u - x);
    const head = (a, b, r) =>
      [r - 0.62, r + 0.62]
        .map((s) => line(a, b, a - 6 * Math.cos(s), b - 6 * Math.sin(s), col, 1.8))
        .join('');
    return (
      line(x, y, u, v, col, 1.8) + head(u, v, angle) + (both ? head(x, y, Math.PI + angle) : '')
    );
  }
  const dot = (x, y, r = 4, c = blue, outline = paper, sw = 1.4) =>
    `<circle cx="${x}" cy="${y}" r="${r}" stroke="${outline}" stroke-width="${sw}" fill="${c}"/>`;
  const diamond = (x, y, r = 5.9, c = rust, outline = paper, sw = 1.35) =>
    poly(
      [
        [x - r, y],
        [x, y - r],
        [x + r, y],
        [x, y + r],
      ],
      c,
      outline,
      sw,
    );
  const label = (x, y, t, c = ink, size = 14, bold = 600, anchor = 'middle', ital = false) =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${c}" font-size="${size}" font-weight="${bold}" font-family="${ital ? 'Georgia,serif' : 'Arial,sans-serif'}" font-style="${ital ? 'italic' : 'normal'}">${t}</text>`;
  function star(x, y, reverse = false) {
    const points = [];
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 ? 3.9 : 8.7) * (reverse ? -1 : 1);
      points.push([x + r * Math.sin((i * Math.PI) / 5), y - r * Math.cos((i * Math.PI) / 5)]);
    }
    return poly(points, rust);
  }
  const svg = (h, caption, content) =>
    `<svg viewBox="0 0 330 ${h}" role="img" aria-label="${caption}" stroke-linecap="round" stroke-linejoin="round"><title>${caption}</title>${content}</svg>`;
  function frame(x, y, kind, l, a, b, amount = 2) {
    // A short roof only covers the letter. With a line arrow it carries a point.
    let s = line(x - 15, y - 21, x + 15, y - 21, ink, 1.7);
    if (kind !== 'open') {
      s +=
        line(x - 15, y + 21, x + 15, y + 21, ink, 1.7) +
        line(x - 15, y - 21, x - 15, y + 21, ink, 1.7);
    }
    if (kind === 'shut' || kind === 'open') s += label(x, y - 27, '24', teal, 13.5);
    s += label(x, y + 9, l, ink, 27, 400, 'middle', true);
    for (const [v, loc, fixed] of [
      [a, y - 12, 'vertical'],
      [b, y + 12, 'horizontal'],
    ]) {
      s += label(x + 32, loc + 4.6, n(v), ink, 14.3, 500);
      if (kind === fixed) {
        s += `<ellipse cx="${x + 32}" cy="${loc}" rx="13.3" ry="10.1" stroke="${teal}" fill="none" stroke-width="1.6"/>`;
      }
    }
    if (kind === 'up' || kind === 'down') {
      const c = kind === 'up' ? blue : rust,
        sign = kind === 'up' ? 1 : -1;
      s +=
        arrow(x - 44, y + 11 * sign, x - 44, y - 11 * sign, c) +
        label(x - 30, y + 5, amount, c, 15);
    }
    if (kind === 'horizontal') s += arrow(x - 51, y, x - 25, y, teal, true);
    if (kind === 'vertical') s += arrow(x - 37, y - 13, x - 37, y + 13, teal, true);
    return s;
  }
  function sheet(x0, y0, d, x, h, sel = null) {
    const xx = x0 + d * x,
      yy = y0 + (3 - h) * d,
      right = x0 + d * 10,
      bottom = y0 + 3 * d;
    const X = [x0, xx, right],
      Y = [y0, yy, bottom];
    let s = '';
    for (let i = 0; i < 2; i++)
      for (let j = 0; j < 2; j++) {
        let fill = i === 0 ? neutral : j === 0 ? pale : peach;
        if (sel) fill = sel[0] === i && sel[1] === j ? butter : paper;
        s += rect(X[j], Y[i], X[j + 1] - X[j], Y[i + 1] - Y[i], fill);
      }
    for (let i = 1; i < 10; i++) s += line(x0 + i * d, y0, x0 + i * d, bottom);
    for (let i = 1; i < 3; i++) s += line(x0, y0 + i * d, right, y0 + i * d);
    s += rect(x0, y0, 10 * d, 3 * d, 'none', ink, 1.2);
    s += line(x0, yy, right, yy, ink, 1.65) + line(xx, y0, xx, bottom, teal, 2.05, '4 3');
    if (sel && sel[0] >= 0) {
      const [r, c] = sel;
      s += rect(X[c], Y[r], X[c + 1] - X[c], Y[r + 1] - Y[r], 'none', rust, 2);
    }
    return s;
  }
  function table(x, y, w, h, data, sel = null) {
    let s = '';
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 2; c++) {
        const active = sel && sel[0] === r && sel[1] === c;
        s += rect(
          x + c * w + 1,
          y + r * h + 1,
          w - 2,
          h - 2,
          active ? butter : neutral,
          active ? rust : 'none',
          1.7,
        );
        s += label(
          x + w * (c + 0.5),
          y + h * (r + 0.5) + 5,
          n(data[r][c]),
          active ? rust : ink,
          15.5,
          active ? 700 : 600,
        );
      }
    return s;
  }
  // Controls are created once. Updating the drawing never steals keyboard focus.
  const btn = (key, title) => `<button type="button" data-action="${key}">${title}</button>`;
  const box = (id, t, checked = false) =>
    `<label class="checkbox"><input type="checkbox" name="${id}" ${checked ? 'checked' : ''} />${t}</label>`;
  const slide = (id, t, lo, hi, val, step = 1) =>
    `<label class="slider"><span>${t}<b aria-hidden="true">${val}</b></span><input type="range" name="${id}" min="${lo}" max="${hi}" value="${val}" step="${step}"/></label>`;
  const picture = '<div class="diagram"></div>';
  const panel = (root, html) => {
    root.innerHTML =
      html + '<div class="result" role="status" aria-live="polite" aria-atomic="true"></div>';
    const act = (k) => get(root, `[data-action="${k}"]`);
    const input = (k) => get(root, `[name="${k}"]`);
    const on = (k, fn) => act(k).addEventListener('click', fn);
    const val = (k) => input(k).valueAsNumber;
    const check = (k) => input(k).checked;
    const reveal = (k, yes) => {
      input(k).parentElement.hidden = !yes;
    };
    const mark = (k, yes) => act(k).setAttribute('aria-pressed', String(yes));
    const show = (art, head, text) => {
      each(root, 'input[type=range]', (el) => {
        get(el.parentElement, 'b').textContent = el.value;
      });
      get(root, '.diagram').innerHTML = art;
      get(root, '.result').innerHTML = `<strong>${head}</strong><span>${text}</span>`;
    };
    const start = (draw) => {
      root.addEventListener('input', draw);
      draw();
    };
    return { act, input, on, val, check, reveal, mark, show, start };
  };
  const labs = {};
  labs.strips = (root) => {
    const ui = panel(
      root,
      `<div class="rail mode" role="group" aria-label="Folding procedure">
      ${btn('together', 'Together')}${btn('turn', 'Turn lower')}${btn('separate', 'Separate')}</div>` +
        picture +
        slide('x', 'Upper crease, x', 1, 9, 5) +
        slide('u', 'Lower crease, u', 1, 9, 5),
    );
    let mode = 'turn';
    const modes = ['together', 'turn', 'separate'];
    function draw() {
      const x = ui.val('x'),
        u = ui.val('u'),
        free = mode === 'separate',
        turn = mode === 'turn';
      const y = free ? u : turn ? 10 - x : x;
      ui.reveal('u', free);
      modes.forEach((m) => ui.mark(m, m === mode));
      let s = '';
      for (const [j, k] of [x, y].entries()) {
        const b = 13 + j * 42,
          flip = turn && j;
        s += label(13, b + 18, j ? 'B' : 'A', muted, 13);
        s += rect(28, b, 266, 26, neutral, ink, 1.2);
        for (let v = 1; v < 10; v++) s += line(28 + 26.6 * v, b, 28 + 26.6 * v, b + 26);
        s += star(28 + 26.6 * (flip ? 9.5 : 0.5), b + 13, flip);
        s +=
          line(28 + 26.6 * k, b, 28 + 26.6 * k, b + 26, teal, 2.7, '4 3') +
          label(312, b + 18, k, teal, 16);
      }
      for (let i = 0; i <= 10; i++) s += label(28 + 26.6 * i, 99, i, muted, 12.4);
      const formula = free ? '(x, u)' : turn ? '(x, 10 − x)' : '(x, x)';
      let explain = free
        ? 'Move either crease on its own. Giving both the same value is still allowed.'
        : turn
          ? 'The lower star is on the right. From the left you see what remains of ten.'
          : 'One choice appears twice. Moving the upper crease also moves the lower one.';
      if (!free && x === 5)
        explain =
          'At the middle, both readings are 5. Move the crease to 6 to tell the procedures apart.';
      ui.show(
        svg(
          109,
          `From the left, the two creases read ${x} and ${y}. Lower star at the ${turn ? 'right' : 'left'}.`,
          s,
        ),
        `${formula} = (${xy(x, y)})`,
        explain,
      );
    }
    modes.forEach((k) =>
      ui.on(k, () => {
        mode = k;
        draw();
      }),
    );
    ui.start(draw);
  };
  labs.train = (root) => {
    let f = 12,
      r = 8,
      open = false;
    const ui = panel(
      root,
      picture +
        '<div class="rail duo">' +
        btn('door', 'Open doors') +
        btn('restore', 'Start at 12, 8') +
        '</div>' +
        '<div class="rail duo">' +
        btn('front', '1 to front') +
        btn('back', '1 to rear') +
        '</div>' +
        '<div class="rail duo boarding">' +
        btn('board', 'Board in front') +
        btn('leave', 'Exit from front') +
        '</div>' +
        box('paired', 'Move between cars in pairs'),
    );
    function step() {
      return !open && ui.check('paired') ? 2 : 1;
    }
    function draw() {
      const k = step(),
        total = f + r;
      ui.act('door').textContent = open ? 'Close doors' : 'Open doors';
      ui.act('front').textContent = `${k} to front`;
      ui.act('back').textContent = `${k} to rear`;
      ui.act('front').disabled = r < k;
      ui.act('back').disabled = f < k;
      ui.act('board').disabled = !open || total >= 24;
      ui.act('leave').disabled = !open || f <= 0;
      get(root, '.boarding').hidden = !open;
      ui.reveal('paired', !open);
      const X = (x) => 34 + 6.1 * x,
        Y = (y) => 176 - 6.1 * y;
      let s =
        label(34, 17, 'Rear', muted, 13, 600, 'start') +
        label(180, 213, 'Front', muted, 13, 600, 'end');
      for (const i of [0, 12, 24]) {
        s += line(X(i), Y(0), X(i), Y(24)) + line(X(0), Y(i), X(24), Y(i));
        s += label(X(i), 194, i, muted, 12.5) + label(22, Y(i) + 4, i, muted, 12.5, 500, 'end');
      }
      let count = 0;
      for (let i = 0; i <= 24; i++)
        for (let j = 0; j <= 24 - i; j++) {
          if (open || (i + j === total && (i - f) % k === 0)) {
            s += dot(X(i), Y(j), open ? 1.6 : 2.4, teal, 'none', 0);
            count++;
          }
        }
      s += diamond(X(f), Y(r), 5.2);
      s += label(259, 41, open ? 'Open' : 'Closed', teal, 16, 700);
      s += frame(246, 100, open ? 'open' : 'shut', 'T', f, r);
      s += label(259, 148, `${total} aboard`, ink, 14, 600);
      s += label(259, 170, `${24 - total} spaces`, muted, 13, 500);
      const msg = open
        ? 'The total can change. People may enter or leave via the front and walk between cars.'
        : k === 2
          ? 'A transfer changes each count by two. The dots skip every other split of this load.'
          : 'A walk between cars keeps the total fixed. Opening the doors leaves the diamond in place.';
      ui.show(
        svg(
          221,
          `Front ${f}, rear ${r}. Doors ${open ? 'open' : 'closed'}. ${count} reachable pairs.`,
          s,
        ),
        `(${xy(f, r)}) · ${total} aboard · ${count} possible ${count === 1 ? 'pair' : 'pairs'}`,
        msg,
      );
    }
    ui.on('door', () => {
      open = !open;
      draw();
    });
    ui.on('front', () => {
      const k = step();
      f += k;
      r -= k;
      draw();
    });
    ui.on('back', () => {
      const k = step();
      f -= k;
      r += k;
      draw();
    });
    ui.on('board', () => {
      f++;
      draw();
    });
    ui.on('leave', () => {
      f--;
      draw();
    });
    ui.on('restore', () => {
      f = 12;
      r = 8;
      open = false;
      ui.input('paired').checked = false;
      draw();
    });
    ui.start(draw);
  };
  labs.paper = (root) => {
    const ui = panel(
      root,
      picture +
        slide('x', 'From the left, x', 0, 10, 5, 0.5) +
        slide('height', 'From the bottom, h', 0, 3, 2, 0.5) +
        box('shade', 'Shade the two graph triangles', true),
    );
    function draw() {
      const x = ui.val('x'),
        h = ui.val('height'),
        [l, r] = mat(x, h)[1],
        shade = ui.check('shade');
      const X = (i) => 39 + 26.4 * i,
        Y = (i) => 288 - i * 5.15;
      let s = sheet(39, 21, 26.4, x, h);
      s += label(X(x), 14, n(x), teal, 13.4);
      s += label(30, 21 + (3 - h) * 26.4 + 4, n(h), teal, 13, 600, 'end');
      s += dot(62, 118, 4.5) + label(75, 123, `Left ${n(l)}`, blue, 14, 600, 'start');
      s += diamond(199, 118) + label(212, 123, `Right ${n(r)}`, rust, 14, 600, 'start');
      if (shade && h > 0) {
        s += poly(
          [
            [X(0), Y(0)],
            [X(x), Y(l)],
            [X(x), Y(0)],
          ],
          pale,
        );
        s += poly(
          [
            [X(x), Y(0)],
            [X(x), Y(r)],
            [X(10), Y(0)],
          ],
          peach,
        );
      }
      for (let i = 0; i <= 30; i += 5) {
        s += line(X(0), Y(i), X(10), Y(i), i ? grey : muted, i ? 0.61 : 1);
        s += label(30, Y(i) + 4.4, i, muted, 12.2, 500, 'end');
      }
      for (let i = 0; i <= 10; i++) {
        s += line(X(i), Y(0), X(i), Y(30), i ? grey : muted, i ? 0.61 : 1);
        s += label(X(i), 305, i, muted, 12.5, 500);
      }
      s += label(171, 324, 'Position from the left', muted, 12.9);
      s +=
        '<g transform="translate(12 211) rotate(-90)">' +
        label(0, 0, 'Area in squares', muted, 12.6) +
        '</g>';
      s +=
        line(X(0), Y(0), X(10), Y(10 * h), blue, 2.1) +
        line(X(0), Y(10 * h), X(10), Y(0), rust, 2, '5 3');
      s += line(X(x), Y(0), X(x), Y(30), ink, 1.3, '3 3');
      s += diamond(X(x), Y(r), l === r ? 8 : 6) + dot(X(x), Y(l), l === r ? 3.1 : 4.6);
      const a = (x * l) / 2,
        b = ((10 - x) * r) / 2;
      const note = shade
        ? `Graph triangles give ${n(a)} + ${n(b)} = ${n(a + b)}. Each height measures area. Each triangle uses a distance as well.`
        : h
          ? `The left share is ${n(10 * x)}% of the band. Keeping x fixed preserves the share as you change the height above zero.`
          : 'The lower band has no area. A share would require dividing by zero.';
      ui.show(
        svg(
          335,
          `At x equal to ${x} and h equal to ${h}, the graph heights are ${l} and ${r} square units.`,
          s,
        ),
        `Paper areas  ${n(l)} + ${n(r)} = ${n(l + r)} square units`,
        note,
      );
    }
    ui.start(draw);
  };
  labs.lines = (root) => {
    const modes = ['up', 'down', 'horizontal', 'vertical'];
    const names = ['Rising', 'Falling', 'Horizontal', 'Vertical'];
    const ui = panel(
      root,
      '<div class="rail way" role="group" aria-label="Line direction">' +
        modes
          .map((m, j) => btn(m, '<span>' + ['↑ 2', '↓ 2', '↔', '↕'][j] + '</span>' + names[j]))
          .join('') +
        '</div>' +
        picture +
        '<div class="rail">' +
        btn('prev', 'Left one') +
        btn('zero', 'Start') +
        btn('next', 'Right one') +
        '</div>',
    );
    let way = 'vertical',
      q = 0;
    function draw() {
      const i = modes.indexOf(way),
        dx = i === 3 ? 0 : 1,
        dy = [2, -2, 0, 1][i],
        x = 5 + dx * q,
        y = 10 + dy * q;
      const color = [blue, rust, teal, teal][i],
        letter = ['L', 'R', 'P', 'P'][i];
      const formula = ['y = 2x', 'y = 20 − 2x', 'y = 10', 'x = 5'][i];
      const X = (t) => 229 + (t - 5) * 14,
        Y = (t) => 104 - (t - 10) * 14;
      let s = frame(65, 80, way, letter, x, y);
      s += label(64, 130, formula, color, 16, 600);
      s += label(64, 154, `(${xy(x, y)})`, ink, 14, 500);
      for (let j = 0; j <= 10; j++) {
        s += line(X(j), Y(4), X(j), Y(16), grey, 0.66);
        if (j === 0 || j === 5 || j === 10) s += label(X(j), 204, j, muted, 12.5);
      }
      for (let j = 4; j <= 16; j++) {
        s += line(X(0), Y(j), X(10), Y(j), grey, 0.66);
        if (j === 4 || j === 10 || j === 16)
          s += label(149, Y(j) + 4.2, j, muted, 12.5, 500, 'end');
      }
      const lim = i === 2 ? 5 : i === 3 ? 6 : 3;
      s += line(X(5 - dx * lim), Y(10 - dy * lim), X(5 + dx * lim), Y(10 + dy * lim), color, 2.2);
      s += dot(X(5), Y(10), 6, paper, ink, 1.1) + dot(X(x), Y(y), 4.5, color, paper, 1.2);
      modes.forEach((k) => ui.mark(k, k === way));
      ui.act('prev').textContent = i === 3 ? 'Down one' : 'Left one';
      ui.act('next').textContent = i === 3 ? 'Up one' : 'Right one';
      ui.act('prev').disabled = q === -3;
      ui.act('next').disabled = q === 3;
      const notes = [
        'Each step right raises y by two. Neither coordinate is fixed.',
        'Each step right lowers y by two. Neither coordinate is fixed.',
        'The lower number stays at 10. The slope is zero.',
        'The upper number stays at 5. The slope is undefined.',
      ];
      ui.show(
        svg(214, `${names[i]} line through 5, 10. Current point ${xy(x, y)}.`, s),
        `(${xy(x, y)}) on ${formula}`,
        notes[i] +
          (Math.abs(q) === 3 ? ' This view stops after three steps. The line continues.' : ''),
      );
    }
    modes.forEach((k) =>
      ui.on(k, () => {
        way = k;
        q = 0;
        draw();
      }),
    );
    ui.on('prev', () => {
      q--;
      draw();
    });
    ui.on('next', () => {
      q++;
      draw();
    });
    ui.on('zero', () => {
      q = 0;
      draw();
    });
    ui.start(draw);
  };
  labs.pencil = (root) => {
    const ui = panel(
      root,
      picture + slide('a', 'Upper left width', 1, 9, 6) + slide('b', 'Lower left width', 1, 9, 5),
    );
    ui.start(() => {
      const a = ui.val('a'),
        b = ui.val('b'),
        gap = Math.abs(a - b);
      const data = [
        [a, 10 - a],
        [2 * b, 2 * (10 - b)],
      ];
      const x0 = 25,
        d = 28,
        X = (i) => x0 + d * i;
      let s = '';
      for (const [left, y, h] of [
        [a, 12, 1],
        [b, 71, 2],
      ]) {
        s += rect(x0, y, d * left, d * h, pale) + rect(X(left), y, d * (10 - left), d * h, peach);
        for (let i = 1; i < 10; i++) s += line(X(i), y, X(i), y + h * d);
        if (h > 1) s += line(x0, y + d, X(10), y + d);
        s += rect(x0, y, d * 10, d * h, 'none', ink, 1.2);
        s += line(X(left), y, X(left), y + h * d, teal, 2.8);
      }
      s += line(X(a), 40, X(a), 56, gap ? rust : teal, 2.4, '3 3');
      s += line(X(b), 56, X(b), 71, gap ? rust : teal, 2.4, '3 3');
      if (gap) s += arrow(X(a), 56, X(b), 56, rust);
      s += table(28, 151, 59, 32, data);
      const one = data[0][0] * data[1][1],
        two = data[0][1] * data[1][0];
      s += label(235, 161, 'Opposite corners', muted, 13, 500);
      s += label(235, 185, `${a} × ${20 - 2 * b} = ${one}`, teal, 15, 600);
      s += label(235, 207, `${10 - a} × ${2 * b} = ${two}`, gap ? rust : teal, 15, 600);
      ui.show(
        svg(
          228,
          `The top row shows ${xy(...data[0])}. The bottom row shows ${xy(...data[1])}. The widths are ${a} and ${b}.`,
          s,
        ),
        gap
          ? `The pencil jumps ${gap} ${gap === 1 ? 'unit' : 'units'} ${a > b ? 'left' : 'right'}.`
          : 'A single vertical crease fits.',
        `The shares on the left are ${a}/10 and ${2 * b}/20. The corner products ${gap ? 'differ' : 'agree'} (${one} ${gap ? '≠' : '='} ${two}).`,
      );
    });
  };
  labs.stack = (root) => {
    const fields = [
      ['Sheet', '1', '2'],
      ['Row', 'Top', 'Bottom'],
      ['Column', 'Left', 'Right'],
    ];
    const buttons = fields
      .map(
        ([legend, a, b], i) =>
          `<fieldset><legend>${legend}</legend>${btn(i + 'a', a)}${btn(i + 'b', b)}</fieldset>`,
      )
      .join('');
    const ui = panel(
      root,
      `<div class="trio">${buttons}</div>` +
        picture +
        slide('x', 'Vertical crease, x', 1, 9, 6) +
        box('apart', 'Give sheet 2 its own crease') +
        slide('u', 'Sheet 2 crease, u', 1, 9, 6),
    );
    const pos = [1, 1, 0];
    function draw() {
      const [idx, r, c] = pos;
      const x = ui.val('x'),
        apart = ui.check('apart'),
        u = apart ? ui.val('u') : x;
      const widths = [x, u],
        d = 18;
      ui.reveal('u', apart);
      let s = '';
      for (let i = 0; i < 3; i++) {
        ui.mark(i + 'a', pos[i] === 0);
        ui.mark(i + 'b', pos[i] === 1);
      }
      for (let i = 0; i < 2; i++) {
        const y = 32 + 105 * i,
          v = widths[i],
          name = i && apart ? 'u' : 'x';
        const sel = i === idx ? [r, c] : [-1, -1];
        s += label(
          10,
          y - 12,
          `Sheet ${i + 1}`,
          i === idx ? rust : muted,
          14,
          i === idx ? 700 : 500,
          'start',
        );
        s += label(190, y - 12, `${name} = ${v}`, teal, 14, 600, 'end');
        s += sheet(10, y, d, v, i + 1, sel);
        s += table(210, y - 4, 54, 31, mat(v, i + 1), sel);
      }
      if (!apart) {
        const guide = 10 + d * x;
        s +=
          line(guide, 86, guide, 110, teal, 1.5, '2 3') +
          line(guide, 132, guide, 137, teal, 1.5, '2 3');
        if (x >= 4 && x <= 7) s += line(guide, 110, guide, 132, teal, 1.5, '2 3');
      }
      const letter = idx && apart ? 'u' : 'x';
      const w = c === 0 ? widths[idx] : 10 - widths[idx],
        h = r === 0 ? 2 - idx : idx + 1;
      const id = `T[${idx + 1},${r + 1},${c + 1}]`;
      const clue = apart
        ? `The two creases use x and u. ${x === u ? 'They happen to agree right now.' : 'The widths may differ.'}`
        : 'One x places both vertical creases.';
      ui.show(
        svg(
          206,
          `Sheet ${idx + 1}, ${fields[1][r + 1].toLowerCase()} ${fields[2][c + 1].toLowerCase()}, height ${h}, width ${w}.`,
          s,
        ),
        `${id} = ${h} × ${w} = ${h * w}`,
        `${clue} This piece uses width ${c ? '10 − ' : ''}${letter}. The bottom left pair reads (${xy(x, 2 * u)}).`,
      );
    }
    for (let i = 0; i < 3; i++) {
      ui.on(i + 'a', () => {
        pos[i] = 0;
        draw();
      });
      ui.on(i + 'b', () => {
        pos[i] = 1;
        draw();
      });
    }
    ui.input('apart').addEventListener('input', () => {
      if (ui.check('apart')) ui.input('u').value = ui.input('x').value;
    });
    ui.start(draw);
  };
  labs.average = (root) => {
    const ui = panel(
      root,
      picture +
        slide('u', 'Second width, u', 1, 9, 4) +
        slide('k', 'Second height, k', 0.5, 2.5, 2, 0.5),
    );
    ui.start(() => {
      const u = ui.val('u'),
        k = ui.val('k'),
        X = (6 + u) / 2,
        H = (1 + k) / 2;
      const a = mat(6, 1),
        b = mat(u, k);
      const avg = a.map((row, r) => row.map((v, c) => (v + b[r][c]) / 2)),
        trial = mat(X, H);
      let s = label(83, 21, 'A(6, 1)', teal, 14) + label(247, 21, `A(${xy(u, k)})`, teal, 14);
      s += sheet(11, 32, 14.4, 6, 1) + sheet(175, 32, 14.4, u, k);
      s +=
        label(83, 103, 'Average areas', muted, 14) + label(247, 103, `A(${xy(X, H)})`, muted, 14);
      s += table(11, 114, 72, 33, avg, [1, 0]) + table(175, 114, 72, 33, trial, [1, 0]);
      const match = avg[1][0] === trial[1][0];
      const shared =
        u === 6 && k === 1
          ? 'both creases agree'
          : u === 6
            ? 'the widths match'
            : k === 1
              ? 'the heights match'
              : 'both settings differ';
      ui.show(
        svg(
          191,
          `Bottom left areas average to ${avg[1][0]}. The sheet at averaged settings gives ${trial[1][0]}.`,
          s,
        ),
        `${match ? 'One sheet works' : 'No single sheet fits'} because ${shared}.`,
        `Bottom left needs (6 + ${n(u * k)}) ÷ 2 = ${n(avg[1][0])}. The average settings give ${n(X)} × ${n(H)} = ${n(trial[1][0])}.`,
      );
    });
  };
  labs.corner = (root) => {
    const ui = panel(root, picture + slide('v', 'Sheet 2, bottom left', 8, 18, 10));
    ui.start(() => {
      const v = ui.val('v');
      const a = [v, 20 - v],
        b = [18 - v, v - 8],
        m = [
          [a, b],
          [b, a],
        ];
      let s = '';
      for (let j = 0; j < 2; j++) {
        const x = 10 + 164 * j,
          y = 34;
        s += label(x + 56, 21, `Sheet ${j + 1}`, teal, 14.3, 700);
        s += table(x, y, 56, 34, m[j], j ? [1, 0] : null);
        s += line(x, y + 72, x + 112, y + 72) + line(x + 116, y, x + 116, y + 68);
        for (let r = 0; r < 2; r++) {
          s += label(x + 134, y + 22 + 34 * r, m[j][r][0] + m[j][r][1], muted, 14);
          s += label(x + 28 + 56 * r, y + 89, m[j][0][r] + m[j][1][r], muted, 14);
        }
      }
      const sums = m[0].map((row, r) => row.map((v, c) => v + m[1][r][c]));
      s += label(165, 154, 'Through both sheets', teal, 14.5, 700) + table(107, 164, 58, 30, sums);
      const text =
        v === 12
          ? 'The paper agrees. The corner has to be 6 × 2 = 12.'
          : `The sums require width 6 and height 2. This corner has ${v} instead of 12, so the paper cannot fit.`;
      ui.show(
        svg(
          233,
          `Sheet 1 rows ${xy(...a)} and ${xy(...b)}. Sheet 2 repeats them in reverse order. Through sums 18 and 12 twice.`,
          s,
        ),
        `${v === 10 ? 'Copy B. ' : v === 12 ? 'Copy A. ' : ''}All twelve sums still agree.`,
        text,
      );
    });
  };

  /* NEW_EXPERIMENTS */

  // Remount the controls rather than reloading the full reader.
  each(document, 'details[data-key]', (d) => {
    const build = labs[d.dataset.key];
    build(get(d, '.instrument'));
    get(d, '.reset').addEventListener('click', () => {
      const at = get(d, '.instrument'),
        fresh = at.cloneNode(false);
      at.replaceWith(fresh);
      build(fresh);
      get(d, 'summary').focus({ preventScroll: true });
      d.scrollIntoView({ block: 'start' });
    });
  });
  const meter = get(document, '.meter span');
  let waiting = false;
  function progress() {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      const span = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      meter.style.transform = 'scaleX(' + Math.min(1, Math.max(0, scrollY / span)) + ')';
      waiting = false;
    });
  }
  window.addEventListener('scroll', progress, { passive: true });
  window.addEventListener('resize', progress);
  each(document, 'details', (el) => el.addEventListener('toggle', progress));
  progress();
  const dialog = get(document, '#enlarge'),
    plate = get(dialog, '#full-figure');
  if (typeof dialog.showModal === 'function') {
    get(dialog, '#shut').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    each(document, 'figure.drawing', (node) => {
      const drawing = get(node, 'svg'),
        desc = drawing.getAttribute('aria-label');
      const title = get(node.closest('section'), 'h2').textContent;
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Enlarge drawing. ' + desc);
      b.append(drawing);
      node.append(b);
      node.classList.add('is-ready');
      b.addEventListener('click', () => {
        get(dialog, '#detail-title').textContent = title;
        plate.replaceChildren(drawing.cloneNode(true));
        get(dialog, '#description').textContent = desc;
        dialog.showModal();
        plate.scrollLeft = 0;
        plate.scrollTop = 0;
        dialog.scrollTop = 0;
      });
    });
  }
  document.body.classList.add('enabled');
  function locate() {
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (!el || !id) return;
    if (el.matches('details[data-key]')) el.open = true;
    if (el.matches('details,section,header')) el.scrollIntoView({ block: 'start' });
  }
  window.addEventListener('hashchange', locate);
  each(document, '.chooser a', (a) =>
    a.addEventListener('click', () => {
      if (a.hash === location.hash) locate();
    }),
  );
  if (location.hash) locate();
})();
