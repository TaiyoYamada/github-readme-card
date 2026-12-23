import { DEFAULT_RADIUS, DEFAULT_THEME, PRESETS } from './lib/card/themes.js';
import { CARD } from './lib/card/tokens.js';

const icons = {
  reset: '<path d="M3 4v6h6M4 10a8.5 8.5 0 1 1 .5 6"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2"/>',
  moon: '<path d="M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5"/>',
  close: '<path d="M6 6l12 12M6 18 18 6"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  palette:
    '<path d="M12 3a9 9 0 1 0 0 18c4 0-1-6 4-6h2c5 0 4-12-6-12Z"/><path stroke-width="3" d="M7 13h0m2-5h0m5-1h0m3 4h0"/>',
  settings:
    '<path d="M3 7h3m6 0h9M3 17h9m6 0h3"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
};

function icon(name: keyof typeof icons): string {
  return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

const themes = Object.entries(PRESETS)
  .map(([name, colors]) => {
    const levels = [1, 0.25, 0.65, 0.2, 1, 0.4, 0.85, 0.2, 0.6, 1, 0.2, 0.5];
    const cells = levels
      .map(
        (opacity, i) =>
          `<rect x="${42 + (i % 4) * 7}" y="${12 + Math.floor(i / 4) * 7}" width="5" height="5" rx="1" opacity="${opacity}"/>`,
      )
      .join('');
    return `<label class="theme">
      <input type="radio" name="theme" value="${name}" ${name === DEFAULT_THEME ? 'checked' : ''}>
      <span class="sample" style="background:linear-gradient(125deg,${colors.bgFrom} 30%,${colors.accent}44),${colors.bgTo}">
        <svg aria-hidden="true" viewBox="0 0 80 44" fill="${colors.accent}">
          <rect x="10" y="12" width="23" height="4" rx="2" fill="${colors.title}"/>
          <path d="M11 22h15m-15 7h19" stroke="${colors.text}" stroke-width="3" stroke-linecap="round"/>
          ${cells}
        </svg>
        ${icon('check')}
      </span>
      ${name[0]?.toUpperCase()}${name.slice(1)}
    </label>`;
  })
  .join('');

const colorFields = [
  ['bg_color', 'bgFrom', '背景'],
  ['title_color', 'title', 'タイトル'],
  ['text_color', 'text', 'テキスト'],
  ['accent_color', 'accent', 'アクセント'],
  ['border_color', 'border', '枠線'],
] as const;

const colors = colorFields
  .map(
    ([param, key, label]) => `
  <div class="color" data-key="${key}">
    <label><input type="color" name="${param}" value="${PRESETS[DEFAULT_THEME][key]}"><i></i>${label}</label>
    <input class="hex" type="text" aria-label="${label}のカラーコード" spellcheck="false"
      maxlength="7" pattern="#?[a-fA-F0-9]{6}" title="6桁のカラーコードを入力してください">
    <button type="button" aria-label="${label}をテーマの色に戻す" title="テーマの色に戻す" disabled>${icon('reset')}</button>
  </div>`,
  )
  .join('');

// カードの左右にだけ波の輪郭が見えるよう、中央で線を透過させる。
const waves = Array.from(
  { length: 32 },
  (_, i) =>
    `<path d="M-20 ${46 + i * 9} C135 ${210 + i * 6} 185 ${-42 + i * 13} 505 210 S903 ${-76 + i * 12} 1070 ${84 + i * 6}"/>`,
).join('');

export const playgroundHtml = /* html */ `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<title>GitHub README Card · playground</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root {
    color-scheme: dark;
    --page: #0a0c12;
    --panel: #12151e;
    --edge: #282d3a;
    --text: #f2f4fb;
    --muted: #a6aec1;
    --accent: #b7a4ff;
    --ink: #19132e;
    --mono: 'SF Mono', Menlo, Consolas, monospace;
  }
  * { box-sizing: border-box }
  body {
    margin: 0;
    background: var(--page);
    color: var(--text);
    font: 14px/1.5 -apple-system, BlinkMacSystemFont, "Helvetica Neue", "Hiragino Sans", sans-serif;
  }
  main { width: min(1064px, 94%); margin: auto; padding: 30px 0 56px }
  h1, h2, p { margin: 0 }
  header, h1, h2, button, .toolbar, .group, .line, .color, .color label, .actions, .switch {
    display: flex; align-items: center; gap: 10px;
  }
  header, .toolbar, .line, .switch { justify-content: space-between }
  header { margin-bottom: 24px }
  h1 { font-size: 22px; letter-spacing: -.7px; font-weight: 650 }
  h2 { font-size: 15px; font-weight: 600; letter-spacing: .03em; margin-bottom: 18px }
  h2 svg { color: var(--accent); width: 20px; height: 20px }
  button, label, input { cursor: pointer }
  button, input { font: inherit; margin: 0 }
  button {
    border: 1px solid transparent; border-radius: 9px; justify-content: center;
    background: transparent; color: var(--muted); font-size: 13px; font-weight: 550;
    min-height: 40px; padding: 0 13px; gap: 7px; transition: background .16s, color .16s;
  }
  button:hover { color: white; background: #ffffff10 }
  button:active { opacity: .8 }
  button:focus-visible, input:focus-visible, label:has(input:focus-visible) > .sample,
  .choice:has(:focus-visible), .color label:has(:focus-visible), .switch:has(:focus-visible) {
    outline: 2px solid var(--accent); outline-offset: 3px;
  }
  .primary svg { margin-right: 8px }
  .primary { gap: 0; background: var(--accent); color: var(--ink); padding: 0 17px }
  .primary:hover { background: #ccbeff; color: var(--ink) }
  .stage {
    --canvas: #151932;
    --lines: .34;
    isolation: isolate; position: relative; overflow: hidden; border-radius: 18px;
    border: 1px solid #ffffff18; padding: 62px 6% 54px;
    background: radial-gradient(ellipse 48% 120% at 0% 96%, #824cef91, transparent),
                radial-gradient(ellipse 55% 130% at 100% 5%, #217abb80, transparent),
                radial-gradient(ellipse at 60% 110%, #594fc25c, transparent), var(--canvas);
  }
  .stage.light {
    --canvas: #f5f7fb; --lines: .22; color: #202439;
    background: radial-gradient(ellipse at bottom left, #d3caff, transparent),
                radial-gradient(ellipse at top right, #b9e4ff, transparent), var(--canvas);
  }
  .waves, .stage:before {
    position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; pointer-events: none;
  }
  .stage:before {
    content: ""; background: radial-gradient(#b2c3ff35 .8px, transparent 1px) center/16px 16px;
  }
  .waves { opacity: var(--lines) }
  .toolbar { position: absolute; top: 13px; left: 22px; right: 16px; font-size: 12px; font-weight: 600 }
  .status:before {
    content: ""; width: 7px; height: 7px; border-radius: 50%; display: inline-block;
    background: #5fe6bb; box-shadow: 0 0 0 4px #5fe6bb1a; margin: 0 10px 1px 2px;
  }
  .status.busy:before { background: #eac488 }
  .toolbar .group { gap: 6px }
  .toolbar svg { display: block }
  .toolbar button { min-height: 34px; width: 34px; padding: 0; color: inherit; background: #10162d55; border-color: #ffffff25 }
  .toolbar button:disabled { opacity: .45; cursor: wait }
  .toolbar button:hover { background: #10162da0 }
  .light button { background: #ffffff75; border-color: #0002 }
  .light button:hover { background: white }
  .stage:not(.light) .moon, .light .sun { display: none }
  .frame { position: relative; margin: auto; max-width: ${CARD.width}px; aspect-ratio: 4 }
  .frame img, dialog img { width: 100%; height: auto; display: block; box-shadow: 0 18px 46px #02051555 }
  #preview:not([src]) { visibility: hidden }
  .frame:has(img:not([src])) {
    background: linear-gradient(110deg, #101525 35%, #1d263d 50%, #101525 65%) 0/240% 100%;
    animation: shimmer 1.6s linear infinite; border-radius: 16px;
  }
  @keyframes shimmer { to { background-position: -180% 0 } }
  .dimensions {
    position: absolute; bottom: 15px; left: 0; right: 0; text-align: center;
    font: 11px var(--mono); letter-spacing: .05em; opacity: .76;
  }
  dialog { background: transparent; border: 0; padding: 0; width: min(92vw, 1440px); overflow: visible }
  dialog::backdrop { background: #080a11ed }
  dialog button { position: absolute; right: 0; bottom: calc(100% + 12px); padding: 0 8px; color: white }
  section.panel { background: var(--panel); border: 1px solid var(--edge); border-radius: 16px; padding: 22px 24px; min-width: 0 }
  .settings, form { display: grid; gap: 18px }
  form { margin: 18px 0 }
  .settings { grid-template-columns: 1fr 1fr }
  .themes { display: grid; grid-template-columns: repeat(11,minmax(0,1fr)); gap: 12px }
  .theme { display: grid; gap: 9px; position: relative; text-align: center; color: var(--muted); font-size: 12px; font-weight: 500 }
  .theme input, .choice input, .color input[type=color] { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0 }
  .sample {
    position: relative; border-radius: 8px; border: 1px solid #ffffff26;
    transition: box-shadow .16s, transform .16s; pointer-events: none;
  }
  .sample svg:first-child { display: block; width: 100% }
  .sample svg:last-child {
    display: none; position: absolute; right: -6px; top: -6px; background: var(--accent);
    color: var(--ink); stroke-width: 3.5; border-radius: 50%; padding: 2px;
  }
  .theme:hover .sample { transform: translateY(-2px); border-color: #ffffff90 }
  .theme:has(:checked) { color: var(--accent) }
  .theme:has(:checked) .sample { box-shadow: 0 0 0 2px var(--panel), 0 0 0 4px var(--accent) }
  .theme:has(:checked) .sample svg:last-child { display: block }
  .color, .line, .switch { min-height: 46px; font-size: 13px; color: #d8ddea }
  .color + .color, .line + .line, .switch { border-top: 1px solid #ffffff0d }
  .settings h2 { margin-bottom: 10px }
  .color label { position: relative; flex: 1; min-height: 42px; gap: 12px }
  .color i { width: 24px; height: 24px; border-radius: 7px; border: 1px solid #ffffff32 }
  .hex {
    color: var(--muted); font: 13px var(--mono); cursor: text; width: 9ch;
    border: none; border-radius: 5px; padding: 7px 1ch; background: transparent;
  }
  .hex:hover, .hex:focus { background: var(--page) }
  .hex:invalid { outline: 1px solid #ff9696 }
  .color button { padding: 0; width: 32px; min-height: 32px }
  .color button:disabled { opacity: .25; cursor: default; background: transparent }
  .color button svg { width: 15px }
  .color:has(button:enabled) .hex, .color button:enabled { color: var(--accent) }
  .options { display: grid; grid-template-rows: auto repeat(4,1fr) }
  .segments { display: flex; padding: 3px; border-radius: 9px; background: var(--page); border: 1px solid var(--edge) }
  .choice { position: relative; text-align: center; padding: 5px 12px; border-radius: 6px; color: var(--muted); font-size: 12px }
  .choice:has(:checked) { background: #303545; color: white }
  input[type=range] { width: clamp(88px, 13vw, 172px); height: 32px; accent-color: var(--accent) }
  output { color: var(--muted); font: 12px var(--mono); min-width: 44px; text-align: right }
  .switch input { appearance: none; width: 36px; height: 21px; background: #42495b; border-radius: 16px; padding: 3px; flex-shrink: 0 }
  .switch input:before { content:""; display:block; width:15px; height:15px; border-radius:50%; background:white; transition: transform .18s }
  .switch input:checked { background: var(--accent) }
  .switch input:checked:before { transform: translateX(15px); background: var(--ink) }
  .embed { display: flex; gap: 10px; align-items: center; background: var(--page); border: 1px solid var(--edge); padding: 6px 6px 6px 16px; border-radius: 10px }
  .embed input { flex: 1; width: 0; border: none; background: none; font: 13px var(--mono); color: #d4dbf1; cursor: text }
  .embed button { background: #232838; color: var(--text) }
  .embed button:hover { background: #343b51 }
  .embed-heading { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px }
  .embed-heading h2 { margin: 0 }
  #notice {
    position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); width: max-content;
    max-width: 90%; background: #e9e4ff; color: var(--ink); box-shadow: 0 5px 25px #0006;
    border-radius: 12px; font-weight: 550; padding: 12px 18px;
  }
  #notice:empty { display:none }
  @media (min-height: 650px) {
    .stage { position: sticky; top: 8px; z-index: 1; box-shadow: 0 -10px var(--page) }
    html { scroll-padding-top: 345px }
    #notice { z-index: 2 }
  }
  @media (max-width: 960px) {
    .themes { grid-template-columns: repeat(6,1fr); gap: 16px }
    .stage { padding-inline: 4% }
  }
  @media (max-width: 720px) {
    main { width: calc(100% - 28px); padding-top: 16px }
    header { flex-wrap: wrap; margin-bottom: 14px }
    h1 { font-size: 17px; gap: 6px }
    h1 svg { width: 28px }
    .actions { gap: 4px }
    header button { min-height: 38px; padding: 0 8px }
    header button span { display: none }
    .primary { font-size: 12px; padding: 0 10px }
    .settings { grid-template-columns: 1fr }
    .themes { grid-template-columns: repeat(4,1fr); gap: 16px 12px }
    .theme { font-size: 11px }
    section.panel { padding: 18px 16px }
    form, .settings { gap: 12px }
    form { margin: 12px 0 }
    .stage { padding: 55px 10px 38px }
    .toolbar { top: 9px; left: 14px; right: 10px }
    .dimensions { bottom: 12px; font-size: 10px }
    .options .line, .switch { min-height: 52px }
    input[type=range] { width: 30vw }
    .embed-heading { flex-wrap: wrap; gap: 10px }
    dialog { overflow-x: auto; padding: 52px 0 16px }
    dialog img { width: ${CARD.width}px }
    dialog button { position: sticky; top: 0; left: 0; margin: -44px 0 4px }
  }
  @media (max-width: 410px) {
    h1 { font-size: 15px }
    .primary { font-size: 11px; padding: 0 8px }
    .primary svg { margin-right: 5px }
    .theme { font-size: 11px }
    html { scroll-padding-top: 210px }
  }
  @media (max-width: 355px) {
    .primary { font-size: 0; padding: 0 10px }
    .primary svg { margin: 0 }
    .themes { grid-template-columns: repeat(3,1fr) }
  }
  @media (prefers-reduced-motion:reduce) {
    *, *:before, *:after { animation: none !important; transition: none !important }
    .theme:hover .sample { transform: none }
  }
</style>
</head>
<body>
<main>
  <header>
    <h1>
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <rect x="3" y="9" width="28" height="21" rx="5" transform="rotate(-14 3 9)" stroke="#b7a4ff" stroke-width="2"/>
        <rect x="6" y="10" width="29" height="22" rx="5" fill="#b7a4ff" stroke="#0a0c12" stroke-width="2"/>
        <path d="M12 21h4l3-5 3 10 3-5h4" stroke="#19132e" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      GitHub README Card
    </h1>
    <div class="actions">
      <button type="reset" form="controls" aria-label="リセット" title="リセット">${icon('reset')}<span>リセット</span></button>
      <button class="primary" id="copyMarkdown" aria-label="Markdownをコピー" title="Markdownをコピー">${icon('copy')}Markdown<span>をコピー</span></button>
    </div>
  </header>
  <section class="stage" aria-label="プレビュー">
    <svg class="waves" aria-hidden="true" viewBox="0 0 1064 316" preserveAspectRatio="none" fill="none" stroke="url(#wave)" stroke-width="0.8">
      <defs><linearGradient id="wave">
        <stop stop-color="#e5caff"/><stop offset=".38" stop-color="#ae90ff" stop-opacity="0"/>
        <stop offset=".63" stop-color="#73ccff" stop-opacity="0"/><stop offset="1" stop-color="#84ebff"/>
      </linearGradient></defs>
      ${waves}
    </svg>
    <div class="toolbar">
      <p id="status" class="status busy" role="status">読み込み中…</p>
      <div class="group">
        <button id="background" aria-label="プレビューの背景を明るくする" aria-pressed="false" title="背景の明暗を切り替え">
          <span class="sun">${icon('sun')}</span><span class="moon">${icon('moon')}</span>
        </button>
        <button id="expand" aria-label="カードを拡大" title="カードを拡大" disabled>${icon('expand')}</button>
      </div>
    </div>
    <div class="frame">
      <img id="preview" width="${CARD.width}" height="${CARD.height}" alt="GitHubの活動統計カード">
    </div>
    <div class="dimensions">${CARD.width} × ${CARD.height} px · SVG</div>
  </section>
  <dialog aria-label="カードの拡大表示">
    <button id="close">${icon('close')}閉じる</button>
    <img alt="GitHubの活動統計カード">
  </dialog>
  <form id="controls">
    <section class="panel">
      <h2 id="themesLabel">${icon('layers')}テーマ</h2>
      <div class="themes" role="radiogroup" aria-labelledby="themesLabel">${themes}</div>
    </section>
    <div class="settings">
      <section class="panel">
        <h2>${icon('palette')}カラー</h2>
        ${colors}
      </section>
      <section class="panel options">
        <h2>${icon('settings')}表示設定</h2>
        <div class="line">
          <span id="localeLabel">カードの言語</span>
          <div class="segments" role="radiogroup" aria-labelledby="localeLabel">
            <label class="choice"><input type="radio" name="locale" value="en" checked>English</label>
            <label class="choice"><input type="radio" name="locale" value="ja">日本語</label>
          </div>
        </div>
        <div class="line">
          <label for="radius">角の丸み</label>
          <div class="group">
            <input type="range" id="radius" min="0" max="32" value="${DEFAULT_RADIUS}">
            <output for="radius" id="radiusLabel"></output>
          </div>
        </div>
        <label class="switch">枠線を表示<input type="checkbox" id="border" role="switch" checked></label>
        <label class="switch">言語の集計を公開リポジトリに限定<input type="checkbox" id="publicLangsOnly" role="switch"></label>
      </section>
    </div>
  </form>
  <section class="panel">
    <div class="embed-heading">
      <h2 id="embedLabel">${icon('code')}埋め込み</h2>
      <div class="segments" role="radiogroup" aria-labelledby="embedLabel">
        <label class="choice"><input type="radio" name="format" value="Markdown" checked>Markdown</label>
        <label class="choice"><input type="radio" name="format" value="URL">URL</label>
      </div>
    </div>
    <div class="embed">
      <input readonly id="snippet" aria-label="埋め込みコード">
      <button id="copy">${icon('copy')}コピー</button>
    </div>
  </section>
  <p role="status" id="notice"></p>
</main>
<script>
  const $ = (id) => document.getElementById(id);
  const presets = ${JSON.stringify(PRESETS)};
  const form = $('controls');
  const preview = $('preview');
  const radius = $('radius');
  const rows = document.querySelectorAll('.color');
  const statusLine = $('status');
  const snippet = $('snippet');
  const dialog = document.querySelector('dialog');
  let url;
  let timer;
  let noticeTimer;

  function notify(message) {
    clearTimeout(noticeTimer);
    $('notice').textContent = message;
    noticeTimer = setTimeout(() => $('notice').textContent = '', 2400);
  }

  const formats = document.querySelectorAll('[name=format]');
  function embedCode(format) {
    return format === 'URL' ? url : '![](' + url + ')';
  }

  function showSnippet() {
    snippet.value = embedCode(document.querySelector('[name=format]:checked').value);
  }

  function update() {
    const params = new URLSearchParams();
    const theme = form.elements.theme.value;
    if (theme !== '${DEFAULT_THEME}') params.set('theme', theme);
    for (const row of rows) {
      const input = row.querySelector('input[type=color]');
      const reset = row.querySelector('button');
      if (reset.disabled) input.value = presets[theme][row.dataset.key];
      else params.set(input.name, input.value.slice(1));
      const hex = row.querySelector('.hex');
      if (document.activeElement !== hex) hex.value = input.value.toUpperCase();
      row.querySelector('i').style.background = input.value;
    }
    if (radius.value !== radius.defaultValue) params.set('border_radius', radius.value);
    if (!$('border').checked) params.set('hide_border', 'true');
    if ($('publicLangsOnly').checked) params.set('public_langs_only', 'true');
    if (form.elements.locale.value !== 'en') params.set('locale', form.elements.locale.value);
    $('radiusLabel').textContent = radius.value + ' px';
    url = location.origin + '/api/stats' + (params.size ? '?' + params : '');
    showSnippet();

    clearTimeout(timer);
    statusLine.classList.add('busy');
    statusLine.textContent = preview.src ? '更新中…' : '読み込み中…';
    $('expand').disabled = true;
    const next = new Image();
    next.onload = () => {
      if (next.src !== url) return;
      preview.src = url;
      preview.style.borderRadius = radius.value * 100 / ${CARD.width} + '% / ' + radius.value * 100 / ${CARD.height} + '%';
      statusLine.classList.remove('busy');
      statusLine.textContent = 'プレビュー';
      $('expand').disabled = false;
    };
    next.onerror = () => {
      if (next.src === url) statusLine.textContent = '画像を読み込めませんでした';
    };
    timer = setTimeout(() => { next.src = url; }, preview.src ? 160 : 0);
  }

  for (const row of rows) {
    const reset = row.querySelector('button');
    const picker = row.querySelector('input[type=color]');
    const hex = row.querySelector('.hex');
    picker.oninput = () => { reset.disabled = false; };
    hex.onfocus = () => hex.select();
    hex.oninput = (event) => {
      if (!hex.value || !hex.validity.valid) {
        event.stopPropagation();
        return;
      }
      picker.value = '#' + hex.value.replace('#', '');
      reset.disabled = false;
    };
    hex.onblur = () => {
      if (!hex.value || !hex.validity.valid) notify('カラーコードは6桁で入力してください');
      hex.value = picker.value.toUpperCase();
    };
    reset.onclick = () => {
      reset.disabled = true;
      picker.focus();
      update();
    };
  }
  form.oninput = update;
  form.onkeydown = (event) => {
    if (event.key === 'Enter' && event.target.matches('.hex')) {
      event.preventDefault();
      event.target.blur();
    }
  };
  form.onreset = () => {
    for (const row of rows) row.querySelector('button').disabled = true;
    setTimeout(update, 0);
    notify('設定をリセットしました');
  };
  $('background').onclick = () => {
    const light = document.querySelector('.stage').classList.toggle('light');
    $('background').setAttribute('aria-pressed', String(light));
  };
  $('expand').onclick = () => {
    dialog.querySelector('img').src = preview.src;
    dialog.showModal();
  };
  $('close').onclick = () => dialog.close();
  dialog.onclick = (event) => { if (event.target === dialog) dialog.close(); };
  formats.forEach((radio) => { radio.onchange = showSnippet; });
  snippet.onclick = () => snippet.select();

  async function copy(format) {
    const text = embedCode(format);
    try {
      await navigator.clipboard.writeText(text);
      notify(format + 'をコピーしました');
    } catch {
      document.querySelector('[name=format][value="' + format + '"]').checked = true;
      showSnippet();
      snippet.focus();
      snippet.select();
      notify('選択したコードを手動でコピーしてください');
    }
  }
  $('copyMarkdown').onclick = () => copy('Markdown');
  $('copy').onclick = () => copy(document.querySelector('[name=format]:checked').value);
  update();
</script>
</body>
</html>`;
