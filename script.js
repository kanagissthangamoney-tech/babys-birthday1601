// ========================================
// FIRST-SCREEN TREASURE CHEST INTRO
// ========================================

const openingScreen = document.getElementById("openingScreen");
const openTreasureChestButton = document.getElementById("openTreasureChest");
let treasureChestOpened = false;

function launchChestFireworks() {
    if (!openingScreen) return;

    const colours = ["#f5dfb6", "#e5c58e", "#ff7899", "#ffffff", "#d98aa5"];

    for (let burst = 0; burst < 7; burst++) {
        window.setTimeout(() => {
            const firework = document.createElement("span");
            firework.className = "chest-firework";
            firework.style.left = `${12 + Math.random() * 76}%`;
            firework.style.top = `${15 + Math.random() * 55}%`;
            firework.style.setProperty("--firework-colour", colours[burst % colours.length]);
            openingScreen.appendChild(firework);

            window.setTimeout(() => firework.remove(), 1300);
        }, burst * 150);
    }

    for (let i = 0; i < 28; i++) {
        const sparkle = document.createElement("span");
        sparkle.className = "chest-confetti";
        sparkle.textContent = ["♡", "✦", "♥", "✧"][i % 4];
        sparkle.style.left = `${Math.random() * 100}%`;
        sparkle.style.setProperty("--fall-duration", `${1.5 + Math.random() * 1.5}s`);
        sparkle.style.setProperty("--fall-delay", `${Math.random() * 0.5}s`);
        openingScreen.appendChild(sparkle);

        window.setTimeout(() => sparkle.remove(), 3500);
    }
}

if (openingScreen && openTreasureChestButton) {
    openTreasureChestButton.addEventListener("click", () => {
        if (treasureChestOpened) return;

        treasureChestOpened = true;
        openingScreen.classList.add("is-opening");
        openingScreen.setAttribute("aria-hidden", "true");

        const openingHint = document.getElementById("openingHint");
        if (openingHint) {
            openingHint.textContent = "A little world made just for you... ♡";
        }

        launchChestFireworks();

        window.setTimeout(() => {
            openingScreen.classList.add("is-hidden");
            window.setTimeout(() => openingScreen.remove(), 800);
        }, 1800);
    });
}


// ========================================
// CHAPTER NAVIGATION
// ========================================

const chapters = Array.from(document.querySelectorAll(".chapter"));
const dots = Array.from(document.querySelectorAll(".dot"));
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");

let currentChapter = 0;

function showChapter(index) {
    if (index < 0 || index >= chapters.length) return;

    chapters.forEach((chapter, i) => {
        chapter.classList.toggle("active", i === index);
        chapter.setAttribute("aria-hidden", i === index ? "false" : "true");
        if (i === index) chapter.scrollTop = 0;
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle("active-dot", i === index);
    });

    currentChapter = index;

    if (prevButton) {
        prevButton.disabled = currentChapter === 0;
        prevButton.textContent = "Previous";
    }

    if (nextButton) {
        nextButton.disabled = currentChapter === chapters.length - 1;
        nextButton.textContent = "Next";
    }

    // Pause the personal video if he leaves its page.
    if (ourVideo && index !== chapters.findIndex(chapter => chapter.id === "our-video")) {
        ourVideo.pause();
    }

    // Start each letter's typewriter effect when its page is opened.
    if (chapters[index].id === "letter") {
        startTypewriter(".letter-text", "replayLetter");
    }

    if (chapters[index].id === "birthday-letter") {
        startTypewriter(".second-letter-text", "replayBirthdayLetter");
    }
}

if (prevButton) {
    prevButton.addEventListener("click", () => showChapter(currentChapter - 1));
}

if (nextButton) {
    nextButton.addEventListener("click", () => showChapter(currentChapter + 1));
}

dots.forEach((dot) => {
    dot.addEventListener("click", () => showChapter(Number(dot.dataset.chapter)));
});

document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.go);
        const index = chapters.indexOf(target);
        if (index !== -1) showChapter(index);
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") showChapter(currentChapter + 1);
    if (event.key === "ArrowLeft") showChapter(currentChapter - 1);
});


// ========================================
// GIFT BOX OPENING
// ========================================

const giftBox = document.getElementById("giftBox");
const openGiftBoxButton = document.getElementById("openGiftBox");
let giftOpened = false;

if (openGiftBoxButton && giftBox) {
    openGiftBoxButton.addEventListener("click", () => {
        if (giftOpened) return;

        giftOpened = true;
        giftBox.classList.add("gift-open");
        openGiftBoxButton.textContent = "A little magic for you... ♡";
        openGiftBoxButton.disabled = true;

        window.setTimeout(() => {
            const greetingIndex = chapters.findIndex(chapter => chapter.id === "birthday-greeting");
            showChapter(greetingIndex);
        }, 1450);
    });
}


// ========================================
// SCRAPBOOK PHOTO FLIP
// ========================================

document.querySelectorAll(".scrap-card").forEach((card) => {
    card.addEventListener("click", () => card.classList.toggle("open"));

    card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            card.classList.toggle("open");
        }
    });
});


// ========================================
// TYPEWRITER LETTERS
// ========================================

const typewriterRuns = new Map();

function startTypewriter(containerSelector, replayButtonId) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const oldRun = typewriterRuns.get(containerSelector);
    if (oldRun) window.clearTimeout(oldRun);

    const paragraphs = Array.from(container.querySelectorAll("p"));

    const fullTexts = paragraphs.map((paragraph) => {
        if (!paragraph.dataset.fullText) {
            paragraph.dataset.fullText = paragraph.innerText.trim();
        }
        return paragraph.dataset.fullText;
    });

    paragraphs.forEach((paragraph) => {
        paragraph.textContent = "";
        paragraph.classList.add("typing-paragraph");
    });

    const replayButton = document.getElementById(replayButtonId);
    if (replayButton) replayButton.disabled = true;

    let paragraphIndex = 0;
    let characterIndex = 0;
    let timerId;

    function typeNextCharacter() {
        if (paragraphIndex >= paragraphs.length) {
            if (replayButton) replayButton.disabled = false;
            typewriterRuns.delete(containerSelector);
            return;
        }

        const paragraph = paragraphs[paragraphIndex];
        const text = fullTexts[paragraphIndex];

        paragraph.textContent = text.slice(0, characterIndex + 1);
        characterIndex++;

        if (characterIndex >= text.length) {
            paragraphIndex++;
            characterIndex = 0;
            timerId = window.setTimeout(typeNextCharacter, 260);
        } else {
            timerId = window.setTimeout(typeNextCharacter, 13);
        }

        typewriterRuns.set(containerSelector, timerId);
    }

    typeNextCharacter();
}

const replayLetter = document.getElementById("replayLetter");

if (replayLetter) {
    replayLetter.addEventListener("click", () => {
        startTypewriter(".letter-text", "replayLetter");
    });
}

const replayBirthdayLetter = document.getElementById("replayBirthdayLetter");

if (replayBirthdayLetter) {
    replayBirthdayLetter.addEventListener("click", () => {
        startTypewriter(".second-letter-text", "replayBirthdayLetter");
    });
}


// ========================================
// BACKGROUND MUSIC & VIDEO
// Music plays continuously throughout the website.
// It pauses only while the video is playing.
// ========================================

const backgroundMusic = document.getElementById("backgroundMusic");
const ourVideo = document.getElementById("ourVideo");

if (backgroundMusic) {
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.35;

    function startMusic() {
        if (ourVideo && !ourVideo.paused) return;

        backgroundMusic.play().catch(() => {
            // Browser may require the visitor to interact first.
        });
    }

    // Start music after the visitor interacts with the website.
    document.addEventListener("click", startMusic, { once: true });
    document.addEventListener("keydown", startMusic, { once: true });

    // Keep music playing if it unexpectedly pauses,
    // except while the video is playing.
    backgroundMusic.addEventListener("pause", () => {
        if (!ourVideo || ourVideo.paused || ourVideo.ended) {
            backgroundMusic.play().catch(() => {});
        }
    });
}

if (ourVideo && backgroundMusic) {
    ourVideo.addEventListener("play", () => {
        backgroundMusic.pause();
    });

    ourVideo.addEventListener("pause", () => {
        backgroundMusic.play().catch(() => {});
    });

    ourVideo.addEventListener("ended", () => {
        backgroundMusic.play().catch(() => {});
    });
}


// ========================================
// FLOATING HEARTS ONLY ON THE MAIN WEBSITE
// ========================================

const floatingDecor = document.getElementById("floatingDecor");
const heartSymbols = ["♡", "♥", "❤", "ღ"];

function createFloatingHeart() {
    if (!floatingDecor) return;

    const heart = document.createElement("span");
    heart.className = "floating-piece";
    heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];

    const size = Math.random() * 18 + 12;
    const duration = Math.random() * 5 + 7;

    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.animationDuration = `${duration}s`;

    floatingDecor.appendChild(heart);
    window.setTimeout(() => heart.remove(), duration * 1000 + 500);
}

window.setInterval(createFloatingHeart, 650);

for (let i = 0; i < 5; i++) {
    window.setTimeout(createFloatingHeart, i * 500);
}


// ========================================
// WELCOME COUNTDOWN — 16 JANUARY 2027
// ========================================

const countdownDays = document.getElementById("countdownDays");
const countdownHours = document.getElementById("countdownHours");
const countdownMinutes = document.getElementById("countdownMinutes");
const countdownSeconds = document.getElementById("countdownSeconds");
const countdownMessage = document.getElementById("countdownMessage");
const birthdayCountdown = document.getElementById("birthdayCountdown");

const birthdayDate = new Date(2027, 0, 16, 0, 0, 0);

function updateCountdown() {
    if (!countdownDays || !countdownHours || !countdownMinutes ||
        !countdownSeconds || !countdownMessage || !birthdayCountdown) {
        return;
    }

    const now = new Date();
    const difference = birthdayDate.getTime() - now.getTime();

    if (difference <= 0) {
        countdownDays.textContent = "00";
        countdownHours.textContent = "00";
        countdownMinutes.textContent = "00";
        countdownSeconds.textContent = "00";
        countdownMessage.textContent = "It's your day, Baby! Happy Birthday! ♡";
        birthdayCountdown.classList.add("countdown-complete");
        return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    countdownDays.textContent = String(days).padStart(2, "0");
    countdownHours.textContent = String(hours).padStart(2, "0");
    countdownMinutes.textContent = String(minutes).padStart(2, "0");
    countdownSeconds.textContent = String(seconds).padStart(2, "0");
}

updateCountdown();
window.setInterval(updateCountdown, 1000);


// ========================================
// VIRTUAL CELEBRATION — COUNTDOWN & CANDLE
// ========================================

const blowCandleButton = document.getElementById("blowCandleButton");
const candleCountdown = document.getElementById("candleCountdown");
const candleFlame = document.getElementById("candleFlame");
const celebrationMessage = document.getElementById("celebrationMessage");
const celebrationContinue = document.getElementById("celebrationContinue");
let candleBlown = false;

if (blowCandleButton && candleCountdown && candleFlame &&
    celebrationMessage && celebrationContinue) {

    blowCandleButton.addEventListener("click", () => {
        if (candleBlown) return;

        candleBlown = true;
        blowCandleButton.disabled = true;
        blowCandleButton.textContent = "Make your wish, Baby ♡";

        let count = 3;
        candleCountdown.textContent = String(count);

        const countTimer = window.setInterval(() => {
            count--;

            if (count > 0) {
                candleCountdown.textContent = String(count);
            } else {
                window.clearInterval(countTimer);
                candleCountdown.textContent = "Wish made! ♡";
                candleFlame.classList.add("flame-out");

                celebrationMessage.textContent =
                    "HAPPY BIRTHDAY, MY LOVE! Sending you a thousand kisses and the biggest hug. ♡";

                celebrationContinue.hidden = false;
                celebrationContinue.classList.add("continue-reveal");
                blowCandleButton.textContent = "Your wish is on its way ✨";
            }
        }, 1000);
    });
}


// ========================================
// ONE LAST KISS
// ========================================

const finalKissButton = document.getElementById("finalKissButton");
const finalKissMessage = document.getElementById("finalKissMessage");

if (finalKissButton && finalKissMessage) {
    finalKissButton.addEventListener("click", () => {
        finalKissMessage.textContent =
            "MUAHHH! 💋💋💋 Consider yourself kissed a million times.";

        finalKissMessage.classList.remove("kiss-message-pop");
        void finalKissMessage.offsetWidth;
        finalKissMessage.classList.add("kiss-message-pop");

        finalKissButton.textContent = "One more? 💋";
    });
}


// Set the initial chapter and navigation state.
showChapter(0);