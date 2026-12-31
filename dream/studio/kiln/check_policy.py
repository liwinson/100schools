"""No rendering, network or paid calls. Exercise both entry points before any I/O."""
import contextlib, io, runpy, sys, unittest
from pathlib import Path
from types import ModuleType
from unittest.mock import patch
from render_policy import cpu_window,check_decision,gpu_permission,still
from tempfile import TemporaryDirectory
from hashlib import sha256
import json,os

class Delivery(unittest.TestCase):
    def test_edit(self):
        for frames, fps in ((240,24), (300,30), (299,'30000/1001')):
            self.assertEqual(len(cpu_window(frames,fps,0,frames)),frames)
            for first, stop in ((0,frames+1), (0,2), (frames-1,frames+1)):
                with self.assertRaisesRegex(ValueError,'Higgsfield'):
                    cpu_window(frames+1,fps,first,stop)
        self.assertEqual(list(cpu_window(1164,24,90,91)),[90])
        for args in ((0,24,0,1),(1,None,0,1),(None,24,0,1),(12,0,0,1),
                     (4,24,0,5),(10,'1/0',1,2),(24,24,1,1),(24,24,-1,1)):
            with self.assertRaises(ValueError):cpu_window(*args)

    def test_decisions(self):
        with TemporaryDirectory() as d:
            path=Path(d)
            job=sha256(b'test fixture').hexdigest()
            (path/'CHECKSUMS.txt').write_bytes(b'test fixture')
            with patch.dict(os.environ,{'DREAM_GPU_ROUTE':'colab'}):
                with self.assertRaises(ValueError):gpu_permission(path,'proof')
                with self.assertRaises(ValueError):still(path,90,640,5)
                entry=dict(approved=True,decision='unit test only',limit='zero spend',job=job,route='colab',scope='proof')
                (path/'approval.json').write_text(json.dumps(entry))
                gpu_permission(path,'proof')
                with self.assertRaises(ValueError):gpu_permission(path,'full')
                for k,v in [('route','higgsfield'),('job','other'),('approved',False),('limit',''),('decision','pending')]:
                    with self.assertRaises(ValueError):check_decision({**entry,k:v},'colab','proof',job)
                check_decision({**entry,'scope':'proof+full'},'colab','full',job)
                (path/'CHECKSUMS.txt').write_bytes(b'changed')
                with self.assertRaises(ValueError):gpu_permission(path,'proof')

    def test_both_cli_guards(self):
        maths=ModuleType('mathutils')
        maths.Vector=maths.Matrix=maths.Euler=object
        with patch.dict(sys.modules,{'mathutils':maths,'bpy':ModuleType('bpy')}):
            for name in ('camera.py','crossing.py'):
                base=[name] if name=='camera.py' else ['blender','--']
                cases=['--stop 1164','--first 723 --stop 725','--first 90 --stop 91']
                if name=='crossing.py':cases+=['--frames 1 2','--frames','--frames 1 --stop 20']
                for case in cases:
                    with self.subTest(name=name,case=case),patch.object(sys,'argv',base+case.split()), \
                         contextlib.redirect_stderr(io.StringIO()) as err, self.assertRaises(SystemExit) as e:
                        runpy.run_path(str(Path(__file__).with_name(name)),run_name='__main__')
                    self.assertEqual(e.exception.code,2)
                    if case.endswith('91'):self.assertIn('Winson',err.getvalue())
                    elif '--frames' not in case:self.assertIn('Higgsfield',err.getvalue())

if __name__=='__main__':unittest.main()
