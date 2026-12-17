#!/bin/bash
# Web previews (.webp 1200 and 600 px wide) and HD downloads from out/kit, run after kit.py and timeline.py
cd "$(dirname "$0")/out/kit" && O=../../../../public/maps/kit
for l in hi en; do
  for n in outline districts-blank districts rivers-blank rivers; do
    convert $n-$l.png -colors 128 -define png:compression-level=9 $O/uttarakhand-$n-$l.png
  done
  for n in river timeline; do s=uttarakhand-river-map; [ $n = timeline ] && s=uttarakhand-history-timeline; convert $n-$l.png -quality 88 $O/$s-$l.jpg; done
  for n in outline districts-blank districts rivers-blank rivers river timeline; do
    s=uttarakhand-$n; [ $n = river ] && s=uttarakhand-river-map; [ $n = timeline ] && s=uttarakhand-history-timeline
    convert $n-$l.png -resize 1200x -quality 84 $O/$s-$l.webp; convert $n-$l.png -resize 600x -quality 80 $O/$s-$l-800.webp
  done
done
