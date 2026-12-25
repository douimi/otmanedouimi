#!/bin/sh
# Construit le site et publie dist/ sur la branche gh-pages (lancer depuis la racine, dans Git Bash)
set -e
npm run build
git fetch -q origin gh-pages
export GIT_INDEX_FILE="$(pwd)/.git/index-pages"
git -c core.autocrlf=false --work-tree=dist read-tree --empty
git -c core.autocrlf=false --work-tree=dist add -A -f .
C=$(git commit-tree "$(git write-tree)" -p FETCH_HEAD -m "Mise en ligne")
git push -q origin "$C:refs/heads/gh-pages"
echo "publie $C"
