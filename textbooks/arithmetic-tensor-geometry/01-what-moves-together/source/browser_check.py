"""Exercise the finished, standalone reader in headless Chromium, in memory."""

import os
from fractions import Fraction
from shutil import which

from playwright.sync_api import sync_playwright

from check_math import average, pieces
from digital import ACTIVITIES
from paper import BOOK, OUT, area, mystery

# Tests talk to ordinary inputs and buttons. No functions from the book are exposed.
RUN = r"""()=>{
const current = document.body;
const labs = Array.from(document.querySelectorAll('details[data-key]'));
labs.forEach(el=>{el.open=true});
const controls={};
const record=[];
for(const d of labs){
  const key=d.dataset.key;
  const find=sel=>d.querySelector(sel);
  controls[key]={
    click(k){let b=find('[data-action="'+k+'"]');if(!b||b.disabled||b.closest('[hidden]'))throw new Error('Unavailable '+k);b.click()},
    set(k,x){
      const input=find('[name="'+k+'"]');
      if(!input||input.closest('[hidden]'))throw new Error('Unavailable '+k);
      if(input.type==='checkbox')input.checked=Boolean(x);
      else input.value=x;
      input.dispatchEvent(new Event('input',{bubbles:true}));
    },
    read(...inputs){
      const msg=find('.result');
      const s=find('.diagram svg');
      if(!s||/NaN|undefined|Infinity/.test(s.outerHTML)||/NaN|Infinity/.test(msg.textContent))throw new Error('Invalid data in '+key);
      const numbers=[...s.querySelectorAll('text')].map(el=>el.textContent);
      record.push([key,inputs,msg.firstChild.textContent,msg.lastChild.textContent,numbers,s.getAttribute('aria-label')]);
    }
  };
}
let z=controls.strips;
for(let m of ['together','turn','separate']){
  z.click(m);
  for(let x=1;x<10;x++){
    z.set('x',x);
    if(m==='separate'){ for(let u=1;u<10;u++){z.set('u',u); z.read(m,x,u)}}
    else z.read(m,x,m==='turn'?10-x:x);
  }
}
z=controls.train;
z.click('restore');
z.read(12,8,false,1);
z.click('door');
z.read(12,8,true,1);
z.click('board');
z.click('board');
z.read(14,8,true,1);
z.click('door');
z.read(14,8,false,1);
z.click('restore');
z.set('paired',true);
for(let f=12;f<20;f+=2)z.click('front');
for(let f=20;f>=0;f-=2){
  z.read(f,20-f,false,2);
  if(f>0)z.click('back');
}
z.click('restore');
z.click('door');
for(let i=0;i<8;i++)z.click('front');
for(let i=0;i<20;i++)z.click('leave');
for(let t=0;t<=24;t++){
  if(t)z.click('board');
  z.read(t,0,true,1);
  z.click('door');
  for(let f=t;f>=0;f--){
    z.read(f,t-f,false,1);
    z.set('paired',true);
    z.read(f,t-f,false,2);
    z.set('paired',false);
    if(f>0)z.click('back');
  }
  for(let f=0;f<t;f++)z.click('front');
  z.click('door');
}
z=controls.paper;
for(let h=0;h<=3;h+=.5){
  z.set('height',h);
  for(let x=0;x<=10;x+=.5){
    z.set('x',x);
    z.read(x,h,true);
  }
}
z.set('shade',false);
z.read(10,3,false);
z.set('height',0);
z.read(10,0,false);
z=controls.lines;
for(const k of ['up','down','horizontal','vertical']){
  z.click(k);
  for(let j=0;j<3;j++)z.click('prev');
  for(let j=-3;j<=3;j++){
    z.read(k,j);
    if(j<3)z.click('next');
  }
  z.click('zero');
  z.read(k,0);
}
z=controls.pencil;
for(let x=1;x<=9;x++){
  z.set('a',x);
  for(let y=1;y<=9;y++){
    z.set('b',y);
    z.read(x,y);
  }
}
z=controls.stack;
for(const free of [false,true]){
  z.set('apart',free);
  for(let x=1;x<10;x++){
    z.set('x',x);
    for(const u of (free?[1,2,3,4,5,6,7,8,9]:[x])){
      if(free)z.set('u',u);
      for(let s=0;s<2;s++){
        z.click(s?'0b':'0a');
        for(let r=0;r<2;r++){
          z.click(r?'1b':'1a');
          for(let c=0;c<2;c++){
            z.click(c?'2b':'2a');
            z.read(s,r,c,x,u,free);
          }
        }
      }
    }
  }
}
z=controls.average;
for(let x=1;x<10;x++){
  z.set('u', x);
  for(let h=.5;h<3;h+=.5){
    z.set('k',h);z.read(x,h);
  }
}
z=controls.corner;
for(let v=8;v<=18;v++){z.set('v',v);z.read(v)}
return record;
}"""


def check_outputs(results):
    counts = {k: 0 for k, _, _ in ACTIVITIES.values()}

    def num(x):
        return f"{float(x):.12g}"

    for key, ins, head, explain, labels, alt in results:
        assert alt and head and explain
        counts[key] += 1
        if key == "strips":
            kind, x, u = ins
            assert head.endswith(f"= ({x}, {u})")
            assert labels[:4] == ["A", str(x), "B", str(u)]
            assert ("right" in alt) == (kind == "turn")
        elif key == "train":
            f, r, opened, k = ins
            possible = [
                (u, v)
                for u in range(25)
                for v in range(25 - u)
                if opened or (u + v == f + r and (u - f) % k == 0)
            ]
            assert head.startswith(
                f"({f}, {r}) · {f + r} aboard · {len(possible)} possible pair"
            ), (ins, head)
            assert labels[-4:-2] == [str(f), str(r)]
            assert ("Open" in labels) == opened
        elif key == "paper":
            x, h, shaded = ins
            l, r = area(x, h)[1]
            assert head == f"Paper areas  {num(l)} + {num(r)} = {num(10 * h)} square units"
            assert labels[2:4] == ["Left " + num(l), "Right " + num(r)]
            if shaded:
                assert (
                    f"{num(h * x**2 / 2)} + {num(h * (10 - x) ** 2 / 2)} = {num(h * (x * x + (10 - x) ** 2) / 2)}."
                    in explain
                ), (ins, explain)
            else:
                assert ("dividing by zero" in explain) == (h == 0)
        elif key == "lines":
            kind, j = ins
            dx, dy, formula = {
                "up": (1, 2, "y = 2x"),
                "down": (1, -2, "y = 20 − 2x"),
                "horizontal": (1, 0, "y = 10"),
                "vertical": (0, 1, "x = 5"),
            }[kind]
            x = 5 + dx * j
            y = 10 + dy * j
            assert head == f"({x}, {y}) on {formula}"
            assert labels[1:3] == [str(x), str(y)]
        elif key == "pencil":
            a, b = ins
            assert ("single vertical crease" in head) == (a == b)
            assert labels[:4] == [str(v) for v in (a, 10 - a, 2 * b, 20 - 2 * b)]
            assert labels[-2].endswith(f" = {a * (20 - 2 * b)}") and labels[-1].endswith(
                f" = {(10 - a) * 2 * b}"
            )
        elif key == "stack":
            s, r, c, x, u, free = ins
            v = (area(x, 1), area(u, 2))[s][r][c]
            assert head.startswith(f"T[{s + 1},{r + 1},{c + 1}]") and head.endswith(f" = {v}")
            assert labels[2:6] == list(map(str, pieces(area(x, 1))))
            assert labels[-4:] == list(map(str, pieces(area(u, 2))))
            assert f"({x}, {2 * u})" in explain
            assert ("happen to agree" in explain) == (x == u and free)
        elif key == "average":
            x, h = ins
            expected = average(area(6, 1), area(x, Fraction(h)))
            generated = pieces(area((6 + x) / 2, (1 + h) / 2))
            assert labels[-8:] == [num(y) for y in (*expected, *generated)], (
                ins,
                labels,
                expected,
                generated,
            )
            assert ("One sheet" in head) == (expected == generated)
        elif key == "corner":
            v = ins[0]
            first, second = mystery(v)
            assert labels[1:5] == list(map(str, pieces(first)))
            assert labels[10:14] == list(map(str, pieces(second)))
            assert labels[5:9] == ["20", "18", "10", "12"]
            assert labels[14:18] == ["10", "18", "20", "12"]
            assert labels[-4:] == ["18", "12", "18", "12"]
            assert ("paper agrees" in explain) == (v == 12)
    assert all(counts.values())
    print(f"{len(results):,} live outputs agree with the Python arithmetic.", counts)


def screen(p, w, live=True):
    report = p.evaluate(r"""() => {
      const all=sel=>Array.from(document.querySelectorAll(sel));
      all('details').forEach(d=>d.open=true);
      const wide=all('body,main,section,summary,.bench,.instrument,.note,.rail,fieldset,.ribbon,button').filter(el=>
        el.clientWidth && el.scrollWidth-el.clientWidth>1.1).map(x=>[x.className,x.nodeName,x.scrollWidth,x.clientWidth]);
      const ill=all('svg text').filter(el=>{
        let box=el.getBoundingClientRect(),svg=el.closest('svg').getBoundingClientRect();
        return box.bottom>svg.bottom+3||box.top<svg.top-3||box.left<svg.left-1||box.right>svg.right+1;
      }).map(el=>[el.closest('figure,details')?.dataset.name || el.closest('details')?.dataset.key,el.textContent]);
      const ids=all('[id]').map(x=>x.id);
      const badlinks=all('a').filter(a=>!a.hash||!ids.includes(a.hash.slice(1))).map(a=>a.href);
      const unlabeled=all('svg').filter(el=>!el.getAttribute('aria-label'));
      const noInput=all('input').filter(el=>!el.labels?.length);
      return {wide,ill,badlinks,ids:ids.length,set:new Set(ids).size,
       view:innerWidth, body:document.body.scrollWidth, labels:unlabeled.length+noInput.length,
       figures:all('.drawing').length, panels:all('.instrument svg').length,
       clip:all('details').filter(el=>el.clientWidth>0).length};
    }""")
    assert report["view"] == w == report["body"], (w, report)
    assert not any(report[k] for k in ("wide", "badlinks", "ill", "labels")), (w, report)
    assert report["ids"] == report["set"] and report["figures"] == 30
    assert report["panels"] == report["clip"] == (8 if live else 0)


def keyboard_and_links(p):
    p.get_by_role("link", name="Explore").click()
    p.wait_for_function("location.hash==='#experiments'")
    p.locator('a[href="#try-paper"]').click()
    p.wait_for_function("document.getElementById('try-paper').open")
    field = p.locator("#try-paper input[name=x]")
    field.focus()
    field.press("ArrowRight")
    field.press("ArrowRight")
    assert "36 + 16 = 52" in p.locator("#try-paper .result").inner_text()
    assert "12 + 8 = 20" in p.locator("#try-paper .result").inner_text()
    p.get_by_role("link", name="Pencil key").click()
    p.wait_for_function("location.hash==='#p31'")
    p.locator("#p31 figure").last.locator("button").click()
    assert p.locator("dialog").is_visible()
    assert "vertical" in p.locator("#description").inner_text()
    p.keyboard.press("Escape")
    assert not p.locator("dialog").is_visible()
    p.locator("#p18 figure button").click()
    assert "two" in p.locator("#description").inner_text().lower()
    p.locator("dialog button").click()
    p.locator("#p27 .links a").last.click()
    p.wait_for_function("location.hash==='#p30'")
    assert p.locator("#p30").bounding_box()["y"] > p.locator(".ribbon").bounding_box()["height"]
    p.locator("#p30 .links a").first.click()
    p.wait_for_function("location.hash==='#p27'")
    assert not p.locator("dialog").is_visible()
    p.locator("#try-lines").evaluate("el=>{el.open=true}")
    p.locator("#try-lines [data-action=vertical]").click()
    assert p.locator("#try-lines ellipse").count() == 1
    assert p.locator("#try-lines ellipse").get_attribute("cy") == "68"
    p.locator("#try-lines [data-action=horizontal]").click()
    assert p.locator("#try-lines ellipse").get_attribute("cy") == "92"
    p.locator("#try-lines [data-action=up]").click()
    assert not p.locator("#try-lines ellipse").count()
    p.locator("#try-train").evaluate("el=>{el.open=true}")
    p.locator("#try-train [data-action=restore]").click()
    assert p.locator("#try-train circle").count() == 21
    p.locator("#try-train [data-action=door]").click()
    assert p.locator("#try-train circle").count() == 325
    for i in range(2):
        p.locator("#try-train [data-action=board]").click()
    p.locator("#try-train [data-action=door]").click()
    assert p.locator("#try-train circle").count() == 23


def check_browser():
    html = (OUT / (BOOK + ".html")).read_text(encoding="utf-8")
    chromium = os.getenv("CHROMIUM") or which("chromium") or which("chromium-browser")
    with sync_playwright() as pw:
        b = pw.chromium.launch(headless=True, executable_path=chromium)
        errors = []
        requests = []
        for i, (w, h, scheme, live) in enumerate(
            [
                (390, 830, "light", True),
                (320, 690, "dark", True),
                (736, 870, "light", True),
                (1344, 850, "dark", True),
                (320, 690, "light", False),
            ]
        ):
            p = b.new_page(
                viewport={"width": w, "height": h},
                is_mobile=w <= 480,
                has_touch=w <= 480,
                color_scheme=scheme,
                java_script_enabled=live,
                offline=True,
            )
            p.on("pageerror", lambda error: errors.append(str(error)))
            p.on("request", lambda req: requests.append(req.url))
            p.set_content(html)
            if not i:
                keyboard_and_links(p)
                print(
                    "Reader navigation, enlarged figures, keyboard, circle placement and train door transitions pass."
                )
            screen(p, w, live)
            if not i:
                check_outputs(p.evaluate(RUN))
                screen(p, w, live)
            p.close()
        assert not errors and not requests, (errors, requests)
        b.close()
        print(
            "Independent offline layout checks at 320, 390, 736 and 1344 px, including dark mode, plus a script-free pass."
        )


if __name__ == "__main__":
    check_browser()
