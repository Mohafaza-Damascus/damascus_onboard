(() => {
  const list = window.DM_ERAS || [];
  if (!list.length) return;

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  let index = list.findIndex((era) => era.id === params.get("id"));
  if (index < 0) index = 0;
  const era = list[index];
  const leftBg = document.querySelector(".era-story__side-bg--left");
const rightBg = document.querySelector(".era-story__side-bg--right");

if (leftBg && era.sideBackgrounds?.left) {
  leftBg.style.backgroundImage = `url("${era.sideBackgrounds.left}")`;
}

if (rightBg && era.sideBackgrounds?.right) {
  rightBg.style.backgroundImage = `url("${era.sideBackgrounds.right}")`;
}
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // مشاهد العصر وتقليب الورقة
  const storySection = $("eraStory");
  const sceneBackground = $("eraSceneBackground");
  const nextSceneBackground = $("eraNextBackground");
const cardsContainer = $("eraCards");
const roller = $("eraRoller");
const scene = $("eraScene");
const rollEdge = $("rollEdge");
const scenes =
  Array.isArray(era.scenes) && era.scenes.length
    ? era.scenes
    : [
        {
          title: era.name,
          text: era.intro || era.period,
        },
      ];

// إنشاء كارد مستقل لكل معلومة
cardsContainer.innerHTML = "";

scenes.forEach((scene, index) => {
  const card = document.createElement("div");
  card.className = "era-story__card";
  card.id = `eraCard${index + 1}`;

  card.style.zIndex = scenes.length - index;

  const content = document.createElement("div");
  content.className = "era-story__content";

  const title = document.createElement("h2");
  title.textContent = scene.title || "";

  const text = document.createElement("div");

  (scene.text || "")
    .split("\n\n")
    .forEach((paragraph) => {
      const p = document.createElement("p");
      p.innerHTML = paragraph.replace(/\n/g, "<br>");
      text.appendChild(p);
    });

  content.appendChild(title);
  content.appendChild(text);
  card.appendChild(content);
  cardsContainer.appendChild(card);
});
  document.title = `${era.name} | دمشق عبر العصور`;
  $("eraName").textContent = era.name;
  $("eraPeriod").textContent = era.period;
  $("eraImage").src = era.image;
  $("eraImage").alt = era.name;

  const board = $("eraBoard");

  board.insertAdjacentHTML(
    "beforeend",
    era.events
      .map(
        (ev, i) => `
        <article class="era-stop era-stop--${i % 2 === 0 ? "top" : "bottom"}" style="--k: ${i}">
            <span class="era-stop__stem" aria-hidden="true"></span>
            <span class="era-stop__dot" aria-hidden="true"></span>
            <div class="era-stop__text">
                <h3 class="era-stop__year"><span>${ev.year}</span></h3>
                <p class="era-stop__title"><span>${ev.title}</span></p>
                <p class="era-stop__desc"><span>${ev.text}</span></p>
            </div>
        </article>`,
      )
      .join(""),
  );
  board.style.setProperty("--count", era.events.length);

  const prev = list[(index - 1 + list.length) % list.length];
  const next = list[(index + 1) % list.length];
  $("eraPrev").href = `era.html?id=${prev.id}`;
  $("eraPrevName").textContent = prev.name;
  $("eraNext").href = `era.html?id=${next.id}`;
  $("eraNextName").textContent = next.name;

  const section = $("eraJourney");
  const track = $("eraTrack");
  const line = $("eraLine");
  const stops = Array.from(board.querySelectorAll(".era-stop"));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

let rollLayer = null;
let rollLayerIndex = -1;
let storyIndex = 0;
let busy = false;
let acc = 0;
let last = 0;

let autoPlaying = false;
let autoStarted = false;
let autoCompleted = false;
let autoCancelled = false;


const cards = Array.from(
  cardsContainer.querySelectorAll(":scope > .era-story__card"),
);

function createRollLayer(card, index) {
  if (rollLayer) rollLayer.remove();

  const layer = document.createElement("div");
  layer.className = "roll-layer";

  const copy = card.cloneNode(true);
copy.removeAttribute("id");
copy.style.transform = "translate(-50%, -50%)";

  copy.style.visibility = "visible";
  copy.style.opacity = "1";
  copy.style.zIndex = "15";

  const edge = document.createElement("div");
  edge.className = "roll-edge";

  layer.style.position = "absolute";
  layer.style.inset = "0";
  layer.style.width = "100%";
  layer.style.height = "100%";
  layer.style.zIndex = "15";
  layer.style.pointerEvents = "none";

  layer.append(copy, edge);
  cardsContainer.appendChild(layer);

  copy.scrollTop = card.scrollTop;

  rollLayer = layer;
  rollLayer.copy = copy;
  rollLayer.edge = edge;
  rollLayerIndex = index;

  return rollLayer;
}

function poseRoll(progress, card) {
  if (!roller || !rollLayer || !card) return;

  const cardRect = card.getBoundingClientRect();
  const sceneRect = scene.getBoundingClientRect();

  const x = progress * 100;
  const left = cardRect.left - sceneRect.left;
  const width = cardRect.width;

rollLayer.copy.style.clipPath = `inset(0 0 0 ${x}%)`;

  rollLayer.edge.style.left = `${x}%`;
  rollLayer.edge.style.opacity =
    progress > 0.98
      ? "0"
      : String(Math.sin(progress * Math.PI) * 0.9);

  roller.style.top = `${cardRect.top - sceneRect.top}px`;
  roller.style.height = `${cardRect.height}px`;
  roller.style.left = `${left + (width * x) / 100}px`;
  roller.style.transform = "translateX(-50%)";

  roller.style.setProperty(
    "--roll-width",
    `${48 + progress * 35}px`,
  );
}

function animateRoll(from, to, duration, card) {
  return new Promise((resolve) => {
    let start;

    function tick(time) {
      if (start === undefined) start = time;

      const u = Math.min(1, (time - start) / duration);
      const eased = u * u * (3 - 2 * u);

      poseRoll(from + (to - from) * eased, card);

      if (u < 1) requestAnimationFrame(tick);
      else resolve();
    }

    requestAnimationFrame(tick);
  });
}

async function go(nextIndex) {
  if (
    busy ||
    nextIndex < 0 ||
    nextIndex >= cards.length ||
    nextIndex === storyIndex
  ) return;

  busy = true;
  acc = 0;

  const oldCard = cards[storyIndex];
  const newCard = cards[nextIndex];

  try {
    // إخفاء الكارد الجديد قبل بداية الحركة
    newCard.style.visibility = "hidden";
    newCard.style.opacity = "0";

    // إنشاء طبقة الأسطوانة من الكارد الحالي
    const oldRoll = createRollLayer(oldCard, storyIndex);

    // إخفاء الكارد الأصلي حتى لا يظهر خلف الأسطوانة
    oldCard.style.visibility = "hidden";
    oldCard.style.opacity = "0";

    // طي الكارد الحالي
    await animateRoll(0, 1, 1300, oldCard);

    oldRoll.remove();
    rollLayer = null;
    rollLayerIndex = -1;

    // الانتقال للكارد الجديد
    storyIndex = nextIndex;

    newCard.scrollTop = 0;

    // إنشاء طبقة الأسطوانة للكارد الجديد
    const newRoll = createRollLayer(newCard, storyIndex);

    newCard.style.visibility = "hidden";
    newCard.style.opacity = "0";

    // فتح الكارد الجديد
    poseRoll(1, newCard);
    await animateRoll(1, 0, 1400, newCard);

    // إظهار الكارد الجديد بعد انتهاء الحركة
    newCard.style.visibility = "visible";
    newCard.style.opacity = "1";

    newRoll.remove();
    rollLayer = null;
    rollLayerIndex = -1;

  } finally {
    if (rollLayer) rollLayer.remove();

    rollLayer = null;
    rollLayerIndex = -1;
    busy = false;
    acc = 0;
  }
   
}

function edge(direction) {
  const card = cards[storyIndex];

  return direction > 0
    ? card.scrollTop + card.clientHeight >= card.scrollHeight - 4
    : card.scrollTop <= 4;
}

 let travel = 0;
 

function updateStory() {
  if (!storySection || !cardsContainer) return;

if (autoPlaying || autoCompleted) return;

  const cards = Array.from(
   cardsContainer.querySelectorAll(":scope > .era-story__card"),
  );

  if (!cards.length) return;

  const rect = storySection.getBoundingClientRect();
  const totalScroll = storySection.offsetHeight - window.innerHeight;

  const progress = totalScroll > 0
    ? clamp(-rect.top / totalScroll)
    : 0;

  const transitions = cards.length - 1;
  const position = progress * transitions;
  const activeIndex = Math.min(
  Math.floor(position),
  cards.length - 1
);

const localProgress = position - activeIndex;


if (transitions > 0 && activeIndex < cards.length - 1) {
  if (rollLayerIndex !== activeIndex) {
    createRollLayer(cards[activeIndex], activeIndex);
  }

  poseRoll(localProgress, cards[activeIndex]);
} else {
  if (rollLayer) {
    rollLayer.remove();
    rollLayer = null;
    rollLayerIndex = -1;
  }

const lastCard = cards[cards.length - 1];
const cardRect = lastCard.getBoundingClientRect();
const sceneRect = scene.getBoundingClientRect();

roller.style.left = `${cardRect.left - sceneRect.left}px`;  roller.style.setProperty("--roll-width", "48px");
  rollEdge.style.opacity = "0";
}

 cards.forEach((card, i) => {
  if (rollLayer && rollLayerIndex === i) {
    card.style.visibility = "hidden";
    card.style.opacity = "0";
  } else if (i === activeIndex) {
    card.style.visibility = "visible";
    card.style.opacity = "1";
  } else {
    card.style.visibility = "hidden";
    card.style.opacity = "0";
  }

  card.style.transform = "translate(-50%, -50%)";
});
}

function measureStory() {
  if (!storySection) return;

  const cards = cardsContainer.querySelectorAll(".era-story__card");
  const currentCard = cards[storyIndex];
const cardRect = currentCard.getBoundingClientRect();
const sceneRect = scene.getBoundingClientRect();

roller.style.top = `${cardRect.top - sceneRect.top}px`;
roller.style.height = `${cardRect.height}px`;
 storySection.style.height = `${window.innerHeight * 2}px`;

  updateStory();
}
  

  function measure() {
    travel = Math.max(0, track.scrollWidth - window.innerWidth);
    section.style.height = `${window.innerHeight + travel * 1.15}px`;
    update();
     measureStory();
  }

  function update() {
    const r = section.getBoundingClientRect();
    const span = r.height - window.innerHeight;
    const p = reduce ? 1 : span > 0 ? clamp(-r.top / span) : 1;

    track.style.transform = `translateX(${(getComputedStyle(track).direction === "rtl" ? 1 : -1) * p * travel}px)`;
    line.style.transform = `scaleX(${clamp(p / 0.92)})`;

    const n = stops.length;
    stops.forEach((stop, i) => {
      const start = 0.04 + (i / n) * 0.78;
      const local = clamp((p - start) / 0.16);
      const text = clamp((local - 0.35) / 0.65);
      stop.style.setProperty("--grow", local.toFixed(3));
      stop.style.setProperty("--reveal", text.toFixed(3));
    });
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  if (document.fonts) document.fonts.ready.then(measure);
  $("eraImage").addEventListener("load", measure);

measureStory();
  measure();
   // =========================================
// AUTO STORY ROLL — التقليب التلقائي
// =========================================

const wait = async (ms) => {
  const start = Date.now();

  while (Date.now() - start < ms) {
    if (autoCancelled) return false;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  return !autoCancelled;
};

async function startAutomaticStory() {
  if (autoStarted || !cards.length) return;

  autoStarted = true;
  autoPlaying = true;
  acc = 0;

  try {
    // الانتقال من الكارد الأول حتى الأخير
   for (let i = storyIndex + 1; i < cards.length; i++) {

  const shouldContinue = await wait(2200);

  if (!shouldContinue || autoCancelled) break;

  await go(i);

  if (autoCancelled) break;
}

  } finally {
    autoPlaying = false;
    autoCompleted = true;

    // تثبيت آخر كارد
    const finalCard = cards[cards.length - 1];

    finalCard.style.visibility = "visible";
    finalCard.style.opacity = "1";

    cards.forEach((card, i) => {
      if (i !== cards.length - 1) {
        card.style.visibility = "hidden";
        card.style.opacity = "0";
      }
    });

    rollEdge.style.opacity = "0";
  }
}

// بدء الحركة عند ظهور قسم العصر
const storyObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && !autoStarted) {
        observer.disconnect();
        startAutomaticStory();
      }
    });
  },
  {
    threshold: 0.1
  }
);

storyObserver.observe(storySection);
const gallery = document.querySelector(".era-evidence__gallery");

if (gallery) {
  const controls = gallery.querySelector(".era-evidence__controls");
  const evidence = Array.isArray(era.evidence) ? era.evidence : [];

  gallery.querySelectorAll(".era-evidence__card").forEach((card) => {
    card.remove();
  });

  evidence.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "era-evidence__card";

    const image = document.createElement("div");
    image.className = "era-evidence__image";

    const img = document.createElement("img");
    img.src = item.image;
    img.alt = item.title || `الشاهد ${index + 1}`;

    image.appendChild(img);

    const info = document.createElement("div");
    info.className = "era-evidence__info";

    const title = document.createElement("h3");
    title.textContent = item.title || "";

    const text = document.createElement("p");
    text.textContent = item.text || "";

    const source = document.createElement("span");
    source.className = "era-evidence__source";
    source.textContent = item.source || "";

    info.appendChild(title);
    info.appendChild(text);
    info.appendChild(source);

    card.appendChild(image);
    card.appendChild(info);

    gallery.insertBefore(card, controls);
  });

  const cards = [...gallery.querySelectorAll(".era-evidence__card")];
  const nextBtn = gallery.querySelector(".era-evidence__next");
  const prevBtn = gallery.querySelector(".era-evidence__prev");
  const currentCounter = gallery.querySelector(".current");
  const totalCounter = gallery.querySelector(".total");

  let currentIndex = 0;
  let isAnimating = false;

  if (totalCounter) {
    totalCounter.textContent = String(cards.length).padStart(2, "0");
  }

  function updateCards() {
    cards.forEach((card, i) => {
      card.classList.remove("is-active", "is-next", "is-prev", "is-leaving");

      if (i === currentIndex) {
        card.classList.add("is-active");
      } else if (i === (currentIndex + 1) % cards.length) {
        card.classList.add("is-next");
      } else if (i === (currentIndex - 1 + cards.length) % cards.length) {
        card.classList.add("is-prev");
      }
    });

    if (currentCounter) {
      currentCounter.textContent = String(currentIndex + 1).padStart(2, "0");
    }
  }

  function moveCard(direction) {
    if (isAnimating || cards.length < 2) return;

    isAnimating = true;

    const oldCard = cards[currentIndex];

    oldCard.classList.remove("is-active");
    oldCard.classList.add("is-leaving");

    currentIndex = (currentIndex + direction + cards.length) % cards.length;

    updateCards();

    setTimeout(() => {
      oldCard.classList.remove("is-leaving");
      isAnimating = false;
    }, 850);
  }

  if (cards.length && nextBtn && prevBtn) {
    nextBtn.addEventListener("click", () => moveCard(1));
    prevBtn.addEventListener("click", () => moveCard(-1));

    updateCards();
  } else if (currentCounter) {
    currentCounter.textContent = "00";
  }
}

})();
