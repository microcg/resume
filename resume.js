const menu = document.querySelector(".menu");
const nav = document.querySelector("nav");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

const categories = document.querySelectorAll(".filters button");
function showRoles(selected) {
  for (const button of categories) {
    const active = button === selected;
    button.setAttribute("aria-pressed", String(active));
    document.getElementById(button.getAttribute("aria-controls")).hidden = !active;
  }
}
categories.forEach(button => button.addEventListener("click", () => showRoles(button)));
showRoles(categories[0]);

const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));
function highlightSection() {
  const threshold = document.querySelector("header").offsetHeight + 50;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= threshold) current = index;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
    current = links.length - 1;
  }
  if (links[current].hasAttribute("aria-current")) return;
  for (const link of links) link.removeAttribute("aria-current");
  links[current].setAttribute("aria-current", "location");
}
window.addEventListener("scroll", highlightSection, { passive: true });
highlightSection();

// 点阵只在容器尺寸变化时绘制，避免持续占用手机性能。
const canvas = document.querySelector("canvas");
function drawGlobe() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(ratio, ratio);
  const mobile = width <= 680;
  const radius = mobile ? height * .4 : Math.min(height * .365, width * .157);
  const centerX = mobile ? width * 1.12 : width * .5 + Math.min(width * .236, 333);
  const centerY = height * (mobile ? .44 : .435);
  const tau = 2 * Math.PI;

  ctx.translate(centerX, centerY);
  ctx.scale(radius, radius);
  ctx.globalAlpha = mobile ? .32 : 1;
  const glow = ctx.createRadialGradient(.2, .25, .14, 0, 0, 1.5);
  glow.addColorStop(0, "#2a71ff55");
  glow.addColorStop(.59, "#469aff28");
  glow.addColorStop(1, "#499bff00");
  ctx.fillStyle = glow;
  ctx.fillRect(-2,-2,4,4);

  // 在旋转的经纬网格上叠加起伏，产生半透明的球面。
  ctx.save();
  ctx.rotate(-.39);
  for (let row = 1; row < 108; row++) {
    const lat = row * Math.PI / 108;
    const ring = Math.sin(lat);
    const count = Math.ceil(204 * ring);
    for (let col = 0; col < count; col++) {
      const lon = tau * col / count;
      const z = ring * Math.cos(lon);
      const x = ring * Math.sin(lon);
      const y = Math.cos(lat);
      const wave = .055 * Math.sin(5 * x + 4 * y + 3 * z) + .022 * Math.cos(8 * y - 6 * z);
      const depth = (z + 1) / 2;
      ctx.fillStyle = z < 0 ? "#267aff40" : y < -.24 ? "#1472efb0" : "#1853e8d9";
      ctx.beginPath();
      ctx.arc(x * (1 + wave), (y * .95 + z * .312) * (1 + wave), .003 + .0044 * depth, 0, tau);
      ctx.fill();
    }
  }
  ctx.restore();

  const fade = ctx.createLinearGradient(-2.55,0,2,0);
  fade.addColorStop(0,"#4a90ff00");
  fade.addColorStop(.36,"#3184f983");
  fade.addColorStop(.58,"#ffffffbb");
  fade.addColorStop(.83,"#276cf8a3");
  fade.addColorStop(1,"#3087fa3a");
  ctx.strokeStyle = fade;
  ctx.lineWidth = .004;
  for (let line = 0; line < 46; line++) {
    const t = line / 45;
    ctx.beginPath();
    ctx.moveTo(-2.55, .77 - t * .75);
    ctx.bezierCurveTo(-1.5, -.52 + t, -.63, 1.2 - t * .22, .52, .12 - t * .38);
    ctx.bezierCurveTo(1.15, -.55 - t * .52, 2, -.51 + t * .85, 3.8, -.2);
    ctx.stroke();
  }
  for (const [angle,rx,ry,phase] of [[-.41,1.57,.48,2.58],[.45,1.34,.75,5.07],[-.96,1.22,.88,4.12]]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = "#3078f37a";
    ctx.beginPath();
    ctx.ellipse(0,0,rx,ry,0,0,tau);
    ctx.stroke();
    ctx.fillStyle = "#1a62f0";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = .012;
    ctx.beginPath();
    ctx.arc(rx * Math.cos(phase), ry * Math.sin(phase), .032, 0, tau);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
if ("ResizeObserver" in window) new ResizeObserver(drawGlobe).observe(canvas);
else drawGlobe();
