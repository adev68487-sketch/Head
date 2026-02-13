import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { TrackballControls } from "three/addons/controls/TrackballControls.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { animate, spring } from "https://esm.sh/animejs";

const canvas = document.getElementById("webgl-1");
const scene = new THREE.Scene();
const autoRotate = document.getElementById("rotate-toggle");
const expandModel = document.getElementById("expand-model");
const expandModelBtn = document.getElementById("expand-model-btn");
const crossSection = document.getElementById("cross-section");
const crossSectionBtn = document.getElementById("cross-section-btn");
const layers = document.getElementById("layers");
const layerSelection = document.querySelector(".layer-selection-container");
const layersBtn = document.getElementById("layers-btn");
const layer_1 = document.querySelector("#skin-muscle");
const layer_2 = document.querySelector("#skin-bone");
const layer_3 = document.querySelector("#muscle-bone");
const layer_4 = document.querySelector("#bone-vein");
const layer_5 = document.querySelector("#skin-organ");
const fs_btn = document.getElementById("full-screen-btn");
const btnIcon = document.getElementById("model-btn-icon");
const modelContainer = document.querySelector(".model-3d-container");

const sizes = {
  width: modelContainer.offsetWidth,
  height: modelContainer.offsetHeight
};

const clock = new THREE.Clock();

const progressRing = document.getElementById("progress-ring");
const loading = document.getElementById("loader-1");
const loadingManager = new THREE.LoadingManager();

loadingManager.onProgress = function (url, loaded, total) {
  progressRing.value = Math.trunc((loaded / total) * 100);
  progressRing.textContent = Math.trunc((loaded / total) * 100) + "%";
};

const loader_1 = new GLTFLoader(loadingManager);
const loader_2 = new GLTFLoader();
const dracoLoader = new DRACOLoader();

dracoLoader.setDecoderPath("https://www.gstatic.com/draco/v1/decoders/");
loader_1.setDRACOLoader(dracoLoader);
loader_2.setDRACOLoader(dracoLoader);

const gltf_1 = await loader_1.loadAsync(
  "https://assets.codepen.io/9400490/Head_anatomy_1.glb"
);
let model_1 = gltf_1.scene;
model_1.position.y = -0.12;
scene.add(gltf_1.scene);

const gltf_2 = await loader_2.loadAsync(
  "https://assets.codepen.io/9400490/Head_anatomy_2.glb"
);
let model_2 = gltf_2.scene;
model_2.position.y = -0.12;
model_2.visible = false;
scene.add(gltf_2.scene);

const loader_3 = new HDRLoader(loadingManager);
const envMap = await loader_3.loadAsync(
  "https://assets.codepen.io/9400490/indoor-1.hdr"
);
envMap.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = envMap;

loadingManager.onLoad = function () {
  loading.style.display = "none";
};

animate(model_1.rotation, {
  y: Math.PI * 2,
  duration: 1400,
  ease: "inOut(4)"
});
animate(model_1.scale, {
  x: [0, 1],
  y: [0, 1],
  z: [0, 1],
  duration: 1400,
  ease: "inOut(4)"
});
animate(".model-controls", {
  top: "25px",
  delay: 1200,
  ease: spring({
    bounce: 0.6,
    duration: 500
  })
});
animate(model_2.rotation, {
  y: Math.PI * 2,
  duration: 1400,
  ease: "inOut(4)"
});
animate(model_2.scale, {
  x: [0, 1],
  y: [0, 1],
  z: [0, 1],
  duration: 1400,
  ease: "inOut(4)"
});
model_1.traverse(function (node) {
  if (node.isMesh) {
    node.castShadow = true;
    node.receiveShadow = true;
  }
});
model_2.traverse(function (node) {
  if (node.isMesh) {
    node.castShadow = true;
    node.receiveShadow = true;
  }
});

const geometry = new THREE.PlaneGeometry(500, 500);
geometry.rotateX(-Math.PI / 2);
const material = new THREE.ShadowMaterial();
material.opacity = 0.3;
const plane = new THREE.Mesh(geometry, material);
plane.position.y = -0.5;
plane.receiveShadow = true;
scene.add(plane);

const camera = new THREE.PerspectiveCamera(
  6,
  sizes.width / sizes.height,
  0.1,
  100
);
camera.position.set(5, 5, 10);
scene.add(camera);

const light1 = new THREE.HemisphereLight(0xffffff, 0xffffff, 2);
light1.position.set(0, 0, 0);
scene.add(light1);

const light2 = new THREE.DirectionalLight("#FFFFFF", 2);
light2.position.set(0, 10, 10);
light2.castShadow = true;
light2.receiveShadow = true;
light2.shadow.radius = 10;
light2.shadow.blurSamples = 10;
light2.shadow.bias = -0.001;
light2.shadow.mapSize.width = 1024;
light2.shadow.mapSize.height = 1024;

scene.add(light2);

const controls = new OrbitControls(camera, canvas);
controls.autoRotate = false;
controls.autoRotateSpeed = 1.5;
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.enableZoom = false;
controls.enablePan = false;
controls.minDistance = 5;
controls.maxDistance = 20;
controls.minPolarAngle = Math.PI / 180;
controls.maxPolarAngle = Math.PI / 2;

const controls2 = new TrackballControls(camera, canvas);
controls2.noRotate = true;
controls2.noPan = true;
controls2.noZoom = false;
controls2.zoomSpeed = 1.5;

const renderer = new THREE.WebGLRenderer({
  canvas: canvas,
  antialias: true,
  alpha: true,
  powerPreference: "high-performance"
});

renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

window.addEventListener("resize", () => {
  sizes.width = modelContainer.offsetWidth;
  sizes.height = modelContainer.offsetHeight;
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const tick = () => {
  const target = controls.target;
  const delta = clock.getDelta();
  controls.update(delta);
  controls2.target.set(target.z, target.y, target.z);
  controls2.update();
  renderer.render(scene, camera);
  window.requestAnimationFrame(tick);
};

tick();

const skin = gltf_1.scene.getObjectByName("Skin-group");
const muscles = gltf_1.scene.getObjectByName("Muscles-group");
const bones = gltf_1.scene.getObjectByName("Bones-group");
const eyes = gltf_1.scene.getObjectByName("Eyes-group");
const brain = gltf_2.scene.getObjectByName("Brain-group");
const veins = gltf_2.scene.getObjectByName("Veins-group");
const ent = gltf_2.scene.getObjectByName("ENT-group");
const hair = gltf_1.scene.getObjectByName("Hair");
const scalp = gltf_1.scene.getObjectByName("Scalp");
const skinLeft = gltf_1.scene.getObjectByName("Skin-left");
const skinRight = gltf_1.scene.getObjectByName("Skin-right");
const eyelashLeft = gltf_1.scene.getObjectByName("Eyelash-left");
const muscle_1 = gltf_1.scene.getObjectByName("Temporal-fascia");
const muscle_2 = gltf_1.scene.getObjectByName("Temporalis");
const muscle_3 = gltf_1.scene.getObjectByName("Auricularis-superior");
const muscle_4 = gltf_1.scene.getObjectByName("Auricularis-anterior");
const bone_1 = gltf_1.scene.getObjectByName("Parietal-2");
const bone_2 = gltf_1.scene.getObjectByName("Os-temporale-2");
const bone_3 = gltf_1.scene.getObjectByName("Clavicle-1");
const bone_4 = gltf_1.scene.getObjectByName("Clavicle-2");
const bone_5 = gltf_1.scene.getObjectByName("Manubrium");
const bone_6 = gltf_1.scene.getObjectByName("Sternoclavicular-ligament-1");
const bone_7 = gltf_1.scene.getObjectByName("Sternoclavicular-ligament-2");
const bone_8 = gltf_1.scene.getObjectByName("Rib-1");
const bone_9 = gltf_1.scene.getObjectByName("Rib-2");
const spinalCord = gltf_1.scene.getObjectByName("Spinal-cord");
const group_2 = gltf_2.scene.getObjectByName("Main-group-2");

hair.material.transparent = true;
scalp.material.transparent = true;
skinLeft.material.transparent = true;
eyelashLeft.material.transparent = true;
muscle_1.material.transparent = true;
muscle_2.material.transparent = true;
muscle_3.material.transparent = true;
muscle_4.material.transparent = true;
bone_1.material.transparent = true;
bone_2.material.transparent = true;
hair.renderOrder = 1;
scalp.renderOrder = -1;
skinLeft.renderOrder = -2;
skinRight.renderOrder = -2;

autoRotate.addEventListener("change", () => {
  if (autoRotate.checked) {
    controls.autoRotate = true;
  } else {
    controls.autoRotate = false;
  }
});

expandModel.addEventListener("change", () => {
  if (expandModel.checked) {
    controls.autoRotate = false;
    autoRotate.checked = false;
    model_2.visible = true;
    crossSection.setAttribute("disabled", "");
    crossSectionBtn.setAttribute("disabled", "");
    layers.setAttribute("disabled", "");
    layersBtn.setAttribute("disabled", "");
    animate(camera.position, {
      x: 0,
      y: 0,
      z: 15,
      ease: "inOut(4)",
      duration: 1600
    });
    let delayTime;
    if (camera.position.z >= 14) {
      delayTime = 0;
    } else {
      delayTime = 800;
      console.log("Delay:800");
    }
    animate(skin.position, {
      x: -0.7,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(muscles.position, {
      x: -0.25,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(bones.position, {
      x: 0.25,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(eyes.position, {
      x: 0.7,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(group_2.position, {
      x: 0.7,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(spinalCord.position, {
      x: 5.45,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    btnIcon.classList.remove("fa-up-right-and-down-left-from-center");
    btnIcon.classList.add("fa-down-left-and-up-right-to-center");
  } else {
    crossSection.removeAttribute("disabled");
    crossSectionBtn.removeAttribute("disabled");
    layers.removeAttribute("disabled");
    layersBtn.removeAttribute("disabled");
    animate(skin.position, {
      x: 0,
      duration: 1200,
      ease: "inOut(4)"
    });
    animate(muscles.position, {
      x: 0,
      duration: 1200,
      ease: "inOut(4)"
    });
    animate(bones.position, {
      x: 0,
      duration: 1200,
      ease: "inOut(4)"
    });
    animate(eyes.position, {
      x: 0,
      duration: 1200,
      ease: "inOut(4)"
    });
    animate(group_2.position, {
      x: 0,
      duration: 1200,
      ease: "inOut(4)"
    });
    animate(spinalCord.position, {
      x: 0,
      duration: 1200,
      ease: "inOut(4)"
    });
    btnIcon.classList.remove("fa-down-left-and-up-right-to-center");
    btnIcon.classList.add("fa-up-right-and-down-left-from-center");
  }
});

crossSection.addEventListener("change", () => {
  if (crossSection.checked) {
    expandModel.setAttribute("disabled", "");
    expandModelBtn.setAttribute("disabled", "");
    layers.setAttribute("disabled", "");
    layersBtn.setAttribute("disabled", "");
    controls.autoRotate = false;
    autoRotate.checked = false;
    model_2.visible = true;
    animate(camera.position, {
      x: 6,
      y: 2,
      z: 6,
      ease: "inOut(4)",
      duration: 1600
    });
    let delayTime;
    if (camera.position.z < 6.1 && camera.position.z > 6) {
      delayTime = 0;
    } else {
      delayTime = 800;
    }
    animate(hair.material, {
      opacity: 0,
      duration: 800,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(scalp.material, {
      opacity: 0,
      duration: 800,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(skinLeft.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(eyelashLeft.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(muscle_1.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(muscle_2.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(muscle_3.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(muscle_4.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(bone_1.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    animate(bone_2.material, {
      opacity: 0,
      duration: 1200,
      delay: delayTime,
      ease: "inOut(4)"
    });
    skinLeft.material.alphaHash = true;
  } else {
    expandModel.removeAttribute("disabled");
    expandModelBtn.removeAttribute("disabled");
    layers.removeAttribute("disabled");
    layersBtn.removeAttribute("disabled");
    animate(hair.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(scalp.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(skinLeft.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(eyelashLeft.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(muscle_1.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(muscle_2.material, {
      opacity: 1,
      duration: 800,
      ease: "inOut(4)"
    });
    animate(muscle_3.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(muscle_4.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(bone_1.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    animate(bone_2.material, {
      opacity: 1,
      duration: 1000,
      ease: "inOut(4)"
    });
    skinLeft.material.alphaHash = false;
  }
});

layers.addEventListener("change", () => {
  if (layers.checked) {
    crossSection.setAttribute("disabled", "");
    crossSectionBtn.setAttribute("disabled", "");
    expandModel.setAttribute("disabled", "");
    expandModelBtn.setAttribute("disabled", "");
    controls.autoRotate = false;
    autoRotate.checked = false;
    model_2.visible = true;
    animate(".layer-selection-container", {
      bottom: "0px",
      duration: 2000,
      ease: spring({
        bounce: 0.3,
        duration: 600
      })
    });
    animate(camera.position, {
      x: 0,
      y: 0,
      z: 10,
      ease: "inOut(4)",
      duration: 1600
    });
    muscles.traverse(function (node) {
      if (node.material) {
        node.renderOrder = -3;
      }
    });
    bones.traverse(function (node) {
      if (node.material) {
        node.renderOrder = -4;
      }
    });
    ent.traverse(function (node) {
      if (node.material) {
        node.renderOrder = -5;
      }
    });
    veins.traverse(function (node) {
      if (node.material) {
        node.renderOrder = -6;
      }
    });
  } else {
    const selection = document.querySelectorAll(".layer-selection");
    crossSection.removeAttribute("disabled");
    crossSectionBtn.removeAttribute("disabled");
    expandModel.removeAttribute("disabled");
    expandModelBtn.removeAttribute("disabled");
    selection.forEach((element) => {
      element.classList.remove("layer-selected");
    });
    animate(".layer-selection-container", {
      bottom: "-160px",
      duration: 2000,
      ease: spring({
        bounce: 0.3,
        duration: 600
      })
    });
    animate(skinLeft.material, {
      opacity: 1,
      duration: 1400,
      ease: "inOut(4)"
    });
    animate(skinRight.material, {
      opacity: 1,
      duration: 1400,
      ease: "inOut(4)"
    });
    animate(hair.material, {
      opacity: 1,
      duration: 1400,
      ease: "inOut(4)"
    });
    animate(scalp.material, {
      opacity: 1,
      duration: 1400,
      ease: "inOut(4)"
    });
    skin.traverse(function (node) {
      if (node.material) {
        node.material.alphaHash = false;
      }
    });
    muscles.traverse(function (node) {
      if (node.material) {
        animate(node.material, {
          opacity: 1,
          duration: 1400,
          ease: "inOut(4)"
        });
      }
    });
    bones.traverse(function (node) {
      if (node.material) {
        animate(node.material, {
          opacity: 1,
          duration: 1400,
          ease: "inOut(4)"
        });
      }
    });
    ent.traverse(function (node) {
      if (node.material) {
        animate(node.material, {
          opacity: 1,
          duration: 1400,
          ease: "inOut(4)"
        });
      }
    });
    veins.traverse(function (node) {
      if (node.material) {
        animate(node.material, {
          opacity: 1,
          duration: 1400,
          ease: "inOut(4)"
        });
      }
    });
  }
});

document.querySelectorAll(".layer-selection").forEach((element) =>
  element.addEventListener("click", function () {
    if (!event.target.classList.contains("layer-selected")) {
      const selection = document.querySelectorAll(".layer-selection");
      selection.forEach((element) => {
        element.classList.remove("layer-selected");
        event.currentTarget.classList.add("layer-selected");
      });
    }
  })
);

layer_1.addEventListener("click", () => {
  skin.visible = true;
  skin.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = false;
      animate(node.material, {
        opacity: 0.65,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  animate(hair.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  animate(scalp.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  muscles.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  bones.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  ent.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  veins.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
});

layer_2.addEventListener("click", () => {
  skin.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = false;
      animate(node.material, {
        opacity: 0.6,
        duration: 1000,
        ease: "inOut(4)"
      });
    }
  });
  animate(hair.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  animate(scalp.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  muscles.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  bones.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  ent.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  veins.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = 0.1;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
});

layer_3.addEventListener("click", () => {
  skin.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      setTimeout(function () {
        node.material.alphaHash = true;
      }, 1000);
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  animate(hair.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  animate(scalp.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  muscles.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  bones.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  ent.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  veins.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
});

layer_4.addEventListener("click", () => {
  skin.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      setTimeout(function () {
        node.material.alphaHash = true;
      }, 1000);
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  animate(hair.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  animate(scalp.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  muscles.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  bones.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = false;
      animate(node.material, {
        opacity: 0.6,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  bone_3.renderOrder = -6;
  bone_4.renderOrder = -6;
  bone_5.renderOrder = -6;
  bone_6.renderOrder = -5;
  bone_7.renderOrder = -5;
  ent.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      setTimeout(function () {
        node.material.alphaHash = true;
      }, 100);
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  veins.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
});

layer_5.addEventListener("click", () => {
  skin.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = false;
      animate(node.material, {
        opacity: 0.7,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  animate(hair.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  animate(scalp.material, {
    opacity: 0,
    duration: 1000,
    ease: "inOut(4)"
  });
  muscles.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.alphaHash = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  bones.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 0,
        duration: 1600,
        ease: "inOut(4)"
      });
      setTimeout(function () {
        node.material.alphaHash = true;
      }, 1000);
    }
  });
  ent.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      node.material.visible = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
  veins.traverse(function (node) {
    if (node.material) {
      node.material.transparent = true;
      animate(node.material, {
        opacity: 1,
        duration: 1600,
        ease: "inOut(4)"
      });
    }
  });
});