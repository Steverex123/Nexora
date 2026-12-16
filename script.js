
const header = document.getElementById("header");
const scrollProgress = document.querySelector(".scroll-progress");
const scrollProgressFill = document.querySelector(".scroll-progress-fill");

let progressFrame = 0;

function updateScrollProgress() {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0
        ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
        : 0;

    scrollProgressFill.style.width = `${progress}%`;
    scrollProgress.setAttribute("aria-valuenow", Math.round(progress).toString());
    progressFrame = 0;
}

window.addEventListener("scroll", () => {
    if (!progressFrame) {
        progressFrame = requestAnimationFrame(updateScrollProgress);
    }
}, { passive: true });

window.addEventListener("resize", updateScrollProgress);
updateScrollProgress();

const menuToggle = document.getElementById("menuToggle");
const closeMenu = document.getElementById("closeMenu");
const mobileMenu = document.getElementById("mobileMenu");
const menuOverlay = document.getElementById("menuOverlay");


// SCROLL ANIMATION

let isScrolled = false;
let ticking = false;

function updateHeader() {
    const scrollY = window.scrollY;

    if (!isScrolled && scrollY > 100) {
        isScrolled = true;
        header.classList.add("scrolled");
    }

    if (isScrolled && scrollY < 60) {
        isScrolled = false;
        header.classList.remove("scrolled");
    }

    ticking = false;
}

window.addEventListener("scroll", () => {
    if (!ticking) {
        requestAnimationFrame(updateHeader);
        ticking = true;
    }
}, { passive: true });

updateHeader();



// OPEN MOBILE MENU

function openMenu() {
    mobileMenu.classList.add("active");
    menuOverlay.classList.add("active");
    menuToggle.classList.add("active");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    document.body.style.overflow = "hidden";
}


// CLOSE MOBILE MENU

function closeMobileMenu() {
    mobileMenu.classList.remove("active");
    menuOverlay.classList.remove("active");
    menuToggle.classList.remove("active");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    document.body.style.overflow = "";
}


// EVENT LISTENERS

menuToggle.addEventListener("click", openMenu);

closeMenu.addEventListener("click", closeMobileMenu);

menuOverlay.addEventListener("click", closeMobileMenu);


// CLOSE WHEN CLICKING NAVIGATION LINKS

document.querySelectorAll(".mobile-nav a, .mobile-contact")
    .forEach(link => {
        link.addEventListener("click", closeMobileMenu);
    });


// CLOSE WITH ESCAPE KEY

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeMobileMenu();
    }
});

const cursorDot = document.querySelector(".cursor-dot");
const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll('a[href="#services"], a[href="#work"], a[href="#about"]')
    .forEach(link => {
        link.addEventListener("click", event => {
            const target = document.querySelector(link.getAttribute("href"));
            if (!target) {
                return;
            }

            event.preventDefault();
            target.scrollIntoView({
                behavior: reducedMotion.matches ? "auto" : "smooth",
                block: "start"
            });
        });
    });

let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;
let cursorFrame = 0;

document.addEventListener("mousemove", (e) => {
    if (coarsePointer.matches) {
        return;
    }

    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!cursorFrame) {
        cursorFrame = requestAnimationFrame(animateCursor);
    }
});

function animateCursor() {
    const smoothing = reducedMotion.matches ? 1 : 0.22;
    cursorX += (mouseX - cursorX) * smoothing;
    cursorY += (mouseY - cursorY) * smoothing;

    cursorDot.style.transform =
        `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;

    const remaining = Math.abs(mouseX - cursorX) + Math.abs(mouseY - cursorY);
    if (remaining > 0.5) {
        cursorFrame = requestAnimationFrame(animateCursor);
    } else {
        cursorFrame = 0;
    }
}

document.querySelectorAll(".header .desktop-nav a, .header .contact-btn").forEach(link => {
    link.addEventListener("mouseenter", () => {
        cursorDot.classList.add("active");
    });

    link.addEventListener("mouseleave", () => {
        cursorDot.classList.remove("active");
    });
});

const hero = document.querySelector(".hero");

hero.addEventListener("mouseenter", () => {
    cursorDot.classList.add("visible");
});

hero.addEventListener("mouseleave", () => {
    cursorDot.classList.remove("visible");
});


// SERVICE CARD SCROLL ENTRANCE

const spotlightSection = document.querySelector(".service-spotlight");
const spotlightCards = document.querySelectorAll(".spotlight-card");

if (spotlightSection && spotlightCards.length &&
    window.gsap && window.ScrollTrigger &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.registerPlugin(ScrollTrigger);

    spotlightCards.forEach((card, index) => {
        gsap.fromTo(card, {
            x: index < spotlightCards.length / 2 ? -90 : 90,
            y: 30,
            opacity: 0
        }, {
            x: 0,
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: "power3.out",
            clearProps: "opacity,transform",
            scrollTrigger: {
                trigger: card,
                start: "top 88%",
                once: true
            }
        });
    });
}


// WORD-BY-WORD STAGGERED REVEAL

const wordRevealText = document.querySelector(".word-reveal-text");

if (wordRevealText) {
    const description = wordRevealText.textContent.trim();
    const words = description.split(/\s+/);

    wordRevealText.setAttribute("aria-label", description);
    wordRevealText.replaceChildren(...words.flatMap((word, index) => {
        const wordElement = document.createElement("span");
        wordElement.className = "word-reveal-word";
        wordElement.textContent = word;
        wordElement.setAttribute("aria-hidden", "true");
        wordElement.style.transitionDelay = `${index * 120}ms`;

        return index < words.length - 1
            ? [wordElement, document.createTextNode(" ")]
            : [wordElement];
    }));

    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
        wordRevealText.closest(".word-reveal-section").classList.add("is-revealed");
    } else {
        const revealObserver = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                wordRevealText.closest(".word-reveal-section").classList.add("is-revealed");
                revealObserver.disconnect();
            }
        }, { threshold: 0.2 });

        wordRevealText.closest(".word-reveal-section").classList.add("is-reveal-ready");
        revealObserver.observe(wordRevealText);
    }
}


// FAQ ACCORDION

document.querySelectorAll(".faq-question").forEach(question => {
    question.addEventListener("click", () => {
        const item = question.closest(".faq-item");
        const answer = item.querySelector(".faq-answer");
        const isOpen = item.classList.contains("active");

        document.querySelectorAll(".faq-item").forEach(otherItem => {
            otherItem.classList.remove("active");
            otherItem.querySelector(".faq-question").setAttribute("aria-expanded", "false");
            otherItem.querySelector(".faq-answer").hidden = true;
        });

        if (!isOpen) {
            item.classList.add("active");
            question.setAttribute("aria-expanded", "true");
            answer.hidden = false;
        }
    });
});