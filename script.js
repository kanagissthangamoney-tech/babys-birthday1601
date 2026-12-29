// ========================================
// FIRST-SCREEN TREASURE CHEST INTRO
// ========================================

const openingScreen = document.getElementById("openingScreen");
const openTreasureChestButton = document.getElementById("openTreasureChest");
let treasureChestOpened = false;

// Add gentle floating hearts to the chest intro only.
if (openingScreen) {
    const openingHeartSymbols = ["♡", "♥", "✧", "♡", "✦", "♥"];

    openingHeartSymbols.forEach((symbol, index) => {
        const heart = document.createElement("span");
        heart.className = "opening-heart";
        heart.textContent = symbol;
        heart.style.left = `${10 + index * 15}%`;
        heart.style.top = `${24 + (index % 3) * 19}%`;
        heart.style.setProperty("--heart-size", `${15 + (index % 3) * 6}px`);
        heart.style.setProperty("--heart-duration", `${4.5 + (index % 3) * 0.8}s`);
        heart.style.setProperty("--heart-delay", `${index * 0.45}s`);
        openingScreen.appendChild(heart);
    });
}

// Particle fireworks with pink and champagne trails.
function launchChestFireworks() {
    if (!openingScreen) return;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;z-index:120;pointer-events:none;";

    openingScreen.appendChild(canvas);

    const context = canvas.getContext("2d");

    if (!context) {
        canvas.remove();
        return;
    }

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const particles = [];
    const colours = [
        "#ff3d91",
        "#ff6bb5",
        "#ffb0d5",
        "#f6d58b",
        "#fff1d6"
    ];

    canvas.width = openingScreen.clientWidth * ratio;
    canvas.height = openingScreen.clientHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    function createBurst(x, y) {
        const colour = colours[Math.floor(Math.random() * colours.length)];
        const count = 90;

        for (let i = 0; i < count; i++) {
            const angle = Math.PI * 2 * i / count;
            const speed = 1.2 + Math.random() * 4.2;
            const life = 55 + Math.random() * 35;

            particles.push({
                x,
                y,
                oldX: x,
                oldY: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life,
                maxLife: life,
                colour,
                size: 0.8 + Math.random() * 1.5
            });
        }
    }

    const positions = [
        [.23, .30],
        [.73, .25],
        [.50, .19],
        [.34, .58],
        [.78, .58],
        [.53, .42]
    ];

    let burstsRemaining = positions.length;

    positions.forEach((point, index) => {
        window.setTimeout(() => {
            createBurst(
                openingScreen.clientWidth * point[0],
                openingScreen.clientHeight * point[1]
            );

            burstsRemaining--;
        }, index * 240);
    });

    function animate() {
        context.clearRect(
            0,
            0,
            openingScreen.clientWidth,
            openingScreen.clientHeight
        );

        for (let i = particles.length - 1; i >= 0; i--) {
            const particle = particles[i];

            particle.oldX = particle.x;
            particle.oldY = particle.y;

            particle.x += particle.vx;
            particle.y += particle.vy;

            particle.vy += .035;
            particle.vx *= .992;
            particle.vy *= .992;
            particle.life--;

            context.globalAlpha = Math.max(
                0,
                particle.life / particle.maxLife
            );

            context.beginPath();
            context.moveTo(particle.oldX, particle.oldY);
            context.lineTo(particle.x, particle.y);
            context.strokeStyle = particle.colour;
            context.lineWidth = particle.size;
            context.shadowBlur = 12;
            context.shadowColor = particle.colour;
            context.stroke();

            context.beginPath();
            context.arc(particle.x, particle.y, 1.5, 0, Math.PI * 2);
            context.fillStyle = particle.colour;
            context.fill();

            if (particle.life <= 0) {
                particles.splice(i, 1);
            }
        }

        context.globalAlpha = 1;
        context.shadowBlur = 0;

        if (particles.length || burstsRemaining) {
            window.requestAnimationFrame(animate);
        } else {
            canvas.remove();
        }
    }

    window.requestAnimationFrame(animate);
}

// Open the chest, start the music, and launch the fireworks.
if (openingScreen && openTreasureChestButton) {
    openTreasureChestButton.addEventListener("click", () => {
        if (treasureChestOpened) return;

        treasureChestOpened = true;

        const backgroundMusic = document.getElementById("backgroundMusic");

        if (backgroundMusic) {
            backgroundMusic.volume = 0.35;
            backgroundMusic.loop = true;
            backgroundMusic.play().catch(() => {});
        }

        launchChestFireworks();

        openingScreen.classList.add("is-opening");
        openingScreen.setAttribute("aria-hidden", "true");

        const openingHint = document.getElementById("openingHint");

        if (openingHint) {
            openingHint.textContent = "A little world made just for you... ♡";
        }

        window.setTimeout(() => {
            openingScreen.classList.add("is-hidden");

            window.setTimeout(() => {
                openingScreen.remove();
            }, 800);
        }, 1250);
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
        chapter.setAttribute(
            "aria-hidden",
            i === index ? "false" : "true"
        );

        if (i === index) {
            chapter.scrollTop = 0;
        }
    });

    dots.forEach((dot, i) => {
        dot.classList.toggle("active-dot", i === index);
    });

    currentChapter = index;

    prevButton.disabled = currentChapter === 0;
    nextButton.disabled = currentChapter === chapters.length - 1;

    prevButton.textContent = "Previous";
    nextButton.textContent = "Next";

    // Pause the personal video if he leaves its page.
    if (
        ourVideo &&
        index !== chapters.findIndex(chapter => chapter.id === "our-video")
    ) {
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

prevButton.addEventListener("click", () => {
    showChapter(currentChapter - 1);
});

nextButton.addEventListener("click", () => {
    showChapter(currentChapter + 1);
});

dots.forEach((dot) => {
    dot.addEventListener("click", () => {
        showChapter(Number(dot.dataset.chapter));
    });
});

document.querySelectorAll("[data-go]").forEach((button) => {
    button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.go);
        const index = chapters.indexOf(target);

        if (index !== -1) {
            showChapter(index);
        }
    });
});

document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
        showChapter(currentChapter + 1);
    }

    if (event.key === "ArrowLeft") {
        showChapter(currentChapter - 1);
    }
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
            showChapter(
                chapters.findIndex(
                    chapter => chapter.id === "birthday-greeting"
                )
            );
        }, 1450);
    });
}

// ========================================
// SCRAPBOOK PHOTO FLIP
// ========================================

document.querySelectorAll(".scrap-card").forEach((card) => {
    card.addEventListener("click", () => {
        card.classList.toggle("open");
    });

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

    // Stop an earlier run of this same letter.
    const oldRun = typewriterRuns.get(containerSelector);

    if (oldRun) {
        window.clearTimeout(oldRun);
    }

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

    if (replayButton) {
        replayButton.disabled = true;
    }

    let paragraphIndex = 0;
    let characterIndex = 0;
    let timerId;

    function typeNextCharacter() {
        if (paragraphIndex >= paragraphs.length) {
            if (replayButton) {
                replayButton.disabled = false;
            }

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
// Music starts after the chest is clicked.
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
    // Pause background music when the video starts.
    ourVideo.addEventListener("play", () => {
        backgroundMusic.pause();
    });

    // Resume background music if the video is paused.
    ourVideo.addEventListener("pause", () => {
        backgroundMusic.play().catch(() => {});
    });

    // Resume background music when the video finishes.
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

    heart.textContent =
        heartSymbols[Math.floor(Math.random() * heartSymbols.length)];

    const size = Math.random() * 18 + 12;
    const duration = Math.random() * 5 + 7;

    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${size}px`;
    heart.style.animationDuration = `${duration}s`;

    floatingDecor.appendChild(heart);

    window.setTimeout(() => {
        heart.remove();
    }, duration * 1000 + 500);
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

// Midnight at the start of 16 January 2027, in the visitor's local time.
const birthdayDate = new Date(2027, 0, 16, 0, 0, 0);

function updateCountdown() {
    const now = new Date();
    const difference = birthdayDate.getTime() - now.getTime();

    if (difference <= 0) {
        countdownDays.textContent = "00";
        countdownHours.textContent = "00";
        countdownMinutes.textContent = "00";
        countdownSeconds.textContent = "00";

        countdownMessage.textContent =
            "It's your day, Baby! Happy Birthday! ♡";

        birthdayCountdown.classList.add("countdown-complete");
        return;
    }

    const days = Math.floor(
        difference / (1000 * 60 * 60 * 24)
    );

    const hours = Math.floor(
        (difference / (1000 * 60 * 60)) % 24
    );

    const minutes = Math.floor(
        (difference / (1000 * 60)) % 60
    );

    const seconds = Math.floor(
        (difference / 1000) % 60
    );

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

if (blowCandleButton) {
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

                blowCandleButton.textContent =
                    "Your wish is on its way ✨";
            }
        }, 1000);
    });
}


// ========================================
// ONE LAST KISS
// ========================================

const finalKissButton = document.getElementById("finalKissButton");
const finalKissMessage = document.getElementById("finalKissMessage");

if (finalKissButton) {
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