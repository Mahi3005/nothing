// ===== CONFIGURATION =====
const CORRECT_ANSWER = "kaju katli";

// ===== THREE.JS BACKGROUND (3D Hearts) =====
let scene, camera, renderer, hearts = [];
let mouseX = 0, mouseY = 0;

function initThreeJS() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    document.getElementById('canvas-container').appendChild(renderer.domElement);

    camera.position.z = 30;

    // Heart Shape
    const heartShape = new THREE.Shape();
    heartShape.moveTo(25, 25);
    heartShape.bezierCurveTo(25, 25, 20, 0, 0, 0);
    heartShape.bezierCurveTo(-30, 0, -30, 35, -30, 35);
    heartShape.bezierCurveTo(-30, 55, -10, 77, 25, 95);
    heartShape.bezierCurveTo(60, 77, 80, 55, 80, 35);
    heartShape.bezierCurveTo(80, 35, 80, 0, 50, 0);
    heartShape.bezierCurveTo(35, 0, 25, 25, 25, 25);

    const geometry = new THREE.ShapeGeometry(heartShape);
    geometry.center();

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(0, 0, 10);
    scene.add(directionalLight);

    // Create hearts
    for (let i = 0; i < 50; i++) {
        const material = new THREE.MeshPhongMaterial({
            color: 0xff4d6d,
            shininess: 100,
            side: THREE.DoubleSide
        });
        const heart = new THREE.Mesh(geometry, material);

        heart.position.set(
            (Math.random() - 0.5) * 100,
            (Math.random() - 0.5) * 100,
            (Math.random() - 0.5) * 100
        );

        heart.rotation.x = Math.PI;
        heart.rotation.y = Math.random() * Math.PI;
        heart.scale.set(0.04, 0.04, 0.04);

        scene.add(heart);
        hearts.push({
            mesh: heart,
            speed: Math.random() * 0.03 + 0.01,
            rotSpeed: Math.random() * 0.02,
            floatOffset: Math.random() * Math.PI * 2
        });
    }

    animate();
}

function animate() {
    requestAnimationFrame(animate);

    // Smooth camera tilt based on mouse
    camera.position.x += (mouseX * 0.05 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 0.05 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    hearts.forEach(h => {
        h.mesh.position.y += h.speed;
        h.mesh.rotation.y += h.rotSpeed;

        // Gentle oscillation
        h.mesh.position.x += Math.sin(Date.now() * 0.001 + h.floatOffset) * 0.02;

        if (h.mesh.position.y > 60) h.mesh.position.y = -60;
    });
    renderer.render(scene, camera);
}

// ===== MOUSE INTERACTIONS =====
const customCursor = document.getElementById('custom-cursor');

window.addEventListener('mousemove', (e) => {
    // Update mouse for Three.js
    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    mouseY = (e.clientY / window.innerHeight) * 2 - 1;

    // Update custom cursor
    if (customCursor) {
        gsap.to(customCursor, {
            x: e.clientX,
            y: e.clientY,
            duration: 0.1,
            ease: "power2.out"
        });
    }

    // Spawn trail
    if (Math.random() > 0.85) {
        createTrail(e.clientX, e.clientY);
    }
});

function createTrail(x, y) {
    const trail = document.createElement('div');
    trail.className = 'cursor-trail';
    trail.innerHTML = ['❤️', '✨', '💖', '🌸'][Math.floor(Math.random() * 4)];
    trail.style.left = x + 'px';
    trail.style.top = y + 'px';
    document.body.appendChild(trail);
    setTimeout(() => trail.remove(), 1000);
}

window.addEventListener('mousedown', (e) => {
    createBurst(e.clientX, e.clientY);
    if (customCursor) {
        gsap.to(customCursor, { scale: 1.5, duration: 0.1, yoyo: true, repeat: 1 });
    }
});

function createBurst(x, y) {
    for (let i = 0; i < 8; i++) {
        const p = document.createElement('div');
        p.className = 'cursor-trail';
        p.innerHTML = '❤️';
        p.style.left = x + 'px';
        p.style.top = y + 'px';
        p.style.fontSize = '20px';
        document.body.appendChild(p);

        const angle = (i / 8) * Math.PI * 2;
        const velocity = 50 + Math.random() * 50;

        gsap.to(p, {
            x: Math.cos(angle) * velocity,
            y: Math.sin(angle) * velocity,
            opacity: 0,
            duration: 0.8,
            ease: "power2.out",
            onComplete: () => p.remove()
        });
    }
}

// Handle Resize
window.addEventListener('resize', () => {
    if (camera) {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
});

// ===== LOGIN LOGIC =====
const loginBtn = document.getElementById('login-btn');
const favDishInput = document.getElementById('fav-dish');
const errorMsg = document.getElementById('error-msg');
const loginScreen = document.getElementById('login-screen');
const mainContent = document.getElementById('main-content');

loginBtn.addEventListener('click', handleLogin);
favDishInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleLogin();
});

function handleLogin() {
    const answer = favDishInput.value.toLowerCase().trim();
    if (answer === CORRECT_ANSWER) {
        gsap.to(loginScreen, {
            opacity: 0,
            y: -50,
            scale: 1.1,
            duration: 1,
            ease: "power2.inOut",
            onComplete: () => {
                loginScreen.classList.add('hidden');
                mainContent.classList.remove('hidden');
                initScrollAnimations();
                gsap.from(mainContent, { opacity: 0, duration: 1.5 });
            }
        });
    } else {
        errorMsg.classList.remove('hidden');
        gsap.fromTo(favDishInput, { x: -10 }, { x: 10, duration: 0.1, repeat: 5, yoyo: true });
        setTimeout(() => errorMsg.classList.add('hidden'), 3000);
    }
}

// ===== SCROLL ANIMATIONS =====
function initScrollAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Fade in sections
    const sections = document.querySelectorAll('.story-section');
    sections.forEach(section => {
        const box = section.querySelector('.content-box');
        gsap.from(box, {
            opacity: 0,
            y: 100,
            scale: 0.95,
            duration: 1.2,
            scrollTrigger: {
                trigger: section,
                start: "top 80%",
                toggleActions: "play none none reverse"
            }
        });

        // Hover effect for cards inside sections
        box.addEventListener('mouseenter', () => {
            gsap.to(box, { borderColor: 'rgba(255, 77, 109, 0.5)', boxSshadow: '0 40px 100px rgba(255, 77, 109, 0.2)', duration: 0.3 });
        });
        box.addEventListener('mouseleave', () => {
            gsap.to(box, { borderColor: 'rgba(255, 255, 255, 0.1)', boxSshadow: '0 40px 100px rgba(0, 0, 0, 0.5)', duration: 0.3 });
        });
    });

    // Timeline fill
    gsap.to('#dist-fill', {
        width: '100%',
        scrollTrigger: {
            trigger: '.chapter-3',
            start: "top center",
            scrub: 1
        }
    });

    // Magic Image Gallery Interaction
    const wraps = document.querySelectorAll('.magic-photo-wrap');
    wraps.forEach(wrap => {
        wrap.addEventListener('mousemove', (e) => {
            const rect = wrap.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            gsap.to(wrap, {
                rotationY: x * 30,
                rotationX: -y * 30,
                duration: 0.5,
                ease: "power2.out"
            });
        });

        wrap.addEventListener('mouseleave', () => {
            gsap.to(wrap, {
                rotationY: 0,
                rotationX: 0,
                duration: 0.5,
                ease: "power2.out"
            });
        });
    });
}

// ===== INTERACTIVE BUTTONS =====
const yesBtn = document.getElementById('yes-btn');
const noBtn = document.getElementById('no-btn');
const successScreen = document.getElementById('success-screen');

// "No" button runaway
noBtn.addEventListener('mouseenter', () => {
    const maxX = window.innerWidth - noBtn.offsetWidth - 100;
    const maxY = window.innerHeight - noBtn.offsetHeight - 100;
    const x = Math.max(50, Math.random() * maxX);
    const y = Math.max(50, Math.random() * maxY);

    gsap.to(noBtn, {
        position: 'fixed',
        left: x,
        top: y,
        duration: 0.3,
        ease: "power1.out"
    });
});

// "Yes" button success
yesBtn.addEventListener('click', () => {
    successScreen.classList.remove('hidden');
    gsap.from(successScreen, { opacity: 0, duration: 1 });
    createMassiveBurst();
});

function createMassiveBurst() {
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            createBurst(Math.random() * window.innerWidth, Math.random() * window.innerHeight);
        }, i * 100);
    }
}

// Initial Three.js Init
initThreeJS();
console.log('Premium Interactivity Script Loaded!');
