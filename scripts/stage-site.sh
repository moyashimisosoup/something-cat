#!/usr/bin/env bash
set -euo pipefail
mkdir -p _site/assets _site/vendor _site/evaluation/motion-lab
cp index.html style.css environment.js pose.js body-motion.js motion-director.js daily-topic.js world.js waka-catalog.js waka-credits.txt cat.js _site/
cp assets/cat.webp assets/cat-rear.webp _site/assets/
mkdir -p _site/assets/fonts
cp assets/fonts/DotGothic16-Regular.ttf assets/fonts/OFL.txt _site/assets/fonts/
cp evaluation/motion-lab/motion-core.js evaluation/motion-lab/tail-layer.js _site/evaluation/motion-lab/
cp evaluation/motion-lab/node_modules/pixi.js/dist/pixi.min.js _site/vendor/
cp evaluation/motion-lab/node_modules/pixi.js/LICENSE _site/vendor/PIXI-LICENSE.txt
touch _site/.nojekyll
printf '{"commit":"%s"}\n' "${GITHUB_SHA:-development}" > _site/version.json
