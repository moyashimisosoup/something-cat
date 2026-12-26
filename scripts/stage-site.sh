#!/usr/bin/env bash
set -euo pipefail
mkdir -p _site/assets _site/vendor _site/evaluation/motion-lab _site/data/candidates _site/data/anecdotes
cp index.html style.css home.js environment.js pose.js body-motion.js motion-director.js invitation.js next-visit.js presence.js guide.js trivia.js measures.js kid-notes.js wonders.js today.js requests.js lookup-data.js knowledge-data.js daily-topic.js world.js waka-catalog.js waka-credits.txt reading.js reading-data.js cat.js _site/
# Shared reference materials (owner decision 2026-12-20): cited sources, original summaries.
cp data/lookup-notes.json _site/data/
cp data/candidates/words.json data/candidates/organisms.json data/candidates/calendar.json _site/data/candidates/
cp evaluation/lookup/waka-gloss-drafts.json evaluation/lookup/waka-existing-review.json _site/data/
cp assets/cat.webp assets/cat-rear.webp _site/assets/
# App icon, drawn from assets/cat.webp (owner picked plan A on 2026-12-26).
cp assets/icon-32.png assets/icon-180.png assets/icon-192.png assets/icon-512.png assets/icon-maskable-512.png _site/assets/
# Part of the owner's own iPhone screen, for the home screen instructions (2026-12-26).
cp assets/home-ios.webp assets/home-ios-large.webp assets/home-share.webp assets/home-share-large.webp assets/home-share-icon.webp assets/home-more.webp _site/assets/
cp manifest.webmanifest _site/
# The page itself, for link previews on other sites (2026-12-26).
cp assets/share.png _site/assets/
mkdir -p _site/assets/fonts
cp assets/fonts/DotGothic16-Regular.ttf assets/fonts/OFL.txt _site/assets/fonts/
cp evaluation/motion-lab/motion-core.js evaluation/motion-lab/tail-layer.js _site/evaluation/motion-lab/
cp evaluation/motion-lab/node_modules/pixi.js/dist/pixi.min.js _site/vendor/
cp evaluation/motion-lab/node_modules/pixi.js/LICENSE _site/vendor/PIXI-LICENSE.txt
cp usage-config.js usage.js about-usage.html stats.html stats.css stats.js _site/
touch _site/.nojekyll
printf '{"commit":"%s"}\n' "${GITHUB_SHA:-development}" > _site/version.json
