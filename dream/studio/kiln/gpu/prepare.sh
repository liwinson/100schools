#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
python3 -B render_policy.py proof
date +%s.%N
sha256sum -c CHECKSUMS.txt
nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader
echo "CPU cores available $(nproc)"
df -h .
export PYTHONPATH="$PWD/python"
export PATH="$PWD/tools:$PATH"
mkdir -p tools
if ! python3 -c 'from PIL import Image,ImageFont; import numpy,OpenEXR,fontTools; assert hasattr(OpenEXR,"File") and hasattr(Image,"Resampling")' 2>/dev/null;then
  python3 -m pip install --no-cache-dir --disable-pip-version-check -q --target="$PWD/python" 'numpy>=1.26,<3' 'pillow>=10' 'fonttools>=4' 'OpenEXR>=3.3,<4'
fi
python3 -c 'import numpy,PIL,OpenEXR; print(numpy.__version__,PIL.__version__,OpenEXR.__version__)'
for b in ffmpeg ffprobe;do
 command -v "$b"
done
if [ -n "${BLENDER:-}" ];then printf 'BLENDER=%q\n' "$BLENDER" >tool.env
elif command -v blender >/dev/null;then printf 'BLENDER=%q\n' "$(command -v blender)" > tool.env
else
  b="$(find /opt /usr/local -type f -name blender -executable -print -quit 2>/dev/null||true)"
  if [ -z "$b" ];then echo 'Set BLENDER to an existing Blender executable';exit 3;fi
  printf 'BLENDER=%q\n' "$b" > tool.env
fi
source tool.env; export BLENDER
echo "Starting proof $(date +%s.%N)"
bash run.sh proof
