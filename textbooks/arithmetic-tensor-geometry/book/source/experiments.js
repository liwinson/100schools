// A panel keeps its buttons. Only the SVG and the status paragraph change.
const choices = (title, items, css = 'switch') =>
  `<div class="rail ${css}" role="group" aria-label="${title}">${items.map(([id, t]) => btn(id, t)).join('')}</div>`;
const pointName = ([a, b]) => '(' + xy(a, b) + ')';
const score = (a) => a.flat().reduce((t, v) => t + v * v, 0);
const cards = (k, d) => [
  [1, k],
  [1, k + d],
];
const determinant = (a) => a[0][0] * a[1][1] - a[0][1] * a[1][0];
const sizeAtThree = (x) => {
  if (x === 0) return [null, 0];
  let v = 0;
  while (x % 3 === 0) {
    v++;
    x /= 3;
  }
  return [v, 3 ** v];
};
function track(k, step) {
  const X = (x) => 165 + 16 * x,
    a = X(k),
    b = X(k + 9);
  let s = rect(a - 7, 6, b - a + 14, 24, butter, ink, 1.1);
  for (let i = 1; i < 9; i++) s += line(a + i * 16, 25, a + i * 16, 30, muted, 1);
  s += dot(a, 18, 5.5) + diamond(b, 18, 6.7);
  s += line(a, 30, a, 53, blue, 1, '2 2') + line(b, 30, b, 53, rust, 1, '2 2');
  s += line(X(-9), 49, X(9), 49, ink, 1);
  for (let i = -9; i <= 9; i++) {
    const pos = X(i),
      ok = i % step === 0;
    s += line(pos, ok ? 44 : 48, pos, ok ? 55 : 52, ok ? ink : grey, ok ? 1.2 : 0.75);
    if (i % 3 === 0) s += label(pos, 70, n(i), i ? muted : teal, 12.9);
  }
  return s;
}
labs.ruler = (root) => {
  let step = 1;
  const ui = panel(
    root,
    choices(
      'Allowed steps',
      [
        ['one', 'Every tick'],
        ['three', 'Every third tick'],
      ],
      'ticks',
    ) +
      picture +
      slide('k', 'Position of the dot', -9, 0, 0) +
      choices(
        'Move the strip',
        [
          ['left', 'Step left'],
          ['right', 'Step right'],
        ],
        'ticks',
      ),
  );
  function draw() {
    const k = ui.val('k'),
      d = k + 9,
      i = ui.input('k');
    ui.mark('one', step === 1);
    ui.mark('three', step === 3);
    i.setAttribute('aria-valuetext', `Dot at ${n(k)}, diamond at ${d}`);
    ui.act('left').disabled = k === -9;
    ui.act('right').disabled = k === 0;
    let s = track(k, step) + line(11, 82, 319, 82, grey, 0.6);
    const X = (t) => 38 + (t + 9) * 14,
      Y = (t) => 223 - t * 14;
    for (let t = 0; t <= 9; t += 3) {
      const x = X(t - 9),
        y = Y(t);
      s += line(x, 97, x, 223, t ? grey : ink) + line(38, y, 164, y, t ? grey : ink);
      s += label(x, 241, n(t - 9), muted, 12.4) + label(28, y + 4, t, muted, 12.4, 600, 'end');
    }
    s +=
      label(178, 228, 'k', blue, 13, 500, 'middle', true) +
      label(12, 100, 'y', blue, 13, 500, 'middle', true);
    s += line(38, 223, 164, 97, teal, 1.7);
    for (let t = -9; t <= 0; t++) if (t % step === 0) s += dot(X(t), Y(t + 9), 4, blue);
    s += diamond(X(k), Y(d), 7.4, rust) + frame(254, 131, 'up', 'S', k, d, 1);
    s += label(257, 175, 'Step   (+' + step + ', +' + step + ')', teal, 13.6);
    s += label(257, 199, 'y = k + 9', ink, 17, 500, 'middle', true);
    s += label(257, 224, 9 / step + 1 + ' stops in view', muted, 12.8);
    const a = `(${xy(k, d)})`,
      count = -k / step;
    ui.show(
      svg(
        251,
        `The strip spans ${a}. Every ${step === 1 ? 'tick' : 'third tick'} is a stop. The highlighted point lies on y equals k plus nine.`,
        s,
      ),
      `${a}  ·  ${count === 0 ? 'At the start' : count + ' step' + (count === 1 ? '' : 's') + ' left'}`,
      k === -5
        ? 'You reached the target. Try the same trip with steps of three.'
        : step === 3
          ? 'You can stop at −6 or −3. The line goes through (−5, 4), but this step skips it.'
          : 'One right takes both readings up by one. Can the dot land at −5?',
    );
  }
  for (const [key, q] of [
    ['one', 1],
    ['three', 3],
  ])
    ui.on(key, () => {
      if (q !== step) {
        step = q;
        ui.input('k').step = q;
        ui.input('k').value = 0;
      }
      draw();
    });
  for (const [key, sign] of [
    ['left', -1],
    ['right', 1],
  ])
    ui.on(key, () => {
      ui.input('k').value = ui.val('k') + sign * step;
      draw();
    });
  ui.start(draw);
};

labs.balance = (root) => {
  let step = 1;
  const ui = panel(
    root,
    choices(
      'Tick spacing',
      [
        ['half', 'Halves'],
        ['one', 'Ones'],
        ['two', 'Twos'],
        ['three', 'Threes'],
      ],
      'ticks',
    ) +
      picture +
      slide('k', 'Left mark, k', -9, 0, -6) +
      box('six', 'Shorten the gap to six') +
      box('best', 'Show every best stop'),
  );
  function draw() {
    const d = ui.check('six') ? 6 : 9,
      i = ui.input('k');
    const lo = -Math.floor(d / step) * step;
    i.min = lo;
    i.step = step;
    const k = ui.val('k'),
      b = k + d,
      area = k * k + b * b;
    const options = Array.from({ length: 1 - lo / step }, (_, i) => lo + i * step);
    const best = Math.min(...options.map((t) => t * t + (t + d) ** 2));
    const winners = options.filter((t) => t * t + (t + d) ** 2 === best);
    for (const [key, q] of [
      ['half', 0.5],
      ['one', 1],
      ['two', 2],
      ['three', 3],
    ])
      ui.mark(key, step === q);
    const sq = (x, l, fill, edge) => {
      const w = l * 15,
        y = 157 - w,
        left = x - w / 2;
      let s = '';
      if (l) {
        s += rect(left, y, w, w, fill, edge, 1.45);
        for (let j = 1; j < l; j++) {
          s += line(left + 15 * j, y, left + 15 * j, 157, edge, 0.52);
          s += line(left, y + 15 * j, left + w, y + 15 * j, edge, 0.52);
        }
      } else s += line(x - 2, 157, x + 2, 157, edge, 2);
      return (
        s +
        label(x, 14, 'Side ' + n(l), edge, 13.5) +
        label(x, 180, n(l) + '² = ' + n(l * l), edge, 15)
      );
    };
    let s = sq(82, -k, pale, blue) + sq(248, b, peach, rust) + label(165, 180, '+', muted, 15);
    s += line(14, 157, 150, 157, ink, 1.2) + line(180, 157, 316, 157, ink, 1.2);
    const center = (k + b) / 2;
    const X = (t) => 165 + 30 * t;
    s += line(X(-d / 2), 207, X(d / 2), 207, ink);
    for (const t of options) s += line(X(t + d / 2), 203, X(t + d / 2), 211, muted);
    s += line(165, 194, 165, 219, ink, 1.6) + diamond(X(center), 207, 7, rust);
    s += label(165, 239, 'Midpoint   ' + n(center), muted, 13.5);
    ui.show(
      svg(
        248,
        `At (${xy(k, b)}), square areas ${n(k * k)} and ${n(b * b)}. Midpoint ${n(center)}.`,
        s,
      ),
      `(${xy(k, b)})  ·  Q = ${n(area)}`,
      ui.check('best')
        ? `Least area ${n(best)} at ${winners.map((t) => pointName([t, t + d])).join(' and ')}. ${area === best ? 'You have it.' : 'Try a closer midpoint.'}`
        : center === 0
          ? 'The two squares have equal sides. Can a different stop do as well?'
          : 'Each small grid square is one unit of area. Try moving the midpoint closer to zero.',
    );
  }
  for (const [key, q] of [
    ['half', 0.5],
    ['one', 1],
    ['two', 2],
    ['three', 3],
  ])
    ui.on(key, () => {
      step = q;
      ui.input('k').step = q;
      ui.input('k').value = q * Math.round(ui.val('k') / q);
      draw();
    });
  ui.start(draw);
};
function columns(k) {
  return k === 0
    ? 'Column two is ready.'
    : (k < 0 ? 'Add ' : 'Subtract ') +
        Math.abs(k) +
        ' × column one' +
        (k < 0 ? ' to' : ' from') +
        ' column two.';
}
labs.cards = (root) => {
  let stage = 0;
  const ui = panel(
    root,
    slide('gap', 'Gap, d', 1, 12, 9) +
      slide('k', 'First reading, k', -9, 3, -5) +
      picture +
      choices(
        'Work with rows and columns',
        [
          ['prev', 'Undo'],
          ['next', 'Move one step'],
        ],
        'ticks',
      ),
  );
  function draw() {
    const k = ui.val('k'),
      d = ui.val('gap');
    const sets = [
      cards(k, d),
      [
        [1, k],
        [0, d],
      ],
      [
        [1, 0],
        [0, d],
      ],
    ];
    const a = sets[stage];
    ui.act('prev').disabled = stage === 0;
    ui.act('next').disabled = stage === 2;
    ui.act('next').textContent = [
      'Subtract rows',
      k === 0 ? 'Read diagonal' : 'Clear column',
      'Diagonal reached',
    ][stage];
    for (const id of ['gap', 'k']) ui.input(id).disabled = stage !== 0;
    let s = '';
    for (let j = 0; j < 3; j++) {
      const x = 7 + 111 * j;
      s += label(x + 46, 18, ['Cards', 'Row move', 'Diagonal'][j], j === stage ? teal : muted, 13);
      if (j <= stage) {
        if (j === stage) s += rect(x - 2, 26, 96, 75, 'none', teal, 2.1);
        s += table(x, 28, 46, 35.5, sets[j]) + label(x + 46, 122, 'S = ' + score(sets[j]), ink, 14);
        if (j > 0) s += arrow(x - 16, 64, x - 3, 64, teal);
      } else {
        s += rect(x, 28, 92, 71, neutral, grey) + label(x + 46, 71, '?', muted, 22);
      }
    }
    s += label(
      165,
      155,
      'Determinant   ' +
        n(a[0][0]) +
        ' × ' +
        n(a[1][1]) +
        ' − (' +
        n(a[0][1]) +
        ') × ' +
        n(a[1][0]) +
        ' = ' +
        determinant(a),
      teal,
      13.2,
    );
    const rows = a.map(pointName).join(' and ');
    const prompts = [
      'Subtract the top row from the bottom across both columns. Which entry will become zero?',
      columns(k) + ' The zero below the 1 keeps the gap in place.',
      k === 0
        ? 'Only the first move matters here. Add the top row back to the bottom.'
        : columns(-k) + ' Then add the top row back to the bottom to recover both cards.',
    ];
    ui.show(
      svg(167, `Rows ${rows}. Squared score ${score(a)}. Determinant ${determinant(a)}.`, s),
      `${rows}  ·  S = ${score(a)}`,
      prompts[stage],
    );
  }
  ui.on('prev', () => {
    stage = Math.max(0, stage - 1);
    draw();
  });
  ui.on('next', () => {
    stage = Math.min(2, stage + 1);
    draw();
  });
  ui.start(draw);
};

// Loose counters, loose packets and loose bundles are successive base-three digits.
const residue = (x, level = 0) => Math.floor(x / 3 ** level) % 3;
function packet(x, y, boxed = true) {
  let s = boxed ? rect(x - 17, y - 7.3, 34, 14.6, mint, teal, 1.1) : '';
  for (const p of [-10, 0, 10]) s += dot(x + p, y, 3.65, teal, 'none', 0);
  return s;
}
labs.pack = (root) => {
  let stage = 0;
  const ui = panel(
    root,
    choices('Counts to compare', [
      ['small', '3 and 9'],
      ['big', '9 and 18'],
      ['six', '6 and 9'],
    ]) +
      picture +
      choices(
        'Packing stage',
        [
          ['undo', 'Unpack'],
          ['next', 'Make packets'],
        ],
        'ticks',
      ) +
      box('cover', 'Cover the piles and original tables'),
  );
  let a = 3,
    b = 9;
  function draw() {
    const hide = ui.check('cover');
    ui.mark('small', a === 3);
    ui.mark('big', b === 18);
    ui.mark('six', a === 6);
    ui.act('undo').disabled = stage === 0;
    ui.act('next').disabled = stage === 3;
    ui.act('next').textContent = ['Make packets', 'Make bundles', 'Group bundles', 'All grouped'][
      stage
    ];
    let s = line(165, 8, 165, 244, grey, 0.75);
    const summary = [];
    for (const [j, total] of [a, b].entries()) {
      const x = 82 + 166 * j,
        t = total / 3;
      s += label(x, 19, (j ? 'Pile B' : 'Pile A') + (hide ? '' : '   ·   ' + total), teal, 14);
      if (hide) {
        s += rect(x - 62, 29, 124, 152, neutral, grey) + label(x, 114, '?', muted, 25);
      } else {
        s += table(
          x - 35,
          29,
          35,
          28,
          [
            [1, 0],
            [0, total],
          ],
          [1, 1],
        );
        for (let m = 0; m < Math.floor(total / 9); m++) {
          if (stage >= 2)
            s += rect(
              x + (m - (Math.ceil(t / 3) - 1) / 2) * 51 - 21,
              95,
              42,
              78,
              butter,
              rust,
              1.25,
            );
        }
        for (let i = 0; i < t; i++) {
          const ax = x + (Math.floor(i / 3) - (Math.ceil(t / 3) - 1) / 2) * 51;
          const ay = 110 + 24 * (i % 3);
          s += packet(ax, ay, stage >= 1);
        }
      }
      if (!stage) s += label(x, 213, 'No clue yet', muted, 13.4);
      for (let k = 0; k < stage; k++) {
        const v = residue(total, k),
          t = ['counters', 'packets', 'bundles'][k];
        s += label(x, 198 + 20 * k, 'Loose ' + t + '   ' + v, k === stage - 1 ? rust : muted, 13.2);
      }
      summary.push(
        stage ? Array.from({ length: stage }, (_, i) => residue(total, i)).join(', ') : '?',
      );
    }
    const text =
      stage === 0
        ? 'Make as many groups of three as possible. Ask only for what stays loose.'
        : summary[0] === summary[1]
          ? 'The clues match so far. Try packing the groups in threes again.'
          : 'The reports differ. You can now tell which pile was hidden by looking only at the loose counts.';
    const report = stage
      ? 'A (' + summary[0] + ')   ·   B (' + summary[1] + ')'
      : 'What will stay loose?';
    ui.show(
      svg(
        252,
        (hide ? 'Piles covered. ' : `Bottom right entries ${a} and ${b}. `) +
          'Loose counts. ' +
          report,
        s,
      ),
      report,
      text,
    );
  }
  for (const [key, x, y] of [
    ['small', 3, 9],
    ['big', 9, 18],
    ['six', 6, 9],
  ])
    ui.on(key, () => {
      a = x;
      b = y;
      stage = 0;
      draw();
    });
  ui.on('next', () => {
    stage = Math.min(3, stage + 1);
    draw();
  });
  ui.on('undo', () => {
    stage = Math.max(0, stage - 1);
    draw();
  });
  ui.start(draw);
};
labs.measure = (root) => {
  const ui = panel(
    root,
    slide('gap', 'Gap, d', 1, 18, 9) +
      slide('k', 'First reading, k', -12, 6, -5) +
      picture +
      box('logs', 'Show the logarithms'),
  );
  function draw() {
    const d = ui.val('gap'),
      k = ui.val('k'),
      [v, m] = sizeAtThree(d);
    const left = cards(k, d),
      right = [
        [1, 0],
        [0, d],
      ],
      S = score(left),
      D = score(right);
    const local = m === 1 ? '2' : m + 1 + '/' + m;
    let s = label(78, 18, 'Cards', muted, 14) + label(252, 18, 'Diagonal', muted, 14);
    s +=
      table(25, 28, 53, 32, left) + arrow(143, 61, 187, 61) + table(199, 28, 53, 32, right, [1, 1]);
    s += label(78, 115, 'S = ' + S, blue, 16) + label(252, 115, 'S = ' + D, blue, 16);
    s +=
      line(20, 130, 310, 130, grey) +
      label(165, 153, 'Depth of ' + d + ' at 3   ·   ' + v, rust, 14);
    s += label(165, 177, 'Both give E = 1 + ' + (m === 1 ? 1 : '1/' + m) + ' = ' + local, teal, 15);
    const labels = ui.check('logs')
      ? `Heights, left to right, are ${(0.5 * Math.log(S)).toFixed(4)} and ${(0.5 * Math.log(D)).toFixed(4)}. Both local prices are ${Math.log(1 + 1 / m).toFixed(4)}. Rounded to four decimal places.`
      : 'Try gaps of 3 and 6, then 9 and 18. The depth tells you how many times you can divide the gap by three exactly.';
    ui.show(
      svg(
        191,
        `Cards ${left.map(pointName).join(' and ')}. Ordinary scores ${S} and ${D}. Local sum ${local} on both.`,
        s,
      ),
      `Gap ${d}  ·  depth ${v}  ·  E = ${local}`,
      labels,
    );
  }
  ui.start(draw);
};
const positions = [
  ['Sheet', '1', '2'],
  ['Row', 'Top', 'Bottom'],
  ['Column', 'Left', 'Right'],
];
const inputs = (fields) =>
  `<div class="${fields.length === 4 ? 'indices' : 'trio'}">` +
  fields
    .map(
      ([legend, ...labels], i) =>
        '<fieldset><legend>' +
        legend +
        '</legend>' +
        labels.map((name, j) => btn('i' + i + j, name)).join('') +
        '</fieldset>',
    )
    .join('') +
  '</div>';
function bindInputs(fields, ui, pos, draw) {
  fields.forEach(([legend, ...names], i) =>
    names.forEach((_, j) =>
      ui.on('i' + i + j, () => {
        pos[i] = j;
        draw();
      }),
    ),
  );
  return () =>
    fields.forEach(([legend, ...names], i) =>
      names.forEach((_, j) => ui.mark('i' + i + j, pos[i] === j)),
    );
}
const address = (pos) => pos.map((v) => v + 1).join(',');
const nameOf = (pos) =>
  'sheet ' + (pos[0] + 1) + ', ' + (pos[1] ? 'bottom' : 'top') + ' ' + (pos[2] ? 'right' : 'left');
const read = (widths, [s, r, c]) => mat(widths[s], s + 1)[r][c];
const allIndex = Array.from({ length: 8 }, (_, i) => [i >> 2, (i >> 1) % 2, i % 2]);
const report = (w) => allIndex.map((a) => residue(read(w, a))).join('');
const remTable = (a) => a.map((row) => row.map((x) => residue(x)));
const allWidths = Array.from({ length: 9 }, (_, i) => i + 1);
labs.mystery = (root) => {
  const ui = panel(
    root,
    box('apart', 'Give each sheet its own crease') +
      inputs(positions) +
      picture +
      choices('Ask about the outlined piece', [
        ['exact', 'Divisible by 3?'],
        ['depth', 'Depth at 3?'],
        ['loose', 'Loose packets?'],
      ]) +
      choices(
        'Work with clues',
        [
          ['back', 'Undo clue'],
          ['clear', 'Clear clues'],
        ],
        'ticks',
      ),
  );
  const pos = [0, 1, 0];
  const secret = () => (ui.check('apart') ? [6, 3] : [6, 6]);
  const answer = (k, area) =>
    k === 'exact'
      ? area % 3
        ? 'no'
        : 'yes'
      : k === 'depth'
        ? sizeAtThree(area)[0]
        : residue(area, 1);
  const kinds = { exact: 'divisible by 3', depth: 'depth at 3', loose: 'loose packets' };
  let clues = [],
    pastMode = false;
  function draw() {
    highlight();
    const open = ui.check('apart'),
      w = secret(),
      all = allWidths.flatMap((x) => (open ? allWidths : [x]).map((u) => [x, u]));
    if (open !== pastMode) {
      clues = [];
      pastMode = open;
    }
    const start = all.filter((stack) => report(stack) === report(w));
    const fit = start.filter((stack) =>
      clues.every((a) => answer(a.k, read(stack, a.p)) === a.reply),
    );
    const left = fit.length;
    for (const id of ['back', 'clear']) ui.act(id).disabled = !clues.length;
    for (const k in kinds)
      ui.act(k).disabled =
        left === 1 || clues.some((a) => a.k === k && address(a.p) === address(pos));
    let s = '';
    for (const [i, x] of [29, 193].entries()) {
      s += label(x + 54, 16, 'Sheet ' + (i + 1), i === pos[0] ? teal : muted, 13.5);
      s += table(x, 25, 54, 28, remTable(mat(w[i], i + 1)), i === pos[0] ? pos.slice(1) : null);
    }
    s +=
      line(18, 93, 312, 93, grey) +
      label(165, 112, open ? 'Possible pairs   (x, u)' : 'Possible shared widths', ink, 14);
    for (const [i, [x, u]] of start.entries()) {
      const X = 20 + (i % 3) * 100,
        Y = 122 + Math.floor(i / 3) * 33;
      const ok = fit.some(([a, b]) => a === x && b === u);
      s += rect(X, Y, 90, 28, ok ? mint : neutral, ok ? teal : grey, 0.9);
      s += label(X + 45, Y + 19, open ? pointName([x, u]) : 'x = ' + x, ok ? teal : muted, 14);
      if (!ok) s += line(X + 9, Y + 23, X + 81, Y + 5, rust, 1.5);
    }
    const clue = clues[clues.length - 1];
    const info = clue
      ? `At ${nameOf(clue.p)}, ${kinds[clue.k]} → ${clue.reply}. `
      : 'Only the original remainders are known. ';
    const tail =
      left === 1
        ? `The only fit is ${open ? '(x, u) = ' + pointName(fit[0]) : 'x = ' + fit[0][0]}. Undo the last clue to try a different one.`
        : open && left === 3 && clue?.k === 'loose'
          ? `Try a piece on sheet ${2 - clue.p[0]}.`
          : `Ask about the outlined piece on ${nameOf(pos)}.`;
    const live = fit.map((v) => (open ? pointName(v) : v[0])).join(', ');
    const caption = `Remainders by rows. Sheet 1 has 0, 2 and 0, 1. Sheet 2 has 0, 1 and 0, 2. Remaining choices: ${live}.`;
    ui.show(
      svg(open ? 226 : 162, caption, s),
      `${left} of ${start.length} ${open ? 'pairs' : 'widths'} left  ·  ${clues.length} extra clue${clues.length === 1 ? '' : 's'}`,
      info + tail,
    );
  }
  const highlight = bindInputs(positions, ui, pos, draw);
  for (const k in kinds)
    ui.on(k, () => {
      clues.push({ k, p: [...pos], reply: answer(k, read(secret(), pos)) });
      draw();
    });
  ui.on('back', () => {
    clues.pop();
    draw();
  });
  ui.on('clear', () => {
    clues = [];
    draw();
  });
  ui.start(draw);
};

labs.cabinet = (root) => {
  const fields = [['Drawer', '1', '2', '3'], ...positions],
    pos = [1, 1, 1, 0];
  const ui = panel(
    root,
    inputs(fields) + picture + box('line', 'Compare the two bottom left areas'),
  );
  function draw() {
    highlight();
    const [j, sheetIndex, r, c] = pos,
      x = 3 * (j + 1);
    const selected = read([x, x], pos.slice(1)),
      id = 'U[' + address(pos) + ']';
    let s = '',
      across = [];
    for (let i = 0; i < 3; i++) {
      const left = 9 + 108 * i,
        w = 3 * (i + 1);
      s +=
        rect(left, 8, 96, 29, j === i ? teal : neutral, j === i ? teal : grey, 1) +
        label(left + 48, 27, 'Drawer ' + (i + 1), j === i ? paper : muted, 13);
      s += label(left + 48, 54, 'x = ' + w, teal, 13);
      for (let u = 0; u < 2; u++) {
        const y = 80 + 85 * u,
          active = sheetIndex === u;
        s += label(left + 48, y - 5, 'Sheet ' + (u + 1), active ? ink : muted, 12, 500);
        s += table(left, y, 48, 27, mat(w, u + 1), active && j === i ? [r, c] : null);
        if (active && j !== i)
          s += rect(left + c * 48 + 1, y + r * 27 + 1, 46, 25, 'none', teal, 1.4);
        if (ui.check('line')) s += dot(left + 7, y + 34, 3.4, blue, paper, 1);
      }
      across.push(read([w, w], pos.slice(1)));
    }
    if (ui.check('line')) {
      s += line(10, 232, 320, 232, grey) + frame(64, 270, 'up', 'L', x, 2 * x, 2);
      s += label(222, 261, 'Bottom left on both sheets', muted, 13);
      s += label(222, 284, pointName([x, 2 * x]) + '   ·   Step (+3, +6)', blue, 14);
    }
    const what = `Drawer ${j + 1}, ${nameOf(pos.slice(1))}. Across drawers this entry reads ${across.join(', ')}.`;
    const pair = ui.check('line') ? ` The two blue dots give (${xy(x, 2 * x)}).` : '';
    ui.show(svg(ui.check('line') ? 307 : 230, what + pair, s), id + ' = ' + selected, what + pair);
  }
  const highlight = bindInputs(fields, ui, pos, draw);
  ui.start(draw);
};

labs.rank = (root) => {
  const pos = [1, 0, 1],
    lists = [
      [1, 2],
      [2, 1],
      [0, 1],
    ];
  const ui = panel(
    root,
    choices(
      'Number system',
      [
        ['ordinary', 'Ordinary'],
        ['mod', 'Modulo 3'],
      ],
      'ticks',
    ) +
      inputs(positions) +
      picture,
  );
  const product = (idx) => idx.reduce((v, j, i) => v * lists[i][j], 1);
  let mod = false;
  function draw() {
    highlight();
    const reduce = (x) => (mod ? residue(x) : x);
    const expected = (idx) => reduce(read([6, 6], idx));
    const same = (a) => reduce(product(a)) === expected(a);
    const count = allIndex.filter(same).length;
    ui.mark('ordinary', !mod);
    ui.mark('mod', mod);
    let s = '';
    lists.forEach((v, i) => {
      const x = 8 + 110 * i;
      s += label(x + 47, 16, positions[i][0], muted, 13.5);
      for (let j = 0; j < 2; j++) {
        const hi = j === pos[i];
        s += rect(x + 47 * j, 23, 44, 29, hi ? butter : neutral, hi ? rust : 'none', 1.4);
        s += label(x + 47 * j + 22, 43, v[j], hi ? rust : ink, 15);
      }
      if (i < 2) s += label(x + 101, 42, '×', teal, 14);
    });
    const parts = pos.map((k, i) => lists[i][k]);
    const formula =
      parts.join(' × ') + ' = ' + product(pos) + (mod ? '   →   ' + reduce(product(pos)) : '');
    s += label(165, 78, formula, rust, 16);
    s += line(10, 91, 320, 91, grey);
    const [sheetIndex, r, c] = pos;
    s +=
      label(79, 113, 'One product', muted, 14) +
      label(251, 113, 'Sheet ' + (sheetIndex + 1), muted, 14);
    const grid = (fn) => [0, 1].map((a) => [0, 1].map((b) => fn([sheetIndex, a, b])));
    s += table(
      20,
      124,
      59,
      33,
      grid((idx) => reduce(product(idx))),
      [r, c],
    );
    s += table(192, 124, 59, 33, grid(expected), [r, c]);
    s += label(165, 164, same(pos) ? '=' : '≠', same(pos) ? teal : rust, 20);
    const detail = `The product gives ${reduce(product(pos))}. The stack gives ${expected(pos)}. `;
    ui.show(
      svg(200, `${nameOf(pos)}. ${detail}Matches for ${count} of 8 entries.`, s),
      `T[${address(pos)}]  ·  ${count} of 8 entries agree`,
      detail +
        (mod
          ? 'One product builds this nonzero stack of remainders. Its rank is one.'
          : (same(pos) ? 'This entry agrees. Seven others differ. ' : 'This entry disagrees. ') +
            'Page 21 shows why a single product cannot build the whole original stack.'),
    );
  }
  const highlight = bindInputs(positions, ui, pos, draw);
  for (const [key, q] of [
    ['ordinary', false],
    ['mod', true],
  ])
    ui.on(key, () => {
      mod = q;
      draw();
    });
  ui.start(draw);
};
