#!/bin/zsh
# 实测 GitHub 仓库数据：星数 / fork / 最近推送 / 许可 / 简介
# 用法：./fetch_repos.sh > ../assets/repos.raw.jsonl
set -u
REPOS=(
  # --- AI 生产系统 ---
  openclaw/openclaw
  langgenius/dify
  n8n-io/n8n
  browser-use/browser-use
  infiniflow/ragflow
  open-webui/open-webui
  comfyanonymous/ComfyUI
  harry0703/MoneyPrinterTurbo
  NanmiCoder/MediaCrawler
  dreammis/social-auto-upload
  cline/cline
  All-Hands-AI/OpenHands
  microsoft/playwright
  e2b-dev/awesome-ai-agents
  openai/whisper
  SYSTRAN/faster-whisper
  tesseract-ocr/tesseract
  # --- 独立开发者 / 获客 ---
  weijunext/indie-hacker-tools
  naxiaoduo/1000UserGuide
  sansan0/TrendRadar
  huginn/huginn
  umami-software/umami
  # --- 接单与经营（预约/客服/收款/电商/账本） ---
  calcom/cal.com
  chatwoot/chatwoot
  invoiceninja/invoiceninja
  odoo/odoo
  frappe/erpnext
  medusajs/medusa
  akaunting/akaunting
  firefly-iii/firefly-iii
  actualbudget/actual
  metabase/metabase
  inventree/InvenTree
  hay-kot/homebox
  monicahq/monica
  # --- 内容与知识产品 ---
  TryGhost/Ghost
  strapi/strapi
  outline/outline
  apache/answer
  PlayEdu/PlayEdu
  roncoo/roncoo-education
  moodle/moodle
  facebook/docusaurus
  docsifyjs/docsify
  logseq/logseq
  jupyter-book/jupyter-book
  # --- 设计 / 视觉 / 素材 ---
  penpot/penpot
  blender/blender
  FreeCAD/FreeCAD
  openscad/openscad
  inkscape/inkscape
  KDE/kdenlive
  FFmpeg/FFmpeg
  airbnb/lottie-web
  fabricjs/fabric.js
  photoprism/photoprism
  immich-app/immich
  # --- 求职（你自己的主战场） ---
  AmruthPillai/Reactive-Resume
  srbhr/Resume-Matcher
  xitanggg/open-resume
  # --- 生活服务 / 健康 / 习惯 ---
  mealie-recipes/mealie
  grocy/grocy
  wger-project/wger
  HabitRPG/habitica
  iSoron/uhabits
  # --- 本地地图 / 出行 ---
  Leaflet/Leaflet
  maplibre/maplibre-gl-js
  GIScience/openrouteservice
  opentripplanner/OpenTripPlanner
  # --- 适老化 / 情绪 / 直播 ---
  wechat-miniprogram/miniprogram-elder-transform
  gemgin/AmblyopiaTool
  a11yproject/a11yproject.com
  Open-LLM-VTuber/Open-LLM-VTuber
  xfgryujk/blivedm
  meditohq/medito-app
  remvze/moodist
  jrnl-org/jrnl
  # --- 运维（兼职网管一类） ---
  zabbix/zabbix
  netdata/netdata
  grafana/grafana
  ansible/ansible
  getsentry/sentry
  # --- 影音/内容生产 ---
  obsproject/obs-studio
)
for r in "${REPOS[@]}"; do
  out=$(gh api "repos/$r" --jq '{repo: .full_name, stars: .stargazers_count, forks: .forks_count, pushed: .pushed_at, license: (.license.spdx_id // "NONE"), desc: .description, lang: .language, archived: .archived}' 2>/dev/null)
  if [[ -z "$out" ]]; then
    echo "{\"repo\":\"$r\",\"error\":\"fetch_failed\"}"
  else
    echo "$out"
  fi
  sleep 0.12
done
