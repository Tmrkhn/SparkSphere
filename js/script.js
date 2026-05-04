gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.getElementById("header");
const heroSection = document.getElementById("hero");
const mobileOverlay = document.getElementById("mobileOverlay");
const hamburger = document.getElementById("hamburger");
const navLinks = document.querySelectorAll(".nav-link");
const counters = document.querySelectorAll(".counter");
const langButtons = document.querySelectorAll(".lang-btn");
const form = document.getElementById("contactForm");
const formSuccess = document.getElementById("formSuccess");
const phoneInput = document.getElementById("fphone");
const formSubmitButton = document.getElementById("formSubmit");
const heroVideo = document.getElementById("heroVideo");
const showcaseVideo = document.getElementById("showcaseVideo");
const cursorDot = document.getElementById("cursorDot");
const cursorRing = document.getElementById("cursorRing");
const clickables = document.querySelectorAll("a, button, .service-card, .product-card, .team-card");
const navItems = document.querySelectorAll(".nav__link");
let activeLang = "ru";

const TELEGRAM_BOT_TOKEN = "8679713148:AAEnxN8laoaV9kLbPFHUN88cFSLVCavul0M";
const TELEGRAM_CHAT_ID = "845603156";

// Smooth scrolling with Lenis (safe fallback)
let lenis = null;
try {
  if (typeof Lenis !== "undefined") {
    lenis = new Lenis({
      smoothWheel: true,
      duration: 1.25,
      wheelMultiplier: 0.95,
      lerp: 0.075
    });

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    lenis.on("scroll", ScrollTrigger.update);
  }
} catch (error) {
  lenis = null;
}

// Sticky header blur only after hero section
function updateHeaderState() {
  const y = window.scrollY || document.documentElement.scrollTop || 0;
  const passedHero = !heroSection || heroSection.getBoundingClientRect().bottom <= (header?.offsetHeight || 84);
  header.classList.toggle("scrolled", y > 50 && passedHero);
}

window.addEventListener("scroll", updateHeaderState);
window.addEventListener("resize", updateHeaderState);

// Smooth in-page navigation
function getHeaderOffset() {
  return -(header?.offsetHeight || 80) + -6;
}

function smoothScrollTo(target) {
  if (lenis) {
    lenis.scrollTo(target, {
      offset: getHeaderOffset(),
      duration: 1.45,
      lock: true,
      easing: (t) => 1 - Math.pow(1 - t, 3)
    });
    return;
  }

  gsap.to(window, {
    duration: 1.15,
    ease: "power3.out",
    scrollTo: {
      y: target,
      offsetY: Math.abs(getHeaderOffset())
    }
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    if (mobileOverlay.classList.contains("open")) toggleMobileMenu(false);
    smoothScrollTo(target);
  });
});

// Mobile menu
function toggleMobileMenu(force) {
  const isOpen = typeof force === "boolean" ? force : !mobileOverlay.classList.contains("open");
  mobileOverlay.classList.toggle("open", isOpen);
  hamburger.setAttribute("aria-expanded", String(isOpen));
  mobileOverlay.setAttribute("aria-hidden", String(!isOpen));
  document.body.style.overflow = isOpen ? "hidden" : "";
}

hamburger?.addEventListener("click", () => toggleMobileMenu());

// Language switcher
function applyLanguage(lang) {
  activeLang = lang;
  document.documentElement.lang = lang === "kz" ? "kk" : lang;

  document.querySelectorAll("[data-ru][data-en][data-kz]").forEach((node) => {
    node.textContent = node.dataset[lang] || node.dataset.ru;
  });

  langButtons.forEach((btn) => btn.classList.toggle("active", btn.dataset.lang === lang));
}

langButtons.forEach((button) => {
  button.addEventListener("click", () => applyLanguage(button.dataset.lang));
});

// Custom cursor
if (cursorDot && cursorRing) {
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;
  });

  gsap.ticker.add(() => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
  });

  clickables.forEach((el) => {
    el.addEventListener("mouseenter", () => gsap.to(cursorRing, { scale: 1.6, duration: 0.18, ease: "power2.out" }));
    el.addEventListener("mouseleave", () => gsap.to(cursorRing, { scale: 1, duration: 0.18, ease: "power2.out" }));
  });
}

// Hero circuit line animation
if (!reduceMotion) {
  document.querySelectorAll(".circuit-line, .circuit-path").forEach((line, index) => {
    const len = line.getTotalLength ? line.getTotalLength() : 600;
    line.style.strokeDasharray = `${len}`;
    line.style.strokeDashoffset = `${len}`;
    gsap.to(line, {
      strokeDashoffset: 0,
      duration: 1.8,
      delay: 0.12 * index,
      ease: "power2.out"
    });
  });
}

// Hero video scroll-driven playback
function initHeroVideo() {
  if (!heroVideo) return;
  heroVideo.muted = true;
  heroVideo.loop = false;
  heroVideo.preload = "auto";

  const playSafe = () => {
    const promise = heroVideo.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {});
    }
  };

  playSafe();
  heroVideo.addEventListener("loadedmetadata", () => {
    if (reduceMotion) {
      heroVideo.loop = true;
      playSafe();
      return;
    }
    if (!heroVideo.duration || Number.isNaN(heroVideo.duration)) return;

    heroVideo.pause();
    const scrubState = { targetTime: 0, currentTime: 0 };
    const duration = Math.max(0.01, heroVideo.duration - 0.05);

    const syncVideo = () => {
      scrubState.currentTime += (scrubState.targetTime - scrubState.currentTime) * 0.14;
      if (Math.abs(scrubState.targetTime - scrubState.currentTime) > 0.001 && heroVideo.readyState >= 2) {
        heroVideo.currentTime = scrubState.currentTime;
      }
      requestAnimationFrame(syncVideo);
    };
    requestAnimationFrame(syncVideo);

    ScrollTrigger.create({
      trigger: "#hero",
      start: "top top",
      end: "+=2200",
      pin: true,
      pinSpacing: true,
      scrub: 1.4,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        scrubState.targetTime = duration * self.progress;
      }
    });
  }, { once: true });
}

function initShowcaseVideo() {
  if (!showcaseVideo) return;
  showcaseVideo.muted = true;
  showcaseVideo.loop = false;
  showcaseVideo.preload = "auto";

  const playSafe = () => {
    const promise = showcaseVideo.play();
    if (promise && typeof promise.catch === "function") {
      promise.catch(() => {});
    }
  };

  playSafe();
  showcaseVideo.addEventListener("loadedmetadata", () => {
    if (!showcaseVideo.duration || Number.isNaN(showcaseVideo.duration)) return;

    if (reduceMotion) {
      showcaseVideo.loop = true;
      playSafe();
      return;
    }

    showcaseVideo.pause();
    const scrubState = { targetTime: 0, currentTime: 0 };
    const duration = Math.max(0.01, showcaseVideo.duration - 0.05);

    const syncVideo = () => {
      scrubState.currentTime += (scrubState.targetTime - scrubState.currentTime) * 0.16;
      if (Math.abs(scrubState.targetTime - scrubState.currentTime) > 0.001 && showcaseVideo.readyState >= 2) {
        showcaseVideo.currentTime = scrubState.currentTime;
      }
      requestAnimationFrame(syncVideo);
    };
    requestAnimationFrame(syncVideo);

    ScrollTrigger.create({
      trigger: "#showcase",
      start: () => {
        const headerOffset = (header?.offsetHeight || 80) * 0.95;
        return `center center+=${headerOffset}`;
      },
      end: "+=1600",
      pin: true,
      pinSpacing: true,
      scrub: 1.1,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        scrubState.targetTime = duration * self.progress;
      }
    });
  }, { once: true });
}

// Living 3D background in hero
function initHeroThree() {
  const heroThree = document.getElementById("heroThree");
  if (heroVideo) return;
  if (!heroThree || typeof THREE === "undefined" || reduceMotion) return;
  if (heroThree.clientWidth === 0 || heroThree.clientHeight === 0) return;

  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, heroThree.clientWidth / heroThree.clientHeight, 0.1, 1000);
    camera.position.z = 22;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(heroThree.clientWidth, heroThree.clientHeight);
    heroThree.appendChild(renderer.domElement);

    const pointsCount = 240;
    const positionArray = new Float32Array(pointsCount * 3);
    const basePositions = [];

    for (let i = 0; i < pointsCount; i += 1) {
      const x = (Math.random() - 0.5) * 34;
      const y = (Math.random() - 0.5) * 18;
      const z = (Math.random() - 0.5) * 6;
      positionArray[i * 3] = x;
      positionArray[i * 3 + 1] = y;
      positionArray[i * 3 + 2] = z;
      basePositions.push({ x, y, z, seed: Math.random() * Math.PI * 2 });
    }

    const pointsGeometry = new THREE.BufferGeometry();
    pointsGeometry.setAttribute("position", new THREE.BufferAttribute(positionArray, 3));
    const pointsMaterial = new THREE.PointsMaterial({
      color: 0x22c55e,
      size: 0.08,
      transparent: true,
      opacity: 0.7
    });
    const points = new THREE.Points(pointsGeometry, pointsMaterial);
    scene.add(points);

    const lineGeometry = new THREE.BufferGeometry();
    const linePositions = new Float32Array(pointsCount * 3);
    lineGeometry.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.14
    });
    const line = new THREE.Line(lineGeometry, lineMaterial);
    scene.add(line);

    const clock = new THREE.Clock();
    const onResize = () => {
      if (!heroThree.clientWidth || !heroThree.clientHeight) return;
      camera.aspect = heroThree.clientWidth / heroThree.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(heroThree.clientWidth, heroThree.clientHeight);
    };
    window.addEventListener("resize", onResize);

    function animate() {
      const t = clock.getElapsedTime();
      const attr = pointsGeometry.attributes.position.array;
      const lineAttr = lineGeometry.attributes.position.array;

      basePositions.forEach((dot, index) => {
        const i = index * 3;
        attr[i] = dot.x + Math.sin(t * 0.45 + dot.seed) * 0.18;
        attr[i + 1] = dot.y + Math.cos(t * 0.35 + dot.seed) * 0.24;
        attr[i + 2] = dot.z + Math.sin(t * 0.25 + dot.seed) * 0.14;

        lineAttr[i] = attr[i] * 0.7;
        lineAttr[i + 1] = attr[i + 1] * 0.7;
        lineAttr[i + 2] = attr[i + 2] * 0.7;
      });

      pointsGeometry.attributes.position.needsUpdate = true;
      lineGeometry.attributes.position.needsUpdate = true;

      points.rotation.y = t * 0.04;
      line.rotation.y = -t * 0.022;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }

    animate();
  } catch (error) {
    // keep page animations and smooth scroll working even if WebGL fails
  }
}

// Generic stagger reveals
if (!reduceMotion) {
  gsap.fromTo(".gsap-fade", {
    y: 30,
    autoAlpha: 0
  }, {
    y: 0,
    autoAlpha: 1,
    duration: 0.9,
    stagger: 0.12,
    ease: "power2.out",
    delay: 0.15,
    immediateRender: false
  });

  const revealItems = gsap.utils.toArray(".gsap-reveal");
  gsap.set(revealItems, { autoAlpha: 0, y: 34 });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      gsap.to(entry.target, {
        y: 0,
        autoAlpha: 1,
        duration: 0.82,
        ease: "power3.out"
      });
      observer.unobserve(entry.target);
    });
  }, {
    threshold: 0.12,
    rootMargin: "0px 0px -8% 0px"
  });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  gsap.set(".gsap-reveal, .gsap-fade", { clearProps: "all", autoAlpha: 1, y: 0 });
}

// Highlight active nav section while scrolling (without ScrollTrigger)
const sections = Array.from(document.querySelectorAll("main section[id]"));
function updateActiveNav() {
  const offsetTop = (header?.offsetHeight || 80) + 120;
  const currentY = (window.scrollY || document.documentElement.scrollTop || 0) + offsetTop;
  let activeSectionId = sections[0]?.id || "";

  sections.forEach((section) => {
    if (currentY >= section.offsetTop) activeSectionId = section.id;
  });

  navItems.forEach((item) => {
    item.classList.toggle("active", item.getAttribute("href") === `#${activeSectionId}`);
  });
}
window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("resize", updateActiveNav);

// Counter animation (observer-based, one-time)
const counterObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const counter = entry.target;
    const target = Number(counter.dataset.target || 0);
    const suffix = counter.dataset.suffix || "";
    const data = { value: 0 };

    gsap.to(data, {
      value: target,
      duration: 1.8,
      ease: "power2.out",
      onUpdate: () => {
        counter.textContent = `${Math.round(data.value)}${suffix}`;
      }
    });
    observer.unobserve(counter);
  });
}, { threshold: 0.4 });

counters.forEach((counter) => counterObserver.observe(counter));

// Contact form interaction + SVG success stroke
function setInvalid(field, invalid) {
  const group = field.closest(".form-group");
  group?.classList.toggle("invalid", invalid);
}

function formatPhoneInput(rawValue) {
  const digits = rawValue.replace(/\D/g, "");
  let normalized = digits;
  if (!normalized.startsWith("7")) normalized = `7${normalized.replace(/^8/, "")}`;
  normalized = normalized.slice(0, 11);

  const rest = normalized.slice(1);
  let result = "+7";
  if (rest.length > 0) result += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) result += ")";
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;
  return result;
}

function normalizePhoneDigits(rawValue) {
  const digits = rawValue.replace(/\D/g, "");
  let normalized = digits;
  if (!normalized.startsWith("7")) normalized = `7${normalized.replace(/^8/, "")}`;
  return normalized.slice(0, 11);
}

function formatPhoneDigits(normalizedDigits) {
  const rest = normalizedDigits.slice(1);
  let result = "+7";
  if (rest.length > 0) result += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) result += ")";
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;
  return result;
}

function getDigitIndexFromCaret(value, caretPosition) {
  let digitsBeforeCaret = 0;
  for (let i = 0; i < caretPosition; i += 1) {
    if (/\d/.test(value[i])) digitsBeforeCaret += 1;
  }
  return digitsBeforeCaret;
}

function getCaretFromDigitIndex(value, digitIndex) {
  if (digitIndex <= 0) return 0;
  let digitCount = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (/\d/.test(value[i])) digitCount += 1;
    if (digitCount === digitIndex) return i + 1;
  }
  return value.length;
}

if (phoneInput) {
  phoneInput.value = "+7 ";

  phoneInput.addEventListener("input", () => {
    phoneInput.value = formatPhoneInput(phoneInput.value);
    setInvalid(phoneInput, false);
  });

  phoneInput.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const navigationKeys = ["Tab", "ArrowLeft", "ArrowRight", "Home", "End"];
    if (navigationKeys.includes(event.key)) return;

    const isDigit = /^\d$/.test(event.key);
    const isBackspace = event.key === "Backspace";
    const isDelete = event.key === "Delete";
    if (!isDigit && !isBackspace && !isDelete) {
      event.preventDefault();
      return;
    }

    const selectionStart = phoneInput.selectionStart ?? phoneInput.value.length;
    const selectionEnd = phoneInput.selectionEnd ?? selectionStart;
    let digits = normalizePhoneDigits(phoneInput.value);
    const startDigitIndex = getDigitIndexFromCaret(phoneInput.value, selectionStart);
    const endDigitIndex = getDigitIndexFromCaret(phoneInput.value, selectionEnd);
    const hasSelection = selectionEnd > selectionStart;
    let nextDigitIndex = startDigitIndex;

    if (hasSelection) {
      const safeStart = Math.max(1, startDigitIndex);
      const safeEnd = Math.max(safeStart, endDigitIndex);
      digits = `${digits.slice(0, safeStart)}${digits.slice(safeEnd)}`;
      nextDigitIndex = safeStart;
    }

    if (isBackspace && !hasSelection) {
      const removeIndex = startDigitIndex - 1;
      if (removeIndex >= 1) {
        digits = `${digits.slice(0, removeIndex)}${digits.slice(removeIndex + 1)}`;
        nextDigitIndex = removeIndex;
      }
    }

    if (isDelete && !hasSelection) {
      const removeIndex = startDigitIndex;
      if (removeIndex >= 1 && removeIndex < digits.length) {
        digits = `${digits.slice(0, removeIndex)}${digits.slice(removeIndex + 1)}`;
      }
      nextDigitIndex = Math.max(1, startDigitIndex);
    }

    if (isDigit) {
      const insertIndex = Math.max(1, nextDigitIndex);
      if (digits.length < 11) {
        digits = `${digits.slice(0, insertIndex)}${event.key}${digits.slice(insertIndex)}`;
        nextDigitIndex = insertIndex + 1;
      }
    }

    digits = normalizePhoneDigits(digits);
    const formatted = formatPhoneDigits(digits);
    phoneInput.value = formatted;
    const caretPos = getCaretFromDigitIndex(formatted, Math.max(1, nextDigitIndex));
    phoneInput.setSelectionRange(caretPos, caretPos);
    setInvalid(phoneInput, false);
    event.preventDefault();
  });

  phoneInput.addEventListener("focus", () => {
    if (!phoneInput.value.trim()) phoneInput.value = "+7 ";
    const caretPos = phoneInput.value.length;
    phoneInput.setSelectionRange(caretPos, caretPos);
  });
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const required = form.querySelectorAll("[required]");
  let hasError = false;

  required.forEach((input) => {
    let invalid = !input.value.trim();
    if (input.id === "fphone") {
      const phoneDigits = input.value.replace(/\D/g, "");
      invalid = phoneDigits.length !== 11 || !phoneDigits.startsWith("7");
    }
    setInvalid(input, invalid);
    if (invalid) hasError = true;
  });

  if (hasError) return;

  const nameValue = (document.getElementById("fname")?.value || "").trim();
  const phoneValue = (document.getElementById("fphone")?.value || "").trim();
  const messageValue = (document.getElementById("fmsg")?.value || "").trim();
  const dateValue = new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());

  const telegramText = [
    "🏗 Новая заявка Спарк Сфир Технолоджис!",
    `👤 Имя: ${nameValue}`,
    `📞 Телефон: ${phoneValue}`,
    `💬 Сообщение: ${messageValue || "Не указано"}`,
    `📅 Дата: ${dateValue}`
  ].join("\n");

  formSubmitButton?.setAttribute("disabled", "true");
  if (formSubmitButton) formSubmitButton.style.opacity = "0.75";

  try {
    const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: telegramText
      })
    });

    if (!response.ok) throw new Error("Telegram send failed");
  } catch (error) {
    formSubmitButton?.removeAttribute("disabled");
    if (formSubmitButton) formSubmitButton.style.opacity = "1";
    alert("Не удалось отправить заявку. Проверьте подключение и попробуйте снова.");
    return;
  }

  form.style.display = "none";
  formSuccess.classList.add("visible");
  formSuccess.setAttribute("aria-hidden", "false");

  if (!reduceMotion) {
    gsap.to(".success-check", {
      strokeDashoffset: 0,
      duration: 0.8,
      ease: "power2.out"
    });
  } else {
    const check = document.querySelector(".success-check");
    if (check) check.style.strokeDashoffset = "0";
  }
});

initHeroVideo();
initShowcaseVideo();
initHeroThree();
applyLanguage("ru");
updateActiveNav();
updateHeaderState();
