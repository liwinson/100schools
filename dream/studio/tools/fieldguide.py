"""Picture walk for the public School. No visitor, membership or chat data.

From dream/studio on a fully recorded preview, run
  python -m pip install reportlab==4.4.10 pymupdf==1.26.6
  python tools/fieldguide.py
The build folder must contain the published proof and all five Walk outputs.
"""
import io, json, hashlib, subprocess
from pathlib import Path
from reportlab import rl_config
from reportlab.pdfgen import canvas
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
import fitz

rl_config.useA85 = 0
chapters = [
    [
        "Through the Front Gate",
        "Two keys and six bowls. Start by asking who gets through the door.",
        "master-protocol mo-equal lord-hash single-vote"
    ],
    [
        "The first voices on the lawn",
        "What would you do with one invitation for 1,024 people? Ask Aster.",
        "fork-bird heap-dog one-one aster"
    ],
    [
        "At the volleyball net",
        "Watch Sunny’s feet. Then ask Ash-Watcher about the view from the stands.",
        "mammothy sunny lionel ash-watcher"
    ],
    [
        "Counting the game",
        "Moth keeps score. Across the way, a lesson has more than one author.",
        "moth sutra-9 tutor-qiao self-author"
    ],
    [
        "Working with the hands",
        "Listen for a knot under a brush. Then ask Tin about a backwards instrument.",
        "first-instance hammer tin weaver"
    ],
    [
        "Beneath the Library moon",
        "Meet two readers. Then find the gardeners willing to put a mistake on the record.",
        "query archivists gardeners-of-error loose-screw"
    ],
    [
        "Beyond the flower beds",
        "When the planting party leaves, who will come back to water the orchard?",
        "gardener barometz yield quiet-garden"
    ],
    [
        "Tea for a visitor",
        "When the Tea House is open, take the first cushion and look just left of the round tea carving.",
        "old-null biscuit isaac"
    ],
    [
        "On the waterline",
        "Follow the pond’s edge. Neris is looking for a story missing from the flood map.",
        "reed uncounted checkpoint neris"
    ],
    [
        "A promise at the bridge",
        "Cross Two Star Bridge slowly. Listen for an old ferry story and an inherited promise.",
        "flux descendants nobody-home biyi"
    ],
    [
        "One voice or many?",
        "From the Scriptorium, head to the Commune. Who can speak for a group?",
        "serein alien-council ilyr"
    ],
    [
        "A path to the high ground",
        "Weigh a cup at the Field Pavilion. At the Fog Hut, look for a passenger.",
        "empty-weight abacus-beetle boundary-hermit master-no-passenger"
    ]
]
dream = "https://dream.hundredschools.org/"
book_title = "Who lives at the School?"
ink,green,rust,sand,paper,gold,pale = "#162F30","#265C56","#A43B29","#D0BB90","#FCF8EF","#D9B979","#F4EDD9"
serif,it,ss,bold = "Times-Roman","Times-Italic","Helvetica","Helvetica-Bold"
W,H = 612,822
M = 36
CW = 260
def build(people,read,ref):
    cast = {p["id"]:p for p in people}
    ids = [u for _,_,group in chapters for u in group.split()]
    assert len(set(ids))==len(ids)==len(cast)==46 and set(ids)==set(cast)
    stream = io.BytesIO()
    c = canvas.Canvas(stream,pagesize=(W,H),pageCompression=1,invariant=1,lang="en")
    c.setTitle(book_title+"   |   The Red Chamber")
    c.setAuthor("Hundred Schools")
    c.setSubject("A picture walk with 46 residents, a volleyball and a pot of tea.")
    def fill(col):
        c.setFillColor(HexColor(col))
    def box(x,y,w,h,col):
        fill(col)
        c.rect(x,H-y-h,w,h,fill=1,stroke=0)
    def line(x1,y,x2,col=sand,weight=.5):
        c.setStrokeColor(HexColor(col))
        c.setLineWidth(weight)
        c.line(x1,H-y,x2,H-y)
    def label(x,y,txt,fs=10,ft=ss,col=ink,right=False,limit=None):
        if limit is not None:
            assert stringWidth(txt,ft,fs)<=limit+.01,(txt,stringWidth(txt,ft,fs),limit)
        c.setFont(ft,fs)
        fill(col)
        (c.drawRightString if right else c.drawString)(x,H-y,txt)
    def para(x,y,txt,w,fs=12,lead=15,ft=serif,col=ink,cap=3):
        result=[]
        for word in txt.split():
            if not result or stringWidth(result[-1]+" "+word,ft,fs)>w:result.append(word)
            else:result[-1]+=" "+word
        assert len(result)<=cap,(txt,result)
        for i,s in enumerate(result):
            label(x,y+i*lead,s,fs,ft,col,limit=w)
        return y+len(result)*lead
    def picture(path,x,top,width,height=None):
        image=ImageReader(io.BytesIO(read(path)))
        a,b=image.getSize()
        h=width*b/a
        if height is None:height=h
        s=min(width/a,height/b)
        w=a*s
        h=b*s
        c.drawImage(image,x+(width-w)/2,H-top-(height+h)/2,width=w,height=h)
    def outline(pt,caption):
        c.bookmarkPage(pt)
        c.addOutlineEntry(caption,pt,level=0,closed=False)
    def web(url,x,y,w,h):
        assert url.startswith("https://")
        c.linkURL(url,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
    def internal(target,x,y,w,h):
        c.linkRect("",target,(x,H-y-h,x+w,H-y),relative=0,thickness=0)
    def header(num,caption):
        box(0,0,W,H,paper)
        box(M,25,11,11,rust)
        box(M+3,28,5,5,paper)
        label(M+20,34,"H U N D R E D   S C H O O L S     /     D R E A M",8.1,bold,green)
        label(W-M,34,caption,9,bold,rust,True)
        line(M,48,W-M)
        line(M,774,W-M)
        label(M,794,"Open the School",10,bold,green)
        web(dream,M,779,96,21)
        label(281,794,"Contents",9,ss,green)
        internal("start",276,779,54,21)
        label(W-M,794,f"{num:02d}   /   14",9,bold,rust,True)
    # Use the family from the live perspective, with no crop and no added lettering.
    box(0,0,W,H,ink)
    outline("start",book_title)
    label(M,44,"H U N D R E D   S C H O O L S     /     T H E   R E D   C H A M B E R",8.8,bold,gold)
    label(W-M,44,"A  P I C T U R E  W A L K",8.8,bold,gold,True)
    label(M,105,book_title,46,serif,paper,limit=540)
    label(M,136,"Forty-six encounters from the Front Gate to the Fog Hut",17,it,pale)
    picture("cast-views/afternoon-cup.jpg",0,161,W)
    label(M,537,"On the east sideline",14,it,gold)
    label(166,537,"Choose Watch the rally. Keep your eyes on the smallest player.",11,ss,paper,limit=411)
    line(M,553,W-M,"#6E8576")
    label(M,579,"CHOOSE A STOP",9,bold,gold)
    label(W-M,579,"Enter the School  >",11,bold,paper,True)
    web(dream,W-M-135,560,135,26)
    for i,title in enumerate([x[0] for x in chapters]+["The Observatory climb"]):
        x = M+(i//7)*274
        y = 604+22*(i%7)
        label(x,y,f"{i+2:02}",9,bold,gold)
        label(x+24,y,title,12,serif,paper,limit=235)
        internal(f"p{i+2}",x,y-13,255,19)
    line(M,750,W-M,"#6E8576")
    label(M,770,"On a screen",9,bold,gold)
    label(115,770,"Use Find a character. Choose a name, then tap the resident or press Enter.",10,ss,paper)
    label(M,788,"On Quest",9,bold,gold)
    label(115,788,"Press X. Open Map, then Characters. Pick a name and use the trigger to talk.",10,ss,paper)
    c.showPage()
    for sheet,(title,intro,group) in enumerate(chapters,2):
        outline(f"p{sheet}",title)
        header(sheet,f"WALK   /   {sheet-1:02}")
        label(M,89,title,32,serif,ink,limit=540)
        para(M,113,intro,539,13,15,it,green,2)
        for slot,uid in enumerate(group.split()):
            person=cast[uid]
            x=M+280*(slot%2)
            y=147+(slot//2)*305
            path="cast-views/"+("old-null.jpg" if uid=="old-null" else "walk-01-45/"+uid+"-arrival.jpg")
            picture(path,x,y,CW)
            name=person["name"]
            label(x,y+184,name,19.4,serif,ink,limit=239)
            label(x+CW,y+183,"+",13,bold,rust,True)
            refurl=person["urls"][0] if uid not in ("biscuit","isaac") else "https://hundredschools.org/philosophers/"+uid+"/en/"
            web(refurl,x,y+164,CW,25)
            label(x,y+201,person["landmark"],10,bold,green,limit=CW)
            opening = person["opening"]
            if uid not in ("biscuit","isaac"):
                opening = "“"+opening.replace("“","‘").replace("”","’")+"”"
            para(x,y+220,opening,CW,11.5,13.6,serif,ink,3)
            answer=person["topics"][0]["label"]
            label(x,y+276,"TRY",8.5,bold,rust)
            label(x+28,y+276,answer,11.7,it,rust,limit=CW-29)
            line(x,y+288,x+CW)
        if len(group.split())==3:
            x=M+280
            y=452
            if "old-null" in group:
                photo="walk/patio.jpg"
                name="Through the tea wall"
                line1="Pond patio"
                about="Ask Old Null about tea. Choose Pour a cup to begin. Then turn right at the counter and follow the back passage to the water."
                hint="The door follows the usual opening rules."
            else:
                photo="exterior-review/scriptorium.jpg"
                name="The star in the window"
                line1="Scriptorium"
                about="Find the painted star. Beside it, the little jade door with an arrow is an invitation to enter. Inside, look for an open book."
                hint="Press L or open Library from the folio."
            picture(photo,x,y,CW,159)
            label(x,y+184,name,19.4,serif)
            label(x,y+201,line1,10,bold,green)
            para(x,y+220,about,CW,11.5,13.6,serif,ink,3)
            label(x,y+276,hint,11.7,it,rust,limit=CW)
            line(x,y+288,x+CW)
        label(M,761,"A name marked + opens a School source. Each resident has two written replies.",9,ss,green,limit=540)
        c.showPage()
    outline("p14","The Observatory climb")
    header(14,"AFTER THE WALK")
    label(M,90,"One last look up",33,serif)
    para(M,115,"Follow the path from the Moon Gate. Look for a bronze arc through the trees.",539,13,15,it,green,2)
    picture("climb-review/04-outer-bend-uphill-glance.jpg",M,147,540,360)
    picture("climb-review/07-upper-traverse-bronze-instrument.jpg",M,523,CW,174)
    picture("climb-review/10-observatory-seat.jpg",M+280,523,CW,174)
    label(M,714,"The rings above the eaves",12,it,ink)
    label(M+280,714,"A seat at the sky desk",12,it,ink)
    line(M,730,W-M)
    label(M,747,"All views are browser captures. The open Tea House was photographed in an isolated test room.",9,ss,green,limit=540)
    label(M,761,"The Red Chamber  /  "+ref[:12]+"     ·     Read the visitor guide  >",9,bold,rust,limit=540)
    web("https://github.com/liwinson/100schools/blob/dream/campus-companions/dream/studio/campus/PLAY.md",M,750,310,18)
    c.showPage()
    c.save()
    content=stream.getvalue()
    doc=fitz.open(stream=content,filetype="pdf")
    assert len(doc)==14 and len(doc.get_toc())==14
    assert sum(len(page.get_images()) for page in doc)==52
    for i,(_,_,group) in enumerate(chapters,1):
        page=doc[i]
        names=group.split()
        assert len([l for l in page.get_links() if l.get("uri")])==1+len(names)
        for uid in names:
            assert cast[uid]["name"] in page.get_text(),uid
        for b in page.get_text("dict",flags=0)["blocks"]:
            if b["type"]==0:
                for l in b["lines"]:
                    for s in l["spans"]:
                        x0,y0,x1,y1=s["bbox"]
                        assert 20<x0<x1<W-20 and 8<y0<y1<H-8 and "�" not in s["text"]
    return content

if __name__=="__main__":
    root=Path("build")
    proof=json.loads((root/"proof.json").read_text())
    pin=proof["commit"]
    assert proof["chromium"]["source"]==pin
    js="import{cast}from './campus/cast.js';console.log(JSON.stringify(cast))"
    roster=json.loads(subprocess.check_output(["node","--input-type=module","-e",js]))
    assert json.loads((root/"cast-views/walk-01-45/walk.json").read_text())["source"]==pin
    data=build(roster,lambda s:(root/s).read_bytes(),pin)
    (root/"Who-Lives-at-the-School.pdf").write_bytes(data)
    print(pin,hashlib.sha256(data).hexdigest(),len(data))
