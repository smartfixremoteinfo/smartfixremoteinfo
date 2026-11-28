/* YEAR */
document.getElementById("year").textContent = new Date().getFullYear();

/* MOBILE MENU */
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", function(){ navLinks.classList.toggle("open"); });
document.querySelectorAll("#navLinks a").forEach(function(link){
  link.addEventListener("click", function(){ navLinks.classList.remove("open"); });
});

/* THEME */
const themeToggle = document.getElementById("themeToggle");
let savedTheme = null;
try { savedTheme = localStorage.getItem("smartfix-theme"); } catch(e) {}
if (savedTheme === "dark") {
  document.body.classList.add("dark-mode");
  themeToggle.innerHTML = "<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-sun\"/></svg>";
}
themeToggle.addEventListener("click", function(){
  document.body.classList.toggle("dark-mode");
  const dark = document.body.classList.contains("dark-mode");
  try { localStorage.setItem("smartfix-theme", dark ? "dark" : "light"); } catch(e) {}
  themeToggle.innerHTML = dark ? "<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-sun\"/></svg>" : "<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-moon\"/></svg>";
});

/* WHATSAPP FORM */
document.getElementById("whatsappForm").addEventListener("submit", function(event){
  event.preventDefault();
  const name = document.getElementById("name").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const service = document.getElementById("service").value;
  const budget = document.getElementById("budget").value.trim();
  const message = document.getElementById("message").value.trim();

  const whatsappMessage =
`Hello SmartFix Remote,

My name is ${name}.

Phone: ${phone}

Service Required:
${service}

Budget:
${budget || "Not specified"}

Message:
${message}

I found SmartFix Remote through your website.`;

  const url = "https://wa.me/263773092198?text=" + encodeURIComponent(whatsappMessage);

  if (typeof fbq === "function") {
    fbq("trackCustom", "WhatsAppFormSubmitted", { service: service });
  }

  window.open(url, "_blank");
});

/* META PIXEL: WHATSAPP LINK CLICKS */
document.querySelectorAll('a[href*="wa.me"]').forEach(function(link){
  link.addEventListener("click", function(){
    if (typeof fbq === "function") { fbq("track", "Contact"); }
  });
});

/* PROMOTION TEXT (20% offer, first 5 new clients each day, 5-hour daily window, until 31 December) */
const smartfixPromotions = [
  { title:"20% OFF For Our First 5 New Clients Today", description:"Open 5 hours a day (8:00 AM\u20131:00 PM) until 31 December, for the first 5 new clients each day, on one-off IT services, CV & document packages, graphics design and websites. Monthly IT plans and emergency support are not included.", price:"20% OFF", service:"any eligible service" }
];

let currentPromo = null;
let promoEndTime = null;

function setText(id, v){
  ["", "B"].forEach(function(sfx){
    const el = document.getElementById(id + sfx);
    if (el) el.textContent = v;
  });
}

function chooseRandomPromotion(){
  const now = new Date();
  currentPromo = smartfixPromotions[now.getMonth() % smartfixPromotions.length];

  setText("promoTitle", currentPromo.title);
  setText("promoDescription", currentPromo.description);
  setText("promoPrice", currentPromo.price);

  const href = "https://wa.me/263773092198?text=" +
    encodeURIComponent("Hello SmartFix, I want the 20% discount for the first 5 new clients today. The service I need is: ");
  ["promoButton", "promoButtonB"].forEach(function(id){
    const el = document.getElementById(id);
    if (el) el.href = href;
  });

  promoEndTime = new Date(now.getFullYear(), now.getMonth() + 1, 1).getTime() - 1000;
}

/* 20% OFF FOR THE FIRST 5 NEW CLIENTS EACH DAY
   - Offer window: every day 8:00 AM to 1:00 PM Zimbabwe time (UTC+2).
   - The countdown is always running: during the window it counts down to 1:00 PM (offer ends);
     outside the window it counts down to the next 8:00 AM (offer opens).
   - The campaign ends on 31 December 2026; after that the promotion is hidden.
   - Spots, option A (automatic): paste your Google Apps Script web app URL into SPOTS_API below (setup steps are in
     spots-counter.gs). Every visitor then sees the same shared count, and each Claim Offer tap reserves one spot
     (one per browser per day). A new day starts at 0 automatically.
   - Spots, option B (manual): leave SPOTS_API empty and edit SPOTS_STATE yourself after you confirm each client:
     raise "taken" and set "date" to today (YYYY-MM-DD). */
const DAILY_SPOTS = 5;
const SPOTS_API = "https://script.google.com/macros/s/AKfycbwdvFfuvuy2obVQjXc9Tat10Y2yDmuronXv7fjcswSBkBL0jcQRBIfm-5F-wukYY80p/exec";
const SPOTS_STATE = { date: "2026-11-24", taken: 0 };
let remoteTaken = null;
let apiOk = false; /* becomes true only after the shared counter has answered correctly */
let promoOpen = false;
const HARARE_OFFSET_MS = 2 * 60 * 60 * 1000;
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;
const WINDOW_START_H = 8;
const WINDOW_END_H = 13;
const CAMPAIGN_END = Date.UTC(2027, 0, 1); /* end of 31 December 2026, Zimbabwe time frame */

function offerWindow(shifted){
  const d = new Date(shifted);
  let day = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  if (shifted >= day + WINDOW_END_H * HOUR) day += DAY;
  return { opens: day + WINDOW_START_H * HOUR, closes: day + WINDOW_END_H * HOUR };
}

/* DAILY FEATURED SERVICE: one service from the Services list is picked at random each day (Zimbabwe date),
   the same for every visitor, and never the same as the day before. */
function hashStr(str){ let h = 2166136261; for (let i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function serviceNames(){ return Array.prototype.map.call(document.querySelectorAll("#services .service-card h3"), function(h){ return h.textContent.trim(); }); }
function featuredService(dayKey){
  const list = serviceNames(); if (!list.length) return null;
  const prevKey = new Date(Date.parse(dayKey + "T00:00:00Z") - DAY).toISOString().slice(0,10);
  let i = hashStr("smartfix-" + dayKey) % list.length;
  if (i === hashStr("smartfix-" + prevKey) % list.length) i = (i + 1) % list.length;
  return { name: list[i], index: i };
}
function markFeatured(feat, on){
  document.querySelectorAll("#services .service-card").forEach(function(card, i){
    const flag = card.querySelector(".offer-flag");
    const show = on && feat && i === feat.index;
    card.classList.toggle("offer-service", !!show);
    if (show && !flag){ const f = document.createElement("span"); f.className = "offer-flag"; f.textContent = "20% OFF TODAY"; card.appendChild(f); }
    if (!show && flag) flag.remove();
  });
}

function updatePromotionTimer(){
  if (!promoEndTime) return;
  if (promoEndTime - Date.now() <= 0) chooseRandomPromotion();

  const shifted = Date.now() + HARARE_OFFSET_MS;
  const w = offerWindow(shifted);

  /* campaign over: hide the promo bar and promo section */
  const ended = w.opens >= CAMPAIGN_END;
  document.querySelectorAll(".promo-bar, .smartfix-promo").forEach(function(el){ el.style.display = ended ? "none" : ""; });
  if (ended) return;

  const live = shifted >= w.opens && shifted < w.closes;
  const todayKey = new Date(shifted).toISOString().slice(0,10);
  const feat = featuredService(todayKey);
  const svcName = feat ? feat.name : "selected services";
  const taken = (SPOTS_API && apiOk && remoteTaken !== null) ? remoteTaken : (SPOTS_STATE.date === todayKey ? SPOTS_STATE.taken : 0);
  const left = Math.max(0, DAILY_SPOTS - taken);
  const full = live && left === 0;
  const open = live && !full;
  promoOpen = open;
  markFeatured(feat, open);
  const ppSvc = document.getElementById("ppSvc"); if (ppSvc) ppSvc.textContent = open ? svcName : "";
  const note = document.getElementById("promoNote");

  const openHref = "https://wa.me/263773092198?text=" +
    encodeURIComponent("Hello SmartFix, I want today's 20% discount on " + svcName + " (first 5 new clients). ");
  const askHref = "https://wa.me/263773092198?text=" +
    encodeURIComponent("Hello SmartFix, please tell me when the next 20% discount window opens.");

  ["promoButton","promoButtonB"].forEach(function(id){
    const el = document.getElementById(id);
    if (el) { el.href = open ? openHref : askHref; el.textContent = open ? "Claim Offer \u2197" : "Ask About It \u2197"; }
  });

  if (open) {
    setText("promoTitle", "20% OFF " + svcName + " today");
    setText("promoPrice", currentPromo.price);
    setText("promoDescription", "Today's featured service is " + svcName + ". 20% off for the first 5 new clients, 8:00 AM\u20131:00 PM Zimbabwe time, until 31 December. Monthly IT plans and emergency support are not included.");
    setText("promoSpots", left + " of " + DAILY_SPOTS + " spots left today");
    setText("promoCountLabel", "Ends in");
    if (note) note.textContent = "Today's 20% offer applies to " + svcName + " for the first 5 new clients (excludes monthly plans and emergency support). The window closes at 1:00 PM, Zimbabwe time. A new service is picked every day until 31 December.";
  } else if (full) {
    setText("promoTitle", "All 5 spots taken today. The next 20% OFF window opens tomorrow at 8:00 AM");
    setText("promoPrice", "FULLY BOOKED");
    setText("promoDescription", "5 new clients per day, 8:00 AM\u20131:00 PM Zimbabwe time, until 31 December.");
    setText("promoSpots", "All 5 spots taken today");
    setText("promoCountLabel", "Ends in");
    if (note) note.textContent = "You can still order today at standard prices. The 20% offer is for the first 5 new clients each day until 31 December.";
  } else {
    const sameDay = new Date(w.opens).getUTCDate() === new Date(shifted).getUTCDate();
    setText("promoTitle", "Next 20% OFF window opens " + (sameDay ? "today" : "tomorrow") + " at 8:00 AM");
    setText("promoPrice", "COMING SOON");
    setText("promoDescription", "A new service from our list gets 20% off every day. 5 hours a day (8:00 AM\u20131:00 PM Zimbabwe time), for the first 5 new clients, until 31 December.");
    setText("promoSpots", DAILY_SPOTS + " spots available each day");
    setText("promoCountLabel", "Opens in");
    if (note) note.textContent = "The 20% offer is for the first 5 new clients each day, open 8:00 AM\u20131:00 PM until 31 December. Excludes monthly plans and emergency support.";
  }

  /* the countdown never stops: to the end of the window while it is open, otherwise to the next opening */
  const target = live ? w.closes : w.opens;
  const rem = Math.max(0, Math.floor((target - shifted) / 1000));
  setText("promoHours", String(Math.floor(rem / 3600)).padStart(2,"0"));
  setText("promoMinutes", String(Math.floor((rem % 3600) / 60)).padStart(2,"0"));
  setText("promoSeconds", String(rem % 60).padStart(2,"0"));
}

function claimKey(){ return "smartfix-claim-" + new Date(Date.now() + HARARE_OFFSET_MS).toISOString().slice(0,10); }

function refreshSpots(){
  if (!SPOTS_API) return;
  fetch(SPOTS_API + "?action=get").then(function(r){ return r.json(); }).then(function(d){
    if (d && typeof d.taken === "number") { apiOk = true; remoteTaken = d.taken; updatePromotionTimer(); }
  }).catch(function(){});
}

/* every WhatsApp contact (any wa.me button or the contact form) reserves one spot - once per browser per day,
   and only while the offer window is open and the shared counter is reachable */
function claimSpot(){
  if (!SPOTS_API || !apiOk || !promoOpen) return;
  let already = false;
  try { already = !!localStorage.getItem(claimKey()); } catch(e) {}
  if (already) return;
  try { localStorage.setItem(claimKey(), "1"); } catch(e) {}
  const before = remoteTaken;
  remoteTaken = Math.min(DAILY_SPOTS, (remoteTaken === null ? 0 : remoteTaken) + 1);
  updatePromotionTimer();
  const box = document.getElementById("promoFloat");
  if (box) { box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump"); }
  /* if the shared counter cannot be reached, undo the local change so the page never shows an invented number */
  function undo(){ remoteTaken = before; try { localStorage.removeItem(claimKey()); } catch(e) {} updatePromotionTimer(); }
  fetch(SPOTS_API + "?action=claim").then(function(r){ return r.json(); }).then(function(d){
    if (d && typeof d.taken === "number") { remoteTaken = d.taken; updatePromotionTimer(); } else { undo(); }
  }).catch(undo);
}
document.addEventListener("click", function(e){
  const a = e.target.closest ? e.target.closest("a[href*='wa.me']") : null;
  if (a) claimSpot();
}, true);
const waForm = document.getElementById("whatsappForm");
if (waForm) waForm.addEventListener("submit", function(){ claimSpot(); });

chooseRandomPromotion();
refreshSpots();
setInterval(refreshSpots, 30000);
updatePromotionTimer();
setInterval(updatePromotionTimer, 1000);

/* OPEN / CLOSED STATUS (Zimbabwe time) */
function updateStatus(){
  const chip = document.getElementById("statusChip");
  const txt = document.getElementById("statusText");
  if (!chip || !txt) return;
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {timeZone:"Africa/Harare", weekday:"short", hour:"numeric", hour12:false}).formatToParts(new Date());
    const wd = parts.find(function(x){ return x.type === "weekday"; }).value;
    const h = parseInt(parts.find(function(x){ return x.type === "hour"; }).value, 10) % 24;
    const open = ["Mon","Tue","Wed","Thu","Fri"].indexOf(wd) > -1 && h >= 8 && h < 17;
    chip.className = "status-chip " + (open ? "open" : "closed");
    txt.textContent = open ? "Open now · Mon–Fri, 8am–5pm" : "Closed now · message us, we reply when we open";
  } catch (e) {}
}
updateStatus();
setInterval(updateStatus, 60000);

/* SCROLL REVEAL */
const revealObserver = new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".service-card, .price-card, .review-card, .process-card, .document-card, .portfolio-card, .audience-item")
  .forEach(function(el){ el.classList.add("reveal"); revealObserver.observe(el); });

/* ===== POLISH: scroll progress, navbar state, scrollspy, menu a11y, back-to-top ===== */
(function(){
  var bar=document.createElement("div");bar.className="scroll-progress";document.body.appendChild(bar);
  var top=document.createElement("button");top.className="to-top";top.setAttribute("aria-label","Back to top");top.innerHTML="&uarr;";
  top.addEventListener("click",function(){window.scrollTo({top:0,behavior:"smooth"});});document.body.appendChild(top);
  var nav=document.querySelector(".navbar"),mb=document.getElementById("menuBtn"),nl=document.getElementById("navLinks");
  var links=[].slice.call(document.querySelectorAll("#navLinks a[href^='#']"));
  var targets=links.map(function(a){return document.querySelector(a.getAttribute("href"));});
  var ticking=false;
  function update(){
    var y=window.scrollY,h=document.documentElement.scrollHeight-innerHeight;
    bar.style.transform="scaleX("+(h>0?Math.min(y/h,1):0)+")";
    nav.classList.toggle("scrolled",y>10);
    top.classList.toggle("show",y>700);
    var cur=0,best=-1e9;targets.forEach(function(t,i){if(!t)return;var tp=t.getBoundingClientRect().top;if(tp<=140&&tp>best){best=tp;cur=i;}});
    if(h>0&&y>=h-4){var lt=-1e9;targets.forEach(function(t,i){if(t&&t.getBoundingClientRect().top>lt){lt=t.getBoundingClientRect().top;cur=i;}});}
    links.forEach(function(a,i){var on=i===cur;a.classList.toggle("active",on);if(on)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");});
    ticking=false;
  }
  addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(update);}},{passive:true});
  addEventListener("resize",update);update();
  if(mb&&nl){
    mb.setAttribute("aria-expanded","false");mb.setAttribute("aria-controls","navLinks");
    mb.addEventListener("click",function(){var o=nl.classList.contains("open");mb.setAttribute("aria-expanded",o);mb.innerHTML=o?"<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-x\"/></svg>":"<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-menu\"/></svg>";});
    links.forEach(function(a){a.addEventListener("click",function(){mb.setAttribute("aria-expanded","false");mb.innerHTML="<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-menu\"/></svg>";});});
    document.addEventListener("keydown",function(e){if(e.key==="Escape"&&nl.classList.contains("open")){nl.classList.remove("open");mb.setAttribute("aria-expanded","false");mb.innerHTML="<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-menu\"/></svg>";}});
    document.addEventListener("click",function(e){if(e.target.isConnected&&nl.classList.contains("open")&&!nl.contains(e.target)&&!mb.contains(e.target)){nl.classList.remove("open");mb.setAttribute("aria-expanded","false");mb.innerHTML="<svg class=\"ic\" aria-hidden=\"true\"><use href=\"#ic-menu\"/></svg>";}});
  }
})();

/* ===== OFFER CARD: minimise / expand (collapsed by default on phones) ===== */
(function(){
  var box=document.getElementById("promoFloat");if(!box)return;
  function set(c){box.classList.toggle("collapsed",c);}
  if(matchMedia("(max-width:600px)").matches)set(true);
  document.getElementById("promoClose").addEventListener("click",function(){set(true);});
  document.getElementById("promoPill").addEventListener("click",function(){set(false);});
})();

/* mirror live offer values into the minimised pill */
(function(){
  function t(id){var e=document.getElementById(id);return e?e.textContent.trim():"";}
  function p2(v){v=String(v);return v.length<2?"0"+v:v;}
  function sync(){
    var set=function(id,v){var e=document.getElementById(id);if(e&&e.textContent!==v)e.textContent=v;};
    set("ppPrice",t("promoPrice"));
    set("ppLabel",t("promoCountLabel"));
    set("ppClock",p2(t("promoHours"))+":"+p2(t("promoMinutes"))+":"+p2(t("promoSeconds")));
    var m=/^(\d+)\s+of/.exec(t("promoSpots"));
    set("ppSpots",m?m[1]+" left":"");
  }
  sync();setInterval(sync,500);
})();

/* hide floating offer while the mobile menu is open */
(function(){var nl=document.getElementById("navLinks");if(!nl)return;
  new MutationObserver(function(){document.body.classList.toggle("menu-open",nl.classList.contains("open"));}).observe(nl,{attributes:true,attributeFilter:["class"]});})();

/* cookies / Meta Pixel load automatically */
if(window.loadMetaPixel)loadMetaPixel();

/* offer card tucks itself into the small button after a few seconds so it never blocks the page */
(function(){var box=document.getElementById("promoFloat");if(!box)return;
  var hold=false;box.addEventListener("mouseenter",function(){hold=true;});box.addEventListener("focusin",function(){hold=true;});
  setTimeout(function(){if(!hold)box.classList.add("collapsed");},12000);})();
