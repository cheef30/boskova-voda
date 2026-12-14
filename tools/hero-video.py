"""Seče dron kadrove iz 4K snimka, usporava, spaja pretapanjem; dve verzije (široka i uspravna)."""
import subprocess, sys

SRC = sys.argv[1]
OUTDIR = sys.argv[2]
# (početak, kraj) u sekundama, samo dron kadrovi
SEGS = [(0.05, 1.07), (2.40, 3.00), (5.73, 6.40), (7.00, 7.60), (7.66, 8.15)]
SLOW = 3.2
FADE = 0.8

VARIANTS = {
    # ime: (crop, scale, crf, maxrate)
    'hero-wide': ('crop=3840:1480:0:0', 'scale=2400:-2:flags=lanczos', 22, '7M'),
    'hero-tall': ('crop=1200:1480:1320:0', 'scale=720:-2:flags=lanczos', 23, '2M'),
}

for name, (crop, scale, crf, maxrate) in VARIANTS.items():
    parts = []
    durs = []
    for i, (a, b) in enumerate(SEGS):
        parts.append(
            f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS,{crop},{scale},'
            f'eq=saturation=0.88:contrast=1.03,colorbalance=rm=-0.03:bm=0.02,'
            f'setpts={SLOW}*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,'
            f'unsharp=5:5:0.3:5:5:0,format=yuv420p,settb=1/30[s{i}]')
        durs.append((b - a) * SLOW)
    # pretapanje
    chain = []
    prev = 's0'
    offset = 0.0
    for i in range(1, len(SEGS)):
        offset += durs[i - 1] - FADE
        out = f'x{i}'
        chain.append(f'[{prev}][s{i}]xfade=transition=fade:duration={FADE}:offset={offset:.3f}[{out}]')
        prev = out
    fc = ';'.join(parts + chain)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-filter_complex', fc, '-map', f'[{prev}]', '-an',
           '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-maxrate', maxrate, '-bufsize', '12M',
           '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{OUTDIR}/{name}.mp4']
    subprocess.run(cmd, check=True)
    print(name, 'ok', round(sum(durs) - FADE * (len(SEGS) - 1), 1), 's')
