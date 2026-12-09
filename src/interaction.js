/**
 * [INPUT]: 依赖 scene.html 约定的 DOM：#village 内的 .house（data-name）、.window-glow、.halo
 * [OUTPUT]: 无导出；运行时给 .house 切换 .lit 与 aria-pressed，创建 .gv-caption 字幕与 .gv-sparks 粒子层
 * [POS]: 交互层唯一脚本。只处理点击与键盘，不绘制场景；视觉效果全部交给 interaction.css 按 .lit 渲染
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
(function () {
  'use strict';

  /* ---------- 常量 ---------- */
  var SVG_NS = 'http://www.w3.org/2000/svg';
  var GREETINGS = [
    'Warm windows, warm hearts. Merry Guildmas!',
    'Sweet cheer to every guild member. Happy Guildmas!',
    'Snow outside, glow inside. Happy Guildmas!'
  ];
  var SPARK_COUNT = 14;
  var CAPTION_FALLBACK = 'Merry Guildmas!';

  /* ---------- 状态 ---------- */
  var litStack = []; // 点亮顺序；字幕始终显示栈顶
  var caption, nameEl, textEl, sparkLayer, reducedMotion;

  /* ---------- 工具 ---------- */
  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function el(tag, className, parent) {
    var node = document.createElement(tag);
    node.className = className;
    if (parent) parent.appendChild(node);
    return node;
  }

  // 用内层 g 承载缩放动画：house 自身若带 transform 属性，CSS transform 会覆盖它
  function wrapBody(house) {
    if (house.querySelector(':scope > .house-body')) return;
    var body = document.createElementNS(SVG_NS, 'g');
    body.setAttribute('class', 'house-body');
    while (house.firstChild) body.appendChild(house.firstChild);
    house.appendChild(body);
  }

  /* ---------- 字幕 ---------- */
  function buildCaption() {
    caption = el('div', 'gv-caption', document.body);
    caption.setAttribute('role', 'status');
    caption.setAttribute('aria-live', 'polite');
    nameEl = el('strong', 'gv-caption-name', caption);
    textEl = el('span', 'gv-caption-text', caption);
    sparkLayer = el('div', 'gv-sparks', document.body);
    sparkLayer.setAttribute('aria-hidden', 'true');
  }

  function greetingFor(house, houses) {
    var custom = house.getAttribute('data-greeting');
    if (custom) return custom;
    var idx = Array.prototype.indexOf.call(houses, house);
    return GREETINGS[idx % GREETINGS.length] || CAPTION_FALLBACK;
  }

  function renderCaption(houses) {
    var top = litStack[litStack.length - 1];
    if (!top) {
      caption.classList.remove('is-visible');
      return;
    }
    nameEl.textContent = top.getAttribute('data-name') || top.getAttribute('aria-label') || '';
    textEl.textContent = greetingFor(top, houses);
    caption.classList.add('is-visible');
  }

  /* ---------- 粒子 ---------- */
  function burst(house) {
    if (reducedMotion.matches) return;
    var box = house.getBoundingClientRect();
    for (var i = 0; i < SPARK_COUNT; i++) {
      var isStar = i % 3 !== 0;
      var p = el('span', isStar ? 'gv-spark' : 'gv-flake', sparkLayer);
      var size = isStar ? rand(8, 16) : rand(4, 7);
      p.style.left = box.left + box.width * rand(0.2, 0.8) + 'px';
      p.style.top = box.top + box.height * rand(0.05, 0.4) + 'px';
      p.style.width = p.style.height = size + 'px';
      p.style.setProperty('--dx', rand(-90, 90) + 'px');
      p.style.setProperty('--dy', rand(-120, -40) + 'px');
      p.style.setProperty('--dur', rand(0.8, 1.4) + 's');
      p.style.animationDelay = rand(0, 0.15) + 's';
      p.addEventListener('animationend', removeSelf);
    }
  }

  function removeSelf(e) {
    if (e.currentTarget.parentNode) e.currentTarget.parentNode.removeChild(e.currentTarget);
  }

  /* ---------- 点亮切换 ---------- */
  function bounce(house) {
    var body = house.querySelector(':scope > .house-body');
    if (!body || reducedMotion.matches) return;
    body.classList.remove('gv-bounce');
    void body.getBoundingClientRect(); // 强制重排以重启动画
    body.classList.add('gv-bounce');
  }

  function toggle(house, houses) {
    var willLight = !house.classList.contains('lit');
    house.classList.toggle('lit', willLight);
    house.setAttribute('aria-pressed', String(willLight));
    litStack = litStack.filter(function (h) { return h !== house; });
    if (willLight) {
      litStack.push(house);
      bounce(house);
      burst(house);
    }
    renderCaption(houses);
  }

  /* ---------- 初始化 ---------- */
  function init() {
    var scope = document.getElementById('village') || document;
    var houses = scope.querySelectorAll('.house');
    if (!houses.length || document.querySelector('.gv-caption')) return;

    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    buildCaption();

    Array.prototype.forEach.call(houses, function (house) {
      wrapBody(house);
      house.setAttribute('aria-pressed', String(house.classList.contains('lit')));
      house.addEventListener('click', function () { toggle(house, houses); });
      house.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
          e.preventDefault();
          toggle(house, houses);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
