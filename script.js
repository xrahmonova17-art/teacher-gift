
const hero = document.getElementById("hero");
const letterScreen = document.getElementById("letterScreen");
const impactScreen = document.getElementById("impactScreen");

const openLetter = document.getElementById("openLetter");
const continueBtn = document.getElementById("continueBtn");

const musicBtn = document.getElementById("musicBtn");
const musicText = document.getElementById("musicText");

const startGalaxy = document.getElementById("startGalaxy");
const galaxyIntro = document.getElementById("galaxyIntro");
const finalMessage = document.getElementById("finalMessage");
const replayBtn = document.getElementById("replayBtn");


// MUSIC
let musicStarted = false;

function startMusic() {
    if (musicStarted) return;

    const player = document.createElement("iframe");

    player.src =
        "https://www.youtube-nocookie.com/embed/-9vXF3qbdFE?autoplay=1&loop=1&playlist=-9vXF3qbdFE&controls=0&playsinline=1";

    player.allow = "autoplay; encrypted-media";
    player.style.position = "absolute";
    player.style.width = "1px";
    player.style.height = "1px";
    player.style.opacity = "0";

    document.body.appendChild(player);

    musicStarted = true;
    musicText.textContent = "Now playing ♡";
}


// PAGE NAVIGATION
openLetter.addEventListener("click", () => {
    startMusic();

    hero.classList.add("hidden");
    letterScreen.classList.remove("hidden");
    letterScreen.style.display = "flex";

    window.scrollTo({ top: 0, behavior: "smooth" });
});

musicBtn.addEventListener("click", startMusic);

continueBtn.addEventListener("click", () => {
    letterScreen.classList.add("hidden");

    impactScreen.classList.remove("hidden");
    impactScreen.style.display = "flex";

    window.scrollTo({ top: 0, behavior: "smooth" });

    prepareGalaxy();
});


// CANVAS
const canvas = document.getElementById("galaxyCanvas");
const ctx = canvas.getContext("2d", { alpha: true });

let width = 0;
let height = 0;
let dpr = 1;

let backgroundStars = [];
let galaxyParticles = [];
let imageParticles = [];

let animationFrame = null;
let galaxyStarted = false;
let formingImage = false;
let animationStart = 0;
let formationStart = 0;
let finaleShown = false;

const teacherImage = new Image();
teacherImage.src = "teacher.png";


// RESIZE CANVAS
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();

    width = rect.width;
    height = rect.height;

    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createBackgroundStars();
}


// BACKGROUND STARS
function createBackgroundStars() {
    backgroundStars = [];

    const count = Math.floor((width * height) / 1600);

    for (let i = 0; i < count; i++) {
        backgroundStars.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 1.4 + 0.3,
            alpha: Math.random() * 0.7 + 0.2,
            speed: Math.random() * 0.02 + 0.005
        });
    }
}

function drawBackground() {
    backgroundStars.forEach(star => {
        const alpha = star.alpha +
            Math.sin(performance.now() * star.speed) * 0.15;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 237, 207, ${Math.max(0.1, alpha)})`;
        ctx.fill();
    });
}


// GALAXY PARTICLES
function createGalaxy() {
    galaxyParticles = [];

    const centerX = width / 2;
    const centerY = height / 2;

    const count = 1300;

    for (let i = 0; i < count; i++) {
        const arm = i % 4;
        const distance = Math.random() * Math.min(width, height) * 0.43;

        const angle =
            distance * 0.035 +
            arm * Math.PI / 2 +
            (Math.random() - 0.5) * 0.8;

        galaxyParticles.push({
            angle,
            distance,
            size: Math.random() * 1.8 + 0.5,
            speed: Math.random() * 0.0008 + 0.0003,
            color: Math.random() > 0.75 ? "#f6d9a3" : "#e8d9f2"
        });
    }
}

function drawGalaxy(time) {
    const centerX = width / 2;
    const centerY = height / 2;

    galaxyParticles.forEach(particle => {
        const angle = particle.angle + time * particle.speed;

        const x = centerX + Math.cos(angle) * particle.distance;
        const y = centerY + Math.sin(angle) * particle.distance * 0.55;

        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = particle.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    });

    const glow = ctx.createRadialGradient(
        centerX, centerY, 0,
        centerX, centerY, Math.min(width, height) * 0.2
    );

    glow.addColorStop(0, "rgba(255, 230, 190, 0.2)");
    glow.addColorStop(0.5, "rgba(177, 122, 184, 0.1)");
    glow.addColorStop(1, "rgba(30, 20, 40, 0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
}


// PHOTO PARTICLES
function createImageParticles() {
    if (!teacherImage.complete || !teacherImage.naturalWidth) {
        return false;
    }

    const source = document.createElement("canvas");
    const sourceCtx = source.getContext("2d", {
        willReadFrequently: true
    });

    // Preserve the complete photo's original proportions.
    const maxWidth = Math.min(width * 0.58, 430);
    const maxHeight = height * 0.64;

    const scale = Math.min(
        maxWidth / teacherImage.naturalWidth,
        maxHeight / teacherImage.naturalHeight
    );

    const imageWidth = Math.max(1, Math.round(teacherImage.naturalWidth * scale));
    const imageHeight = Math.max(1, Math.round(teacherImage.naturalHeight * scale));

    source.width = imageWidth;
    source.height = imageHeight;

    sourceCtx.drawImage(
        teacherImage,
        0,
        0,
        imageWidth,
        imageHeight
    );

    const pixels = sourceCtx.getImageData(
        0,
        0,
        imageWidth,
        imageHeight
    ).data;

    const gap = Math.max(2, Math.round(imageWidth / 150));

    // Keep the photo centered, slightly above the screen center.
    const offsetX = (width - imageWidth) / 2;
    const offsetY = Math.max(15, (height - imageHeight) / 2 - 55);

    imageParticles = [];

    for (let y = 0; y < imageHeight; y += gap) {
        for (let x = 0; x < imageWidth; x += gap) {
            const index = (y * imageWidth + x) * 4;

            const red = pixels[index];
            const green = pixels[index + 1];
            const blue = pixels[index + 2];
            const alpha = pixels[index + 3];

            if (alpha < 50) continue;

            imageParticles.push({
                targetX: offsetX + x,
                targetY: offsetY + y,
                color: `rgb(${red}, ${green}, ${blue})`,
                size: Math.max(1.1, gap * 0.65)
            });
        }
    }

    return imageParticles.length > 0;
}


// START PHOTO FORMATION
function beginFormation() {
    if (!createImageParticles()) {
        return false;
    }

    formingImage = true;
    formationStart = performance.now();

    const centerX = width / 2;
    const centerY = height / 2;

    imageParticles.forEach(particle => {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * Math.min(width, height) * 0.55;

        particle.x = centerX + Math.cos(angle) * distance;
        particle.y = centerY + Math.sin(angle) * distance;

        particle.delay = Math.random() * 700;
    });

    return true;
}


// DRAW PHOTO FORMATION
function drawFormation(time) {
    const elapsed = time - formationStart;

    imageParticles.forEach(particle => {
        const progress = Math.min(
            1,
            Math.max(0, (elapsed - particle.delay) / 2800)
        );

        const eased = 1 - Math.pow(1 - progress, 3);

        const x = particle.x +
            (particle.targetX - particle.x) * eased;

        const y = particle.y +
            (particle.targetY - particle.y) * eased;

        ctx.beginPath();
        ctx.arc(x, y, particle.size, 0, Math.PI * 2);

        ctx.fillStyle = particle.color;
        ctx.shadowBlur = 4;
        ctx.shadowColor = particle.color;
        ctx.fill();
        ctx.shadowBlur = 0;
    });

    // Show the final message after the photo has formed.
    if (elapsed > 3900 && !finaleShown) {
        finaleShown = true;

        setTimeout(() => {
            finalMessage.classList.remove("hidden");
        }, 500);
    }
}


// ANIMATION LOOP
function animate(time) {
    if (!galaxyStarted) return;

    ctx.clearRect(0, 0, width, height);

    drawBackground();

    if (!formingImage) {
        drawGalaxy(time - animationStart);

        if (time - animationStart > 5500) {
            if (!beginFormation()) {
                galaxyStarted = false;
                alert("Please check that teacher.png is in the project folder.");
            }
        }
    } else {
        drawFormation(time);
    }

    if (galaxyStarted) {
        animationFrame = requestAnimationFrame(animate);
    }
}


// PREPARE GALAXY SCREEN
function prepareGalaxy() {
    resizeCanvas();

    galaxyStarted = false;
    formingImage = false;
    finaleShown = false;

    galaxyIntro.classList.remove("hidden");
    finalMessage.classList.add("hidden");

    createGalaxy();
}


// START GALAXY
function launchGalaxy() {
    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    resizeCanvas();
    createGalaxy();

    galaxyStarted = true;
    formingImage = false;
    finaleShown = false;

    animationStart = performance.now();

    animate(animationStart);
}

startGalaxy.addEventListener("click", () => {
    galaxyIntro.classList.add("hidden");
    finalMessage.classList.add("hidden");

    if (!teacherImage.complete || !teacherImage.naturalWidth) {
        teacherImage.onload = launchGalaxy;

        teacherImage.onerror = () => {
            galaxyIntro.classList.remove("hidden");
            alert("The teacher photo could not be loaded. Please check teacher.png.");
        };

        return;
    }

    launchGalaxy();
});


// REPLAY
replayBtn.addEventListener("click", () => {
    if (animationFrame) {
        cancelAnimationFrame(animationFrame);
    }

    galaxyStarted = false;
    formingImage = false;
    finaleShown = false;

    finalMessage.classList.add("hidden");
    galaxyIntro.classList.remove("hidden");

    resizeCanvas();
    createGalaxy();
});


// RESPONSIVE
window.addEventListener("resize", () => {
    if (!impactScreen.classList.contains("hidden")) {
        resizeCanvas();
    }
});
