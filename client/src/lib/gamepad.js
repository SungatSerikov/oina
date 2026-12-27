import {
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  PMREMGenerator,
  PerspectiveCamera,
  Raycaster,
  Scene,
  Vector2,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const MODEL = '/models/gamepad.glb';
const { degToRad, damp } = MathUtils;

const plastic = { roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.25 };
const LOOKS = {
  body: { color: '#ffc800', ...plastic },
  grips: { color: '#17181c', roughness: 0.82 },
  dark: { color: '#1d1e24', roughness: 0.42, clearcoat: 0.3 },
  stick: { color: '#17181c', roughness: 0.7 },
  light: { color: '#f3f3ef', ...plastic },
  accent: { color: '#ff4a24', ...plastic },
  strip: { color: '#ffffff', emissive: '#fff3c0', emissiveIntensity: 1.6 },
};
const LOOK_OF = { body: 'body', grips: 'grips', strip: 'strip', button_b: 'accent', button_a: 'light', button_x: 'light', button_y: 'light', dpad: 'light', stick_left: 'stick', stick_right: 'stick' };

// How far each part goes when it is pressed, in hundredths of a millimetre of the real thing.
const PRESS = { button_a: 0.02, button_b: 0.02, button_x: 0.02, button_y: 0.02, home: 0.008, menu_left: 0.008, menu_right: 0.008 };

// Puts the gamepad on a canvas. It turns after the pointer, and its parts can be pressed.
export async function createGamepad(canvas, { still = false } = {}) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.5;
  const sun = new DirectionalLight('#fff4de', 1.5);
  sun.position.set(-2, 3, 4);
  const rim = new DirectionalLight('#8fb0ff', 1.6);
  rim.position.set(3, 1, -3);
  scene.add(sun, rim);

  const materials = Object.fromEntries(Object.entries(LOOKS).map(([name, look]) => [name, new MeshPhysicalMaterial(look)]));
  const pad = new Group();
  const model = gltf.scene;
  model.position.y = 0.1065;
  pad.add(model);
  scene.add(pad);

  const parts = {};
  for (const node of [...model.children]) {
    parts[node.name] = { node, rest: node.position.z, down: 0, target: 0 };
    node.traverse((child) => {
      if (child.isMesh) child.material = materials[LOOK_OF[node.name] ?? 'dark'];
    });
  }

  const camera = new PerspectiveCamera(30, 1, 0.1, 20);
  camera.position.z = 3.5;

  const aim = new Vector2(0, 0);
  const turn = { x: 0.62, y: -0.5 };
  let frame = 0;
  let last = 0;
  let shown = true;

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // On a tall and narrow place the camera steps back, so the grips stay inside.
    camera.position.z = Math.max(3.5, 4.1 / camera.aspect);
    camera.updateProjectionMatrix();
    draw();
  }

  function draw() {
    renderer.render(scene, camera);
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    turn.x = damp(turn.x, -0.62 + aim.y * 0.36, 5, dt);
    turn.y = damp(turn.y, -0.2 + aim.x * 0.62, 5, dt);
    pad.rotation.set(turn.x, turn.y, still ? 0.1 : 0.1 + Math.sin(now / 1900) * 0.03);
    pad.position.y = still ? 0 : Math.sin(now / 1300) * 0.035;

    for (const [name, part] of Object.entries(parts)) {
      part.down = damp(part.down, part.target, part.target ? 34 : 16, dt);
      if (part.down > 0.97) part.target = 0;
      if (PRESS[name]) part.node.position.z = part.rest - PRESS[name] * part.down;
    }
    for (const name of ['stick_left', 'stick_right']) {
      const { node, down } = parts[name];
      const push = name === 'stick_left' ? 1 : 0.6;
      node.rotation.set(damp(node.rotation.x, aim.y * degToRad(15) * push + down * 0.2, 8, dt), damp(node.rotation.y, aim.x * degToRad(15) * push, 8, dt), 0);
    }
    parts.dpad.node.rotation.y = parts.dpad.down * degToRad(4);
    parts.dpad.node.rotation.x = parts.dpad.down * degToRad(-3);
    for (const name of ['trigger_left', 'trigger_right']) parts[name].node.rotation.x = -parts[name].down * degToRad(13);
    draw();
    if (shown && !still) start();
  }

  function start() {
    if (!frame && shown) frame = requestAnimationFrame(tick);
  }

  function press(name) {
    if (!parts[name] || still) return;
    parts[name].target = 1;
    start();
  }

  const ray = new Raycaster();
  function pick(event) {
    const box = canvas.getBoundingClientRect();
    const point = new Vector2(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(point, camera);
    let node = ray.intersectObject(model, true)[0]?.object;
    while (node && node.parent !== model) node = node.parent;
    return node?.name;
  }

  function follow(event) {
    const box = canvas.getBoundingClientRect();
    const reach = Math.max(innerWidth, 700) / 2;
    aim.set(
      MathUtils.clamp((event.clientX - box.left - box.width / 2) / reach, -1, 1),
      MathUtils.clamp((event.clientY - box.top - box.height / 2) / reach, -1, 1)
    );
  }
  const touch = (event) => press(pick(event));
  const light = (color) => {
    materials.strip.emissive = new Color(color);
    if (still) draw();
  };

  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  const sight = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    last = performance.now();
    if (still) draw();
    else start();
  });
  sight.observe(canvas);
  if (!still) window.addEventListener('pointermove', follow, { passive: true });
  canvas.addEventListener('pointerdown', touch);

  resize();
  if (still) {
    turn.x = -0.62;
    turn.y = -0.2;
    pad.rotation.set(turn.x, turn.y, 0.1);
    draw();
  }

  return {
    press,
    light,
    destroy() {
      cancelAnimationFrame(frame);
      shown = false;
      sizes.disconnect();
      sight.disconnect();
      window.removeEventListener('pointermove', follow);
      canvas.removeEventListener('pointerdown', touch);
      model.traverse((child) => child.geometry?.dispose());
      Object.values(materials).forEach((material) => material.dispose());
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
