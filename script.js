// =============================================
// CRYSTALIZED BALL
// Pink / Purple Particles
// Pure Black Background
// Vanilla JavaScript + Canvas
// =============================================

const canvas = document.getElementById("crystalCanvas");
const ctx = canvas.getContext("2d");

// =============================================
// SETTINGS
// =============================================

const PARTICLE_COUNT = 9000;
const BALL_SIZE = 0.72;

const COLORS = {
    deepPurple: "#70245F",
    mainPurple: "#A03F8D",
    electricPink: "#E66BD3",
    lightPink: "#EFA0E6",
    whitePink: "#FCCFFA"
};

// =============================================
// GLOBAL VARIABLES
// =============================================

let width;
let height;
let centerX;
let centerY;
let radius;

let particles = [];
let time = 0;

let shockwaves = [];

const pointer = {
    x: 0,
    y: 0,
    previousX: 0,
    previousY: 0,

    inside: false,
    down: false,

    velocityX: 0,
    velocityY: 0
};

// =============================================
// RESIZE CANVAS
// =============================================

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    centerX = width / 2;
    centerY = height / 2;

    radius = Math.min(width, height) * BALL_SIZE * 0.5;

    createParticles();
}

// =============================================
// CREATE PARTICLES
// =============================================

function createParticles() {
    particles = [];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
        const theta = Math.random() * Math.PI * 2;

        let y;

        // Particle distribution
        if (Math.random() < 0.65) {
            y = Math.random() * 2 - 1;

            y =
                Math.sign(y) *
                Math.pow(Math.abs(y), 0.65);
        } else {
            y = Math.random() * 2 - 1;
        }

        const ring = Math.sqrt(
            Math.max(0, 1 - y * y)
        );

        const x = ring * Math.cos(theta);
        const z = ring * Math.sin(theta);

        particles.push({
            x,
            y,
            z,

            size: Math.random() * 1.6 + 0.3,
            alpha: Math.random() * 0.8 + 0.2,

            speed: Math.random() * 1.4 + 0.3,
            phase: Math.random() * Math.PI * 2,

            offsetX: 0,
            offsetY: 0,

            velocityX: 0,
            velocityY: 0,

            drift: Math.random() * 0.5,

            white: Math.random() > 0.93,
            bright: Math.random() > 0.75
        });
    }
}

// =============================================
// POINTER INTERACTION
// =============================================

function updatePointer(event) {
    const rect = canvas.getBoundingClientRect();

    const newX = event.clientX - rect.left;
    const newY = event.clientY - rect.top;

    pointer.velocityX = newX - pointer.previousX;
    pointer.velocityY = newY - pointer.previousY;

    pointer.previousX = newX;
    pointer.previousY = newY;

    pointer.x = newX;
    pointer.y = newY;

    pointer.inside = true;
}

// Mouse movement / touch movement
canvas.addEventListener("pointermove", (event) => {
    updatePointer(event);
});

// Click / touch
canvas.addEventListener("pointerdown", (event) => {
    updatePointer(event);

    pointer.down = true;

    // Create click energy shockwave
    shockwaves.push({
        x: pointer.x,
        y: pointer.y,
        radius: 0,
        maxRadius: radius * 0.85,
        strength: 1
    });

    if (canvas.setPointerCapture) {
        canvas.setPointerCapture(event.pointerId);
    }
});

// Release pointer
canvas.addEventListener("pointerup", () => {
    pointer.down = false;
});

canvas.addEventListener("pointercancel", () => {
    pointer.down = false;
});

canvas.addEventListener("pointerleave", () => {
    pointer.inside = false;
    pointer.down = false;
});

// =============================================
// 3D ROTATION
// =============================================

function rotate3D(x, y, z, angleY, angleX) {
    // Y-axis rotation
    const cosY = Math.cos(angleY);
    const sinY = Math.sin(angleY);

    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    // X-axis rotation
    const cosX = Math.cos(angleX);
    const sinX = Math.sin(angleX);

    const y1 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    return {
        x: x1,
        y: y1,
        z: z2
    };
}

// =============================================
// PURE BLACK BACKGROUND
// =============================================

function drawBackground() {
    ctx.fillStyle = "#000000";

    ctx.fillRect(
        0,
        0,
        width,
        height
    );
}

// =============================================
// CENTRAL ENERGY CORE
// =============================================

function drawCore() {
    const pulse =
        1 + Math.sin(time * 3) * 0.15;

    let energy = 0;

    if (pointer.inside) {
        const dx = pointer.x - centerX;
        const dy = pointer.y - centerY;

        const distance = Math.sqrt(dx * dx + dy * dy);

        energy = Math.max(
            0,
            1 - distance / (radius * 0.4)
        );
    }

    if (pointer.down) {
        energy = 1;
    }

    const coreRadius = 5 + energy * 10;

    const gradient = ctx.createRadialGradient(
        centerX,
        centerY,
        0,
        centerX,
        centerY,
        coreRadius * 5
    );

    gradient.addColorStop(
        0,
        `rgba(252,207,249,${0.6 + energy * 0.4})`
    );

    gradient.addColorStop(
        0.2,
        `rgba(230,107,211,${0.45 + energy * 0.3})`
    );

    gradient.addColorStop(
        0.5,
        `rgba(160,63,141,${0.2 + energy * 0.4})`
    );

    gradient.addColorStop(
        1,
        "rgba(112,36,95,0)"
    );

    ctx.fillStyle = gradient;

    ctx.beginPath();

    ctx.arc(
        centerX,
        centerY,
        coreRadius * 5 * pulse,
        0,
        Math.PI * 2
    );

    ctx.fill();
}

// =============================================
// PARTICLES
// =============================================

function drawParticles() {
    const rotation = time * 0.15;
    const tilt = Math.sin(time * 0.3) * 0.12;

    const projected = [];

    for (const p of particles) {
        const rotated = rotate3D(
            p.x,
            p.y,
            p.z,
            rotation,
            tilt
        );

        const px = centerX + rotated.x * radius;
        const py = centerY + rotated.y * radius;

        const depthScale =
            0.7 + (rotated.z + 1) * 0.35;

        let size = p.size * depthScale;

        let alpha =
            p.alpha *
            (0.4 + (rotated.z + 1) * 0.35);

        // Floating movement
        const floatX =
            Math.sin(time * p.speed + p.phase) *
            p.drift *
            2;

        const floatY =
            Math.cos(time * p.speed + p.phase) *
            p.drift *
            2;

        let finalX = px + floatX + p.offsetX;
        let finalY = py + floatY + p.offsetY;

        // =====================================
        // MOUSE REPULSION
        // =====================================

        if (pointer.inside) {
            const dx = finalX - pointer.x;
            const dy = finalY - pointer.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            const interactionRadius = radius * 0.38;

            if (
                distance < interactionRadius &&
                distance > 0
            ) {
                const normalized =
                    1 - distance / interactionRadius;

                const force = normalized * 4.5;

                p.velocityX +=
                    (dx / distance) * force;

                p.velocityY +=
                    (dy / distance) * force;

                alpha += normalized * 0.8;
                size += normalized * 2.5;
            }

            // =================================
            // CLICK AND DRAG
            // =================================

            if (pointer.down) {
                const dragRadius = radius * 0.45;

                if (
                    distance < dragRadius &&
                    distance > 0
                ) {
                    const dragForce =
                        (1 - distance / dragRadius) * 1.2;

                    p.velocityX -=
                        (dx / distance) * dragForce;

                    p.velocityY -=
                        (dy / distance) * dragForce;

                    alpha = Math.min(1, alpha + 0.4);
                    size += 2;
                }
            }
        }

        // =====================================
        // SHOCKWAVE FORCE
        // =====================================

        for (const wave of shockwaves) {
            const dx = finalX - wave.x;
            const dy = finalY - wave.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            const difference = Math.abs(
                distance - wave.radius
            );

            if (
                difference < 40 &&
                distance > 0
            ) {
                const force =
                    (1 - difference / 40) *
                    wave.strength *
                    12;

                p.velocityX +=
                    (dx / distance) * force;

                p.velocityY +=
                    (dy / distance) * force;

                alpha += 0.4;
                size += 1.5;
            }
        }

        // =====================================
        // PARTICLE PHYSICS
        // =====================================

        p.velocityX *= 0.91;
        p.velocityY *= 0.91;

        p.offsetX += p.velocityX;
        p.offsetY += p.velocityY;

        // Return to original position
        p.offsetX *= 0.965;
        p.offsetY *= 0.965;

        // Limit displacement
        const displacement = Math.sqrt(
            p.offsetX * p.offsetX +
            p.offsetY * p.offsetY
        );

        const maxDisplacement = radius * 0.2;

        if (displacement > maxDisplacement) {
            p.offsetX *= maxDisplacement / displacement;
            p.offsetY *= maxDisplacement / displacement;
        }

        // Back particles dimmer
        if (rotated.z < -0.2) {
            alpha *= 0.35;
        }

        // =====================================
        // PARTICLE COLOR
        // =====================================

        let color;

        if (p.white) {
            color =
                `rgba(252,207,249,${alpha})`;
        } else if (p.bright) {
            color =
                `rgba(230,107,211,${alpha})`;
        } else {
            color =
                `rgba(160,63,141,${alpha})`;
        }

        projected.push({
            x: finalX,
            y: finalY,
            z: rotated.z,
            size,
            color
        });
    }

    // Back-to-front drawing
    projected.sort((a, b) => a.z - b.z);

    for (const p of projected) {
        ctx.fillStyle = p.color;

        ctx.shadowColor = COLORS.electricPink;
        ctx.shadowBlur = p.size * 3;

        ctx.fillRect(
            p.x,
            p.y,
            p.size,
            p.size
        );
    }

    ctx.shadowBlur = 0;
}

// =============================================
// ELECTRIC RIM
// =============================================

function drawRim() {
    let mouseEnergy = 0;

    if (pointer.inside) {
        const dx = pointer.x - centerX;
        const dy = pointer.y - centerY;

        const distance = Math.sqrt(dx * dx + dy * dy);

        mouseEnergy = Math.max(
            0,
            1 - distance / (radius * 1.4)
        );
    }

    if (pointer.down) {
        mouseEnergy += 0.8;
    }

    const rotation = time * 0.5;

    for (let layer = 0; layer < 5; layer++) {
        ctx.beginPath();

        const segments = 500;

        for (let i = 0; i <= segments; i++) {
            const angle =
                (i / segments) * Math.PI * 2;

            // Electric waves
            const wave1 =
                Math.sin(angle * 14 + time * 3) * 2;

            const wave2 =
                Math.sin(angle * 26 - time * 4) * 1.5;

            const wave3 =
                Math.sin(angle * 43 + time * 5) * 0.7;

            // Mouse-based distortion
            let interactionDistortion = 0;

            if (pointer.inside) {
                const pointerAngle = Math.atan2(
                    pointer.y - centerY,
                    pointer.x - centerX
                );

                let angleDifference =
                    angle - pointerAngle;

                angleDifference = Math.atan2(
                    Math.sin(angleDifference),
                    Math.cos(angleDifference)
                );

                const angularInfluence = Math.exp(
                    -(angleDifference * angleDifference) / 0.2
                );

                interactionDistortion =
                    angularInfluence *
                    mouseEnergy *
                    Math.sin(time * 12 + angle * 30) *
                    15;
            }

            if (pointer.down) {
                interactionDistortion *= 2.5;
            }

            const ripple =
                Math.sin(angle * 8 + time * 5) *
                mouseEnergy *
                5;

            const variation =
                wave1 +
                wave2 +
                wave3 +
                interactionDistortion +
                ripple;

            const currentRadius = radius + variation;

            const x =
                centerX +
                Math.cos(angle + rotation) *
                currentRadius;

            const y =
                centerY +
                Math.sin(angle + rotation) *
                currentRadius;

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.closePath();

        // Layer 1: pale pink
        if (layer === 0) {
            ctx.strokeStyle = COLORS.whitePink;
            ctx.lineWidth = 1;
            ctx.shadowColor = COLORS.whitePink;
            ctx.shadowBlur = 10 + mouseEnergy * 20;
        }

        // Layer 2: light pink
        if (layer === 1) {
            ctx.strokeStyle = COLORS.lightPink;
            ctx.lineWidth = 1.5;
            ctx.shadowColor = COLORS.electricPink;
            ctx.shadowBlur = 20 + mouseEnergy * 30;
        }

        // Layer 3: main purple
        if (layer === 2) {
            ctx.strokeStyle = "rgba(160,63,141,0.95)";
            ctx.lineWidth = 2;
            ctx.shadowColor = COLORS.mainPurple;
            ctx.shadowBlur = 30 + mouseEnergy * 40;
        }

        // Layer 4: purple glow
        if (layer === 3) {
            ctx.strokeStyle = "rgba(160,63,141,0.45)";
            ctx.lineWidth = 4;
            ctx.shadowColor = COLORS.mainPurple;
            ctx.shadowBlur = 50 + mouseEnergy * 50;
        }

        // Layer 5: outer deep purple glow
        if (layer === 4) {
            ctx.strokeStyle = "rgba(112,36,95,0.2)";
            ctx.lineWidth = 8;
            ctx.shadowColor = COLORS.deepPurple;
            ctx.shadowBlur = 70 + mouseEnergy * 60;
        }

        ctx.stroke();
    }

    ctx.shadowBlur = 0;
}

// =============================================
// SHOCKWAVES
// =============================================

function updateShockwaves() {
    for (let i = shockwaves.length - 1; i >= 0; i--) {
        const wave = shockwaves[i];

        wave.radius += 7;
        wave.strength *= 0.965;

        if (
            wave.radius > wave.maxRadius ||
            wave.strength < 0.03
        ) {
            shockwaves.splice(i, 1);
        }
    }
}

function drawShockwaves() {
    for (const wave of shockwaves) {
        // Main wave
        ctx.beginPath();

        ctx.arc(
            wave.x,
            wave.y,
            wave.radius,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle =
            `rgba(252,207,249,${wave.strength})`;

        ctx.lineWidth = 2.5;

        ctx.shadowColor = COLORS.electricPink;
        ctx.shadowBlur = 25;

        ctx.stroke();

        // Outer wave
        ctx.beginPath();

        ctx.arc(
            wave.x,
            wave.y,
            wave.radius + 10,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle =
            `rgba(160,63,141,${wave.strength * 0.4})`;

        ctx.lineWidth = 5;

        ctx.stroke();
    }

    ctx.shadowBlur = 0;
}

// =============================================
// SPARKS
// =============================================

function drawSparks() {
    for (let i = 0; i < 25; i++) {
        const angle = Math.random() * Math.PI * 2;

        const sparkRadius =
            radius +
            Math.random() * 35;

        const x =
            centerX +
            Math.cos(angle) * sparkRadius;

        const y =
            centerY +
            Math.sin(angle) * sparkRadius;

        const size =
            Math.random() * 1.5 + 0.3;

        const alpha =
            Math.random() * 0.7;

        ctx.fillStyle =
            `rgba(252,207,249,${alpha})`;

        ctx.shadowColor = COLORS.electricPink;
        ctx.shadowBlur = 10;

        ctx.fillRect(
            x,
            y,
            size,
            size
        );
    }

    ctx.shadowBlur = 0;
}

// =============================================
// ANIMATION LOOP
// =============================================

function animate() {
    time += 0.01;

    // PURE BLACK BACKGROUND
    drawBackground();

    // Draw ball
    drawCore();
    drawParticles();
    drawRim();

    // Interaction effects
    updateShockwaves();
    drawShockwaves();

    // Random sparks
    if (Math.random() > 0.92) {
        drawSparks();
    }

    requestAnimationFrame(animate);
}

// =============================================
// INITIALIZATION
// =============================================

window.addEventListener("resize", resizeCanvas);

resizeCanvas();

animate();