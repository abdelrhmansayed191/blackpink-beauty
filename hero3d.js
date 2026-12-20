/* ============================================================
   BLACK PINK BEAUTY — hero bottle, modelled in code with Three.js
   Loads lazily after first paint, pauses off-screen and in
   background tabs. The hero is never a dead image: if WebGL is
   missing, blocked (in-app webviews) or the scene fails, the
   code-drawn bottle keeps turning with a slow CSS 3D rotateY and
   drifting particles. ?debug=1 prints the active branch on screen.
   ============================================================ */
(function () {
  "use strict";

  var stage = document.getElementById("stage");
  var canvas = document.getElementById("heroCanvas");
  if (!stage || !canvas) return;

  var reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = reduceMQ.matches;
  var conn = navigator.connection || {};
  var debug = /[?&]debug=1/.test(window.location.search);
  var off = /[?&]3d=0/.test(window.location.search);

  /* a lighter device gets a cheaper scene, never a still image */
  var lowPower =
    conn.saveData === true ||
    (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 2) ||
    (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 2);

  function webglInfo() {
    var info = { ok: false, renderer: "none" };
    try {
      var c = document.createElement("canvas");
      var gl = window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"));
      if (!gl) return info;
      info.ok = true;
      info.renderer = "unknown";
      try {
        var ext = gl.getExtension("WEBGL_debug_renderer_info");
        info.renderer = ext
          ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) || "unknown")
          : String(gl.getParameter(gl.RENDERER) || "unknown");
      } catch (e) { info.renderer = "hidden"; }
      return info;
    } catch (e) { return info; }
  }
  var gpu = webglInfo();
  var softGPU = /swiftshader|software|llvmpipe|basic render|angle \(google/i.test(gpu.renderer);

  /* ---------- what the hero is doing right now ---------- */
  var mode = "still";              /* 3d | css | still */
  var paused = false;
  var state = "off";               /* running | paused | offscreen | off */
  var frames = 0;
  var live = { t: 0, ry: 0 };
  var hooks = { start: null, stop: null };
  var motionBtn = document.getElementById("heroMotion");

  function setMode(next) {
    mode = next;
    stage.setAttribute("data-hero-mode", next);
    if (next !== "3d") stage.classList.remove("live");
  }

  function ensureParticles() {
    if (stage.querySelector(".fb-particles")) return;
    var d = document.createElement("div");
    d.className = "fb-particles";
    d.setAttribute("aria-hidden", "true");
    stage.appendChild(d);
  }

  /* the CSS bottle: slow rotateY + drifting particles, used whenever the
     3D scene cannot run. This is what keeps the hero alive in a webview
     that blocks WebGL. */
  function useCss(reason) {
    ensureParticles();
    setMode("css");
    if (reason) stage.setAttribute("data-hero-reason", reason);
    state = paused ? "paused" : "running";
    reflectControl();
    debugRender();
  }

  function reflectControl() {
    if (!motionBtn) return;
    stage.classList.add("motion-ready");
    motionBtn.hidden = false;
    motionBtn.setAttribute("aria-pressed", paused ? "true" : "false");
    motionBtn.setAttribute("aria-label", paused ? "Play hero animation" : "Pause hero animation");
    motionBtn.setAttribute("title", paused ? "Play hero animation" : "Pause hero animation");
  }

  function setPaused(next) {
    paused = next;
    stage.classList.toggle("motion-paused", paused);
    /* a visitor who asked for less motion can still start it by hand */
    stage.classList.toggle("motion-play", !paused && reduceMQ.matches);
    if (!paused && mode === "still") useCss("user-play");
    if (!paused && mode === "css") state = "running";
    if (hooks.stop && hooks.start) {
      if (paused) hooks.stop(); else hooks.start();
    }
    if (paused) state = "paused";
    reflectControl();
    debugRender();
  }

  if (motionBtn) {
    motionBtn.addEventListener("click", function () { setPaused(!paused); });
  }

  /* ---------- ?debug=1 : say which branch is live, on the page ---------- */
  var dbgBox = null;
  function debugRender() {
    if (!debug) return;
    if (!dbgBox) {
      dbgBox = document.createElement("div");
      dbgBox.className = "hero-debug";
      dbgBox.setAttribute("role", "status");
      document.body.appendChild(dbgBox);
    }
    dbgBox.textContent = [
      "BPP hero debug",
      "mode: " + mode + (paused ? " (paused)" : ""),
      "state: " + state,
      "webgl: " + (gpu.ok ? "ok" : "NO") + (gpu.ok ? (softGPU ? " \u00b7 software" : " \u00b7 hardware") : ""),
      "renderer: " + gpu.renderer,
      "reduced-motion: " + (reduced ? "yes" : "no") + " \u00b7 saveData: " + (conn.saveData ? "yes" : "no"),
      "dpr: " + (window.devicePixelRatio || 1) + " \u00b7 viewport: " + window.innerWidth + "x" + window.innerHeight,
      "t: " + live.t.toFixed(1) + "s \u00b7 frames: " + frames + " \u00b7 bottleY: " + live.ry.toFixed(2),
      "reason: " + (stage.getAttribute("data-hero-reason") || "-")
    ].join("\n");
  }

  /* ---------- pick the branch ---------- */
  if (reduced) {
    /* the visitor asked for less motion: nothing autoplays */
    paused = true;
    setMode("still");
    stage.classList.add("motion-paused");
    state = "paused";
    reflectControl();
    debugRender();
  } else if (off) {
    useCss("3d=0");
  } else if (!gpu.ok) {
    useCss("no-webgl");
  } else {
    setMode("3d");
    state = "off";
    reflectControl();
  }
  window.setInterval(debugRender, 400);

  /* live-updating time for the CSS branch, so ?debug=1 proves it is alive */
  if (debug) {
    var cssT0 = Date.now();
    window.setInterval(function () {
      if (mode === "css") { live.t = (Date.now() - cssT0) / 1000; frames += 1; }
    }, 400);
  }

  if (reduced) return;               /* no 3D, no CSS motion: the still bottle */

  /* ---------- load Three.js only when the page is idle ---------- */
  function idle(fn) {
    if ("requestIdleCallback" in window) window.requestIdleCallback(fn, { timeout: 2500 });
    else setTimeout(fn, 900);
  }
  function loadScript(src, done, fail) {
    var s = document.createElement("script");
    s.src = src; s.async = true;
    s.onload = done;
    s.onerror = fail || function () { /* keep the SVG bottle */ };
    document.head.appendChild(s);
  }
  function tryBuild(THREE) {
    try {
      build(THREE);
    } catch (e) {
      /* anything the scene throws leaves the CSS bottle turning */
      stage.classList.remove("live");
      useCss("scene-failed");
    }
  }
  function boot() {
    if (window.THREE) return tryBuild(window.THREE);
    loadScript("vendor/three.min.js", function () {
      if (window.THREE) tryBuild(window.THREE); else useCss("three-missing");
    }, function () {
      /* local copy missing (mirror without vendor/): fall back to the same pinned version */
      loadScript("https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js", function () {
        if (window.THREE) tryBuild(window.THREE); else useCss("three-missing");
      }, function () {
        useCss("three-unreachable");
      });
    });
  }
  /* only the 3D branch loads three.js at all */
  if (mode === "3d") {
    if (document.readyState === "complete") idle(boot);
    else window.addEventListener("load", function () { idle(boot); });
  }

  /* ============================================================ */
  function build(THREE) {
    var renderer, scene, camera, bottle, smoke, particles, clock;
    var running = true, visible = true, raf = 0, elapsed = 0;
    var spin = 0.38;                    /* rad/s: one clear turn about every 16s */
    var drift = true;
    var pointer = { x: 0, y: 0 }, pointerTarget = { x: 0, y: 0 };

    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas, antialias: true, alpha: true, powerPreference: "high-performance"
      });
    } catch (e) { useCss("webgl-init-failed"); return; }

    var maxDpr = lowPower ? 1 : (window.innerWidth < 700 ? 1.5 : 1.75);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setClearAlpha(0);

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.10, 7.6);
    camera.lookAt(0, 0, 0);

    /* ---------- environment: a small hand-built studio gradient ---------- */
    function studioEnv() {
      var c = document.createElement("canvas");
      c.width = 512; c.height = 256;
      var ctx = c.getContext("2d");
      var g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, "#2a2110");
      g.addColorStop(0.38, "#0d0b07");
      g.addColorStop(1, "#050504");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 256);
      function blob(x, y, r, col, a) {
        var rg = ctx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, "rgba(" + col + "," + a + ")");
        rg.addColorStop(1, "rgba(" + col + ",0)");
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      blob(110, 52, 130, "255,247,224", 1.0);
      blob(392, 36, 96, "255,232,182", 0.95);
      blob(300, 205, 160, "201,162,74", 0.5);
      blob(30, 196, 120, "255,255,255", 0.42);
      blob(256, 120, 90, "255,214,150", 0.35);
      var tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      tex.encoding = THREE.sRGBEncoding;
      var pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      var env = pmrem.fromEquirectangular(tex).texture;
      tex.dispose(); pmrem.dispose();
      return env;
    }
    scene.environment = studioEnv();

    /* ---------- lights ---------- */
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    var key = new THREE.DirectionalLight(0xffeccb, 2.4); key.position.set(3.4, 4.6, 4.2); scene.add(key);
    var rim = new THREE.DirectionalLight(0xc9a24a, 2.6); rim.position.set(-4.2, 1.6, -2.6); scene.add(rim);
    var back = new THREE.PointLight(0xffd79a, 2.2, 14); back.position.set(0.6, 0.4, -3.2); scene.add(back);
    var fill = new THREE.PointLight(0xffd79a, 1.1, 12); fill.position.set(0, -2.6, 2.4); scene.add(fill);

    /* ---------- the bottle ---------- */
    bottle = new THREE.Group();
    scene.add(bottle);

    function roundedRectShape(w, h, r) {
      var s = new THREE.Shape();
      var x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r);
      s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h);
      s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r);
      s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }

    var BW = 1.62, BH = 2.5, BD = 0.72, BR = 0.16;

    /* glass body */
    var bodyGeo = new THREE.ExtrudeGeometry(roundedRectShape(BW, BH, BR), {
      depth: BD, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.07, bevelSegments: 4, curveSegments: 12
    });
    bodyGeo.center();
    var glass = new THREE.MeshPhysicalMaterial({
      color: 0x0b0805, metalness: 0, roughness: 0.03,
      clearcoat: 1, clearcoatRoughness: 0.02,
      envMapIntensity: 2.2, transparent: true, opacity: 0.42,
      depthWrite: false, side: THREE.DoubleSide, reflectivity: 0.55
    });
    var body = new THREE.Mesh(bodyGeo, glass);
    body.position.y = -0.35;
    bottle.add(body);

    /* warm inner glow low in the bottle: reads as depth without hard fluid edges */
    var glowTex = (function () {
      var c = document.createElement("canvas");
      c.width = c.height = 128;
      var x = c.getContext("2d");
      var g = x.createRadialGradient(64, 74, 0, 64, 64, 62);
      g.addColorStop(0, "rgba(226,170,72,.85)");
      g.addColorStop(.45, "rgba(150,96,26,.42)");
      g.addColorStop(1, "rgba(60,34,6,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    var innerGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: glowTex, blending: THREE.AdditiveBlending, transparent: true,
      opacity: 0.42, depthWrite: false
    }));
    innerGlow.scale.set(1.35, 1.8, 1);
    innerGlow.position.set(0, -0.85, 0);
    bottle.add(innerGlow);

    /* gold neck + collar */
    var goldMat = new THREE.MeshStandardMaterial({
      color: 0xc9a24a, metalness: 1, roughness: 0.22, envMapIntensity: 1.5
    });
    var collar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.40, 0.16, 40), goldMat);
    collar.position.y = 0.98;
    bottle.add(collar);

    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.26, 32), goldMat);
    neck.position.y = 1.16;
    bottle.add(neck);

    /* the cap */
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.285, 0.46, 48, 1), goldMat);
    cap.position.y = 1.53;
    bottle.add(cap);

    var capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.05, 48), new THREE.MeshStandardMaterial({
      color: 0xf6e6bb, metalness: 1, roughness: 0.12, envMapIntensity: 2.0
    }));
    capBand.position.y = 1.29;
    bottle.add(capBand);

    var capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.255, 0.055, 48), new THREE.MeshStandardMaterial({
      color: 0xf0dca6, metalness: 1, roughness: 0.10, envMapIntensity: 2.0
    }));
    capTop.position.y = 1.79;
    bottle.add(capTop);

    /* label, drawn on a canvas so it stays crisp */
    function labelTexture() {
      var c = document.createElement("canvas");
      c.width = 512; c.height = 512;
      var x = c.getContext("2d");
      /* transparent plate: only the gold frame and lettering, so the label
         never reads as a dark bar when the bottle turns edge-on */
      x.clearRect(0, 0, 512, 512);
      x.strokeStyle = "rgba(224,190,110,.95)"; x.lineWidth = 7;
      x.strokeRect(20, 20, 472, 472);
      x.strokeStyle = "rgba(201,162,74,.55)"; x.lineWidth = 2;
      x.strokeRect(42, 42, 428, 428);
      x.textAlign = "center";
      x.fillStyle = "#f6e6bb";
      x.font = "600 150px Georgia, 'Times New Roman', serif";
      x.fillText("BP", 256, 250);
      x.fillStyle = "#e0be6e";
      x.font = "500 26px Helvetica, Arial, sans-serif";
      x.letterSpacing = "10px";
      x.fillText("BEAUTY", 256, 306);
      x.fillStyle = "rgba(224,190,110,.85)";
      x.fillRect(196, 340, 120, 3);
      var tex = new THREE.CanvasTexture(c);
      tex.encoding = THREE.sRGBEncoding;
      tex.anisotropy = 4;
      return tex;
    }
    var label = new THREE.Mesh(
      new THREE.PlaneGeometry(0.86, 0.86),
      new THREE.MeshBasicMaterial({ map: labelTexture(), transparent: true, opacity: 1, depthWrite: false })
    );
    label.position.set(0, -0.30, BD / 2 + 0.072);
    bottle.add(label);

    var labelBack = label.clone();
    labelBack.rotation.y = Math.PI;
    labelBack.position.set(0, -0.30, -(BD / 2 + 0.072));
    bottle.add(labelBack);

    /* soft contact shadow under the bottle */
    var shadowTex = (function () {
      var c = document.createElement("canvas");
      c.width = c.height = 128;
      var x = c.getContext("2d");
      var g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(0,0,0,.75)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    })();
    var shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({
      map: shadowTex, transparent: true, opacity: 0.55, depthWrite: false
    }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.75;
    scene.add(shadow);

    /* ---------- golden smoke behind the bottle ---------- */
    var smokeUniforms = {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xc9a24a) }
    };
    var smokeMat = new THREE.ShaderMaterial({
      uniforms: smokeUniforms,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: [
        "varying vec2 vUv;",
        "void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }"
      ].join("\n"),
      fragmentShader: [
        "varying vec2 vUv;",
        "uniform float uTime; uniform vec3 uColor;",
        "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }",
        "float noise(vec2 p){",
        "  vec2 i = floor(p); vec2 f = fract(p);",
        "  vec2 u = f*f*(3.0-2.0*f);",
        "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), u.x),",
        "             mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), u.x), u.y);",
        "}",
        "float fbm(vec2 p){",
        "  float v = 0.0; float a = 0.5;",
        "  for(int i=0;i<4;i++){ v += a*noise(p); p *= 2.02; a *= 0.5; }",
        "  return v;",
        "}",
        "void main(){",
        "  vec2 uv = vUv;",
        "  float t = uTime * 0.055;",
        "  vec2 q = vec2(uv.x*2.2, uv.y*1.6 - t);",
        "  float n = fbm(q + fbm(q*0.6 + t*1.6));",
        "  float body = smoothstep(0.34, 0.95, n);",
        "  float d = distance(uv, vec2(0.5));",
        "  float radial = 1.0 - smoothstep(0.30, 0.72, d);",
        "  float vign = smoothstep(0.02,0.42,uv.x)*smoothstep(0.98,0.58,uv.x);",
        "  float fade = smoothstep(0.0,0.42,uv.y)*smoothstep(1.0,0.55,uv.y);",
        "  float a = body*vign*fade*radial*0.42;",
        "  gl_FragColor = vec4(uColor * (0.55 + 0.9*n), a);",
        "}"
      ].join("\n")
    });
    smoke = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), smokeMat);
    smoke.position.set(0, 0.1, -1.6);
    scene.add(smoke);

    /* ---------- floating gold particles ---------- */
    function sparkTexture() {
      var c = document.createElement("canvas");
      c.width = c.height = 64;
      var x = c.getContext("2d");
      var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(255,245,215,1)");
      g.addColorStop(0.35, "rgba(240,220,166,.65)");
      g.addColorStop(1, "rgba(201,162,74,0)");
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(c);
    }
    var COUNT = window.innerWidth < 700 ? 150 : 240;
    var pos = new Float32Array(COUNT * 3);
    var seed = new Float32Array(COUNT);
    for (var i = 0; i < COUNT; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 6.4;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 5.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3.2 - 0.4;
      seed[i] = Math.random() * Math.PI * 2;
    }
    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
      size: 0.07, map: sparkTexture(), transparent: true, opacity: 0.9,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, color: 0xf0dca6
    }));
    scene.add(particles);

    /* ---------- sizing ---------- */
    function resize() {
      var w = stage.clientWidth || 1;
      var h = stage.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      var s = Math.min(1.05, Math.max(0.66, h / 560));
      bottle.scale.setScalar(s);
      particles.scale.setScalar(Math.max(0.8, s));
    }
    resize();
    var ro = "ResizeObserver" in window ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(stage); else window.addEventListener("resize", resize);

    /* ---------- pointer ---------- */
    if (window.matchMedia("(hover:hover)").matches) {
      window.addEventListener("pointermove", function (e) {
        pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    /* ---------- pause when off-screen or hidden ---------- */
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (visible) { if (!paused) start(); } else { stop(); state = "offscreen"; }
      }, { threshold: 0.02 }).observe(stage);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { stop(); state = "offscreen"; }
      else if (visible && !paused) start();
    });

    /* a lost context (backgrounded tab, driver reset) must not freeze the hero */
    canvas.addEventListener("webglcontextlost", function (e) {
      e.preventDefault();
      stop();
      stage.classList.remove("live");
      useCss("context-lost");
    }, false);

    clock = new THREE.Clock();

    function frame() {
      if (!running) return;
      raf = window.requestAnimationFrame(frame);
      var dt = clock.getDelta();
      if (dt > 0.12) dt = 0.12;                            /* ignore long gaps (tab switch, jank) */
      elapsed += dt;
      var t = elapsed;
      live.t = t;
      frames += 1;

      bottle.rotation.y = -0.22 + t * spin;                /* continuous turn, starts facing the camera */
      pointer.x += (pointerTarget.x - pointer.x) * 0.05;
      pointer.y += (pointerTarget.y - pointer.y) * 0.05;
      bottle.rotation.x = -0.06 + pointer.y * 0.06;
      bottle.position.x = pointer.x * 0.16;
      bottle.position.y = drift ? Math.sin(t * 0.7) * 0.045 : 0;
      live.ry = bottle.rotation.y;

      smokeUniforms.uTime.value = t;

      var arr = pGeo.attributes.position.array;
      for (var j = 0; drift && j < COUNT; j++) {
        arr[j * 3 + 1] += 0.0016 + (seed[j] % 0.4) * 0.0022;
        if (arr[j * 3 + 1] > 2.9) arr[j * 3 + 1] = -2.9;
        arr[j * 3] += Math.sin(t * 0.5 + seed[j]) * 0.0009;
      }
      pGeo.attributes.position.needsUpdate = drift;
      particles.rotation.y = drift ? t * 0.02 : 0;

      renderer.render(scene, camera);
    }
    function start() {
      if (running) return;
      running = true;
      clock.getDelta();                                    /* drop the idle gap, keep the phase */
      frame();
    }
    function stop() {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
    }

    /* first render, then reveal over the static bottle */
    renderer.render(scene, camera);
    stage.classList.add("live");
    hooks.start = start;
    hooks.stop = stop;
    reflectControl();
    running = false;
    if (paused) { state = "paused"; reflectControl(); }
    else { state = "running"; start(); }
    debugRender();

    /* if the first intersection callback never arrives (some mobile browsers,
       a stage measured before layout), make sure the scene is turning anyway */
    window.setTimeout(function () {
      if (!running && !paused && !document.hidden) start();
    }, 1500);
  }
})();
