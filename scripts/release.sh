#!/usr/bin/env bash
# 운영 배포: main을 푸시하고 오늘 날짜 태그 (v2026.12.03)를 푸시 (ICE와 같은 날짜 태그)
# 태그가 푸시되면 GitHub Actions (deploy.yml)가 테스트·빌드 후 docs.ice-forensic.com에 배포
#
# 같은 날 다시 배포하면 오늘 태그를 새 커밋으로 옮겨 다시 배포 (버전 이름은 항상 날짜 하나)
# 가장 최근 태그를 덮어쓰려면 npm run release -- last, 특정 태그면 npm run release -- v2026.12.02
# 배포만 실패했다면 새 태그를 만들지 말고 실패한 Actions 실행을 다시 돌리면 됨 (gh run rerun)
set -euo pipefail

# 옵션 확인 (없음 · last · vYYYY.MM.DD)
case "${1:-}" in
  "" | last | v[0-9][0-9][0-9][0-9].[0-9][0-9].[0-9][0-9]) ;;
  *)
    echo "사용법: npm run release [-- last | -- v2026.12.01]"
    exit 1
    ;;
esac

branch=$(git branch --show-current)
if [ "$branch" != "main" ]; then
  echo "main 브랜치에서 실행하세요 (현재: $branch)"
  exit 1
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "커밋하지 않은 변경이 있습니다. 먼저 커밋하세요."
  exit 1
fi

# 다른 곳에서 만들거나 옮긴 태그까지 알 수 있도록 원격 정보를 먼저 받음
git fetch origin --tags --force
if ! git merge-base --is-ancestor origin/main main; then
  echo "원격 main에 로컬에 없는 커밋이 있습니다. 먼저 git pull 하세요."
  exit 1
fi

last=$(git tag --list 'v*' --sort=-creatordate | head -1)
if [ -n "$last" ] && git merge-base --is-ancestor main "$last"; then
  echo "지난 배포($last) 이후 새 커밋이 없습니다."
  echo "배포가 실패해서 다시 돌리려면: gh run rerun --failed \$(gh run list --workflow deploy.yml --limit 1 --json databaseId --jq '.[0].databaseId')"
  exit 0
fi

# 태그: 기본은 오늘 날짜, `last`면 가장 최근 태그를 새 커밋으로 옮겨 덮어씀, vYYYY.MM.DD를 주면 그 태그로
case "${1:-}" in
  "") tag="v$(date +%Y.%m.%d)" ;;
  last)
    [ -n "$last" ] || { echo "덮어쓸 태그가 없습니다."; exit 1; }
    tag="$last"
    ;;
  v[0-9][0-9][0-9][0-9].[0-9][0-9].[0-9][0-9]) tag="$1" ;;
  *)
    echo "사용법: npm run release [-- last | -- v2026.12.01]"
    exit 1
    ;;
esac
old=$(git rev-parse -q --verify "refs/tags/$tag^{commit}" || true)

echo "배포 전에 테스트·빌드를 실행합니다 (깨진 링크가 있으면 빌드가 실패)."
npm test --silent >/dev/null
npm run build --silent >/dev/null

echo
echo "main을 $tag 태그로 배포합니다."
[ -n "$old" ] && echo "이미 ${tag} 태그가 있습니다. 태그를 새 커밋으로 옮겨 덮어씁니다."
[ -n "$last" ] && echo "지난 배포: $last"
read -r -p "계속할까요? [y/N] " answer
[ "$answer" = "y" ] || { echo "취소했습니다."; exit 0; }

git push origin main
git tag -f "$tag" >/dev/null
if ! git push -f origin "$tag"; then
  # 푸시하지 못한 태그가 원격과 다르게 남지 않도록 되돌림
  if [ -n "$old" ]; then
    git tag -f "$tag" "$old" >/dev/null
  else
    git tag -d "$tag" >/dev/null
  fi
  echo "태그를 푸시하지 못했습니다. 다시 실행하세요."
  exit 1
fi

echo
echo "배포를 시작했습니다 ($tag)."
echo "진행 상황: https://github.com/ParkJeongKyun/ICE-DOCS/actions"
echo "터미널에서 보기: gh run watch"
