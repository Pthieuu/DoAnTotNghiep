"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  VRM,
  VRMExpressionPresetName,
  VRMHumanBoneName,
  VRMLoaderPlugin,
  VRMUtils,
} from "@pixiv/three-vrm";

export type AvatarState = "idle" | "listening" | "thinking" | "speaking";

export type SpeechMetrics = {
  volume: number;
  low: number;
  mid: number;
  high: number;
};

type Props = {
  state: AvatarState;
  className?: string;
  onReady?: (expressions: string[]) => void;
  horizontalOffset?: number;
  modelUrl?: string;
  getSpeechMetrics?: () => SpeechMetrics;
  /** Wave hello once, as soon as the model is visible. */
  greetOnReady?: boolean;
};

const VISEMES = ["aa", "ih", "ou", "ee", "oh"] as const satisfies readonly VRMExpressionPresetName[];
const MOOD_PRESETS = ["relaxed", "happy", "neutral"] as const satisfies readonly VRMExpressionPresetName[];

const stateMoodTargets: Record<AvatarState, Record<typeof MOOD_PRESETS[number], number>> = {
  idle: { relaxed: 0.22, happy: 0.12, neutral: 0.0 },
  listening: { relaxed: 0.30, happy: 0.22, neutral: 0.0 },
  thinking: { relaxed: 0.05, happy: 0.0, neutral: 0.40 },
  speaking: { relaxed: 0.16, happy: 0.18, neutral: 0.0 },
};

function damp(current: number, target: number, speed: number, delta: number): number {
  return current + (target - current) * (1 - Math.exp(-speed * delta));
}

/** Compute target vowel weights from real-time speech frequency bands. */
function computeVisemeTargets(
  activeState: AvatarState,
  time: number,
  metrics?: SpeechMetrics
): Record<typeof VISEMES[number], number> {
  const zero: Record<typeof VISEMES[number], number> = { aa: 0, ih: 0, ou: 0, ee: 0, oh: 0 };
  if (activeState !== "speaking") return zero;

  if (metrics && metrics.volume > 0) {
    const noiseFloor = 0.025;
    if (metrics.volume <= noiseFloor) return zero;
    const open = Math.min(0.82, Math.max(0, (metrics.volume - noiseFloor) * 3.1));
    const totalBand = metrics.low + metrics.mid + metrics.high + 0.0001;
    const lowRatio = metrics.low / totalBand;
    const midRatio = metrics.mid / totalBand;
    const highRatio = metrics.high / totalBand;

    // Gentle organic coarticulation across Japanese vowels synced to speech amplitude.
    const cycleA = 0.5 + 0.5 * Math.sin(time * 7.2);
    const cycleB = 0.5 + 0.5 * Math.cos(time * 5.3);

    const aa = open * Math.min(1, midRatio * 1.45 + 0.18 * cycleA);
    const oh = open * Math.min(0.85, lowRatio * 1.25 + 0.15 * cycleB);
    const ou = open * Math.min(0.75, lowRatio * 0.85 * (1 - cycleA * 0.4));
    const ih = open * Math.min(0.8, highRatio * 1.35 * (0.6 + 0.4 * cycleA));
    const ee = open * Math.min(0.8, (midRatio * 0.5 + highRatio * 0.7) * (0.5 + 0.5 * cycleB));

    const sum = aa + oh + ou + ih + ee;
    const scale = sum > 0.9 ? 0.9 / sum : 1;
    return {
      aa: aa * scale,
      ih: ih * scale,
      ou: ou * scale,
      ee: ee * scale,
      oh: oh * scale,
    };
  }

  // Soft syllabic fallback only when no audio analyser is connected.
  const syllable = Math.max(0, Math.sin(time * 8.5) * 0.65 + Math.sin(time * 13.7) * 0.35);
  const pause = Math.sin(time * 1.9) > -0.65 ? 1 : 0;
  const open = 0.45 * syllable * pause;
  const blend = 0.5 + 0.5 * Math.sin(time * 3.4);
  return {
    aa: open * (0.55 + 0.25 * blend),
    ih: open * 0.22 * (1 - blend),
    ou: open * 0.28 * blend,
    ee: open * 0.18 * (1 - blend),
    oh: open * 0.32 * blend,
  };
}

const CORE_BONES: readonly VRMHumanBoneName[] = [
  "hips", "spine", "chest", "upperChest", "neck", "head",
  "leftShoulder", "rightShoulder",
  "leftUpperArm", "rightUpperArm", "leftLowerArm", "rightLowerArm", "leftHand", "rightHand",
  "leftUpperLeg", "rightUpperLeg", "leftLowerLeg", "rightLowerLeg", "leftFoot", "rightFoot",
];

const FINGER_BONE_SUFFIXES = [
  "ThumbMetacarpal", "ThumbProximal", "ThumbDistal",
  "IndexProximal", "IndexIntermediate", "IndexDistal",
  "MiddleProximal", "MiddleIntermediate", "MiddleDistal",
  "RingProximal", "RingIntermediate", "RingDistal",
  "LittleProximal", "LittleIntermediate", "LittleDistal",
] as const;

const TRACKED_BONES: readonly VRMHumanBoneName[] = [
  ...CORE_BONES,
  ...FINGER_BONE_SUFFIXES.flatMap((suffix) => [`left${suffix}`, `right${suffix}`] as VRMHumanBoneName[]),
];

const FINGER_CURL_SPECS = [
  { name: "Index", prox: 0.10, inter: 0.14, dist: 0.08, splay: -0.04 },
  { name: "Middle", prox: 0.14, inter: 0.19, dist: 0.11, splay: 0.0 },
  { name: "Ring", prox: 0.20, inter: 0.26, dist: 0.15, splay: 0.03 },
  { name: "Little", prox: 0.26, inter: 0.32, dist: 0.19, splay: 0.06 },
] as const;

type ArmSide = "left" | "right";
type ArmPoseAngles = {
  shZ: number;
  uaX: number; uaY: number; uaZ: number;
  laX: number; laY: number; laZ: number;
  haX: number; haY: number; haZ: number;
  fingerOpen: number;
};

/** Compute natural asymmetric presenter/speaker arm, wrist, and finger openness targets. */
function computePresentingArmPose(
  side: ArmSide,
  breath: number,
  gestureTime: number,
  speakWeight: number,
  thinkWeight: number,
  voiceEnergy: number,
  lead: number
): ArmPoseAngles {
  const restBreath = breath * 0.012;
  const phaseShift = side === "right" ? 0.0 : 1.45;
  const openAmt = 0.5 + 0.5 * Math.sin(
    gestureTime * (side === "right" ? 0.56 : 0.62) + (side === "right" ? 0.2 : -0.4)
  );
  const energyScale = 0.45 + 0.55 * voiceEnergy;
  const beat = (
    0.58 * Math.sin(gestureTime * (side === "right" ? 2.2 : 1.85) + phaseShift) +
    0.42 * Math.sin(gestureTime * (side === "right" ? 1.32 : 1.12) + phaseShift * 0.5)
  ) * energyScale;
  const pulse = 0.5 + 0.5 * beat;
  const emphasis = speakWeight * (0.30 + 0.70 * lead);

  const shZ = THREE.MathUtils.lerp(
    -0.05 - restBreath,
    -0.02 + emphasis * 0.045 + pulse * 0.015 * speakWeight,
    speakWeight
  );
  // Rest pose lets arms hang calmly along the sides with a soft elbow bend (no stiff forward hover).
  let uaX = THREE.MathUtils.lerp(0.03, -0.06 - emphasis * 0.16 - pulse * 0.07, speakWeight);
  let uaY = THREE.MathUtils.lerp(
    -0.04,
    -0.22 + openAmt * 0.18 * emphasis + Math.sin(gestureTime * 0.72 + phaseShift) * 0.05 * emphasis,
    speakWeight
  );
  let uaZ = THREE.MathUtils.lerp(
    -1.18 + restBreath,
    -1.04 + emphasis * 0.22 + openAmt * 0.05 * emphasis + pulse * 0.05,
    speakWeight
  );

  let laX = THREE.MathUtils.lerp(0.02, 0.22 + emphasis * 0.14 + openAmt * 0.14 * emphasis + beat * 0.07, speakWeight);
  let laY = THREE.MathUtils.lerp(
    -0.20,
    -1.32 + openAmt * 0.28 * emphasis - (1 - openAmt) * 0.14 * emphasis,
    speakWeight
  );
  let laZ = THREE.MathUtils.lerp(restBreath * 0.4, 0.14 + emphasis * 0.28 + pulse * 0.12, speakWeight);

  let haX = THREE.MathUtils.lerp(0.06, -1.10 - emphasis * 0.22 - openAmt * 0.14 * emphasis, speakWeight);
  let haY = THREE.MathUtils.lerp(0.0, -0.02 - openAmt * 0.16 * emphasis + beat * 0.12 * emphasis, speakWeight);
  let haZ = THREE.MathUtils.lerp(-0.08, 0.04 + beat * 0.12 * emphasis, speakWeight);
  let fingerOpen = THREE.MathUtils.lerp(
    0.18,
    0.52 + 0.35 * emphasis * (0.5 + 0.5 * openAmt) + 0.12 * pulse * speakWeight,
    speakWeight
  );

  // Subtle calm pause on the dominant arm while thinking.
  if (side === "right" && thinkWeight > 0.001) {
    uaX = THREE.MathUtils.lerp(uaX, 0.0, thinkWeight);
    uaY = THREE.MathUtils.lerp(uaY, -0.08, thinkWeight);
    uaZ = THREE.MathUtils.lerp(uaZ, -1.16, thinkWeight);
    laX = THREE.MathUtils.lerp(laX, 0.04, thinkWeight);
    laY = THREE.MathUtils.lerp(laY, -0.42, thinkWeight);
    laZ = THREE.MathUtils.lerp(laZ, 0.04, thinkWeight);
    haX = THREE.MathUtils.lerp(haX, -0.10, thinkWeight);
    haY = THREE.MathUtils.lerp(haY, 0.0, thinkWeight);
    haZ = THREE.MathUtils.lerp(haZ, -0.05, thinkWeight);
    fingerOpen = THREE.MathUtils.lerp(fingerOpen, 0.22, thinkWeight);
  }

  return { shZ, uaX, uaY, uaZ, laX, laY, laZ, haX, haY, haZ, fingerOpen };
}

const WAVE_DURATION = 3.4;

/** Blend the right arm into a raised, palm-forward wave; weight eases in and out. */
function applyWave(pose: ArmPoseAngles, waveTime: number, weight: number): ArmPoseAngles {
  const swing = Math.sin(waveTime * 9);
  const wave: ArmPoseAngles = {
    shZ: 0.04,
    uaX: 0, uaY: -0.25, uaZ: -0.85,
    laX: 0, laY: 0, laZ: 2.2 + swing * 0.3,
    haX: -1.45, haY: 0, haZ: 0,
    fingerOpen: 1,
  };
  const blended = { ...pose };
  for (const key of Object.keys(wave) as (keyof ArmPoseAngles)[]) {
    blended[key] = THREE.MathUtils.lerp(pose[key], wave[key], weight);
  }
  return blended;
}

function waveWeightAt(waveTime: number): number {
  if (waveTime < 0 || waveTime >= WAVE_DURATION) return 0;
  return THREE.MathUtils.smoothstep(waveTime, 0, 0.6) * (1 - THREE.MathUtils.smoothstep(waveTime, WAVE_DURATION - 0.8, WAVE_DURATION));
}

export default function VrmAvatar({
  state,
  className,
  onReady,
  horizontalOffset = 0,
  modelUrl = "/models/Hiro.vrm",
  getSpeechMetrics,
  greetOnReady = false,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state);
  const onReadyRef = useRef(onReady);
  const speechMetricsRef = useRef(getSpeechMetrics);
  const greetRef = useRef(greetOnReady);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => { stateRef.current = state; }, [state]);
  useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
  useEffect(() => { greetRef.current = greetOnReady; }, [greetOnReady]);
  useEffect(() => { speechMetricsRef.current = getSpeechMetrics; }, [getSpeechMetrics]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let disposed = false;
    let frame = 0;
    let vrm: VRM | null = null;
    let renderer: THREE.WebGLRenderer | null = null;
    let fitCamera: (() => void) | null = null;

    const bodyBones: Record<string, THREE.Object3D> = {};
    const bodyRest: Record<string, THREE.Quaternion> = {};

    const scene = new THREE.Scene();
    scene.background = null;
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

    // 3-point studio portrait lighting for natural skin depth and hair highlights.
    scene.add(new THREE.HemisphereLight(0xf8fafc, 0x475569, 1.05));
    const keyLight = new THREE.DirectionalLight(0xfff1e2, 1.75);
    keyLight.position.set(-1.8, 3.2, 3.5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.72);
    fillLight.position.set(2.4, 1.8, 2.0);
    scene.add(fillLight);
    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.95);
    rimLight.position.set(0.5, 2.8, -3.0);
    scene.add(rimLight);

    const lookAtTarget = new THREE.Object3D();
    scene.add(lookAtTarget);

    const clock = new THREE.Clock();

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.96;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      host.appendChild(renderer.domElement);
    } catch {
      setTimeout(() => {
        if (!disposed) {
          setError("Your browser cannot initialize WebGL. Please enable hardware acceleration or try another browser.");
          setStatus("error");
        }
      }, 0);
      return;
    }

    const resize = () => {
      if (!renderer) return;
      const width = Math.max(host.clientWidth, 1);
      const height = Math.max(host.clientHeight, 1);
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      fitCamera?.();
    };
    const handlePixelRatioChange = () => {
      resize();
      pixelRatioQuery?.removeEventListener("change", handlePixelRatioChange);
      pixelRatioQuery = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      pixelRatioQuery.addEventListener("change", handlePixelRatioChange);
    };
    let pixelRatioQuery: MediaQueryList | null = window.matchMedia(
      `(resolution: ${window.devicePixelRatio}dppx)`,
    );
    pixelRatioQuery.addEventListener("change", handlePixelRatioChange);
    window.addEventListener("resize", resize);
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const loader = new GLTFLoader();
    loader.register((parser) => new VRMLoaderPlugin(parser));
    loader.load(modelUrl, (gltf) => {
      if (disposed) {
        VRMUtils.deepDispose(gltf.scene);
        return;
      }
      vrm = gltf.userData.vrm as VRM;
      const humanoid = vrm.humanoid;
      for (const name of TRACKED_BONES) {
        const bone = humanoid?.getNormalizedBoneNode(name);
        if (bone) {
          bodyBones[name] = bone;
          bodyRest[name] = bone.quaternion.clone();
        }
      }

      scene.add(vrm.scene);
      VRMUtils.rotateVRM0(vrm);

      if (vrm.lookAt) {
        vrm.lookAt.target = lookAtTarget;
      }

      const eulerScratch = new THREE.Euler();
      const quatScratch = new THREE.Quaternion();
      const poseBone = (name: string, x: number, y: number, z: number) => {
        const bone = bodyBones[name];
        const rest = bodyRest[name];
        if (!bone || !rest) return;
        eulerScratch.set(x, y, z);
        quatScratch.setFromEuler(eulerScratch);
        bone.quaternion.copy(rest).multiply(quatScratch);
      };
      // Reflection across the YZ plane preserves X rotation and negates Y and Z.
      const poseMirrored = (side: ArmSide, suffix: string, x: number, y: number, z: number) => {
        const sign = side === "left" ? 1 : -1;
        poseBone(`${side}${suffix}`, x, sign * y, sign * z);
      };
      const poseFingers = (side: ArmSide, openness: number) => {
        const relax = 1 - openness;
        poseMirrored(side, "ThumbMetacarpal", 0.20 + relax * 0.08, -0.14 - relax * 0.10, -0.06 - relax * 0.08);
        poseMirrored(side, "ThumbProximal", 0.10 + relax * 0.06, -0.10 - relax * 0.12, -0.06 - relax * 0.08);
        poseMirrored(side, "ThumbDistal", 0, -0.12 - relax * 0.14, 0);

        const curlScale = 0.55 + relax * 0.85;
        for (const finger of FINGER_CURL_SPECS) {
          poseMirrored(side, `${finger.name}Proximal`, 0, finger.splay, -finger.prox * curlScale);
          poseMirrored(side, `${finger.name}Intermediate`, 0, 0, -finger.inter * curlScale);
          poseMirrored(side, `${finger.name}Distal`, 0, 0, -finger.dist * curlScale);
        }
      };

      const applyInterviewPosture = (
        time: number,
        gestureTime: number,
        nodAmount: number,
        speakWeight: number,
        listenWeight: number,
        thinkWeight: number,
        voiceEnergy: number,
        waveTime = -1
      ) => {
        const waveWeight = waveWeightAt(waveTime);
        const breath = Math.sin(time * 1.35);
        const talkWave = Math.sin(gestureTime * 1.9) * 0.65 + Math.sin(gestureTime * 3.1) * 0.35;
        const rightBaseLead = THREE.MathUtils.clamp(0.5 + 0.5 * Math.sin(gestureTime * 0.44 + 0.35), 0, 1);
        const leftBaseLead = 1 - rightBaseLead;
        const twoHandOpen = Math.pow(Math.max(0, Math.sin(gestureTime * 0.29 + 0.9)), 2);
        const rightLead = Math.max(rightBaseLead, twoHandOpen * 0.85);
        const leftLead = Math.max(leftBaseLead, twoHandOpen * 0.85);
        const leadTurn = rightBaseLead - leftBaseLead;

        // Subtle torso breathing, engaged presentation lean, and shift toward the leading hand.
        poseBone("spine", 0.025 + breath * 0.008 + speakWeight * 0.025, speakWeight * leadTurn * -0.034, 0);
        poseBone(
          "chest",
          breath * 0.012 + speakWeight * 0.016,
          speakWeight * (talkWave * 0.016 + leadTurn * -0.042),
          0
        );

        // Natural head contact, conversational micro-motion, and aizuchi nodding when listening.
        const headPitch =
          nodAmount * 0.14 +
          speakWeight * Math.sin(gestureTime * 2.5) * 0.028 -
          thinkWeight * 0.05 +
          breath * 0.008;
        const headYaw =
          Math.sin(time * 0.55) * 0.020 +
          speakWeight * (talkWave * 0.030 - leadTurn * 0.032) +
          thinkWeight * 0.08;
        const headRoll = waveWeight * 0.06 + listenWeight * 0.032 + Math.sin(time * 0.7) * 0.014;
        poseBone("neck", headPitch * 0.35, headYaw * 0.35, headRoll * 0.35);
        poseBone("head", headPitch * 0.65, headYaw * 0.65, headRoll * 0.65);

        // Presenter arms, open palms, and soft finger posture across poised/speaking/thinking states.
        const applyArm = (side: ArmSide, lead: number) => {
          let angles = computePresentingArmPose(
            side,
            breath,
            gestureTime,
            speakWeight,
            thinkWeight,
            voiceEnergy,
            lead
          );
          if (side === "right" && waveWeight > 0) angles = applyWave(angles, waveTime, waveWeight);
          poseMirrored(side, "Shoulder", 0, 0, angles.shZ);
          poseMirrored(side, "UpperArm", angles.uaX, angles.uaY, angles.uaZ);
          poseMirrored(side, "LowerArm", angles.laX, angles.laY, angles.laZ);
          poseMirrored(side, "Hand", angles.haX, angles.haY, angles.haZ);
          poseFingers(side, angles.fingerOpen);
        };
        applyArm("left", leftLead);
        applyArm("right", rightLead);

        // Steady standing/seated leg posture (no leg swaying).
        poseBone("leftUpperLeg", 0, 0, -0.02);
        poseBone("rightUpperLeg", 0, 0, 0.02);
        poseBone("leftLowerLeg", 0.02, 0, 0);
        poseBone("rightLowerLeg", 0.02, 0, 0);
      };

      applyInterviewPosture(0, 0, 0, 0, 0, 0, 0);
      vrm.update(0);
      vrm.scene.updateMatrixWorld(true);

      const head = humanoid?.getNormalizedBoneNode("head");
      const face = vrm.scene.getObjectByName("Face");
      const faceBounds = face ? new THREE.Box3().setFromObject(face, true) : null;
      const faceCenter = faceBounds && !faceBounds.isEmpty()
        ? faceBounds.getCenter(new THREE.Vector3())
        : head?.getWorldPosition(new THREE.Vector3()) ?? new THREE.Vector3();

      vrm.scene.position.x -= faceCenter.x;
      vrm.scene.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(vrm.scene, true);
      const center = bounds.getCenter(new THREE.Vector3());

      const hips = humanoid?.getNormalizedBoneNode("hips");
      const hipsPosition = new THREE.Vector3();
      hips?.getWorldPosition(hipsPosition);

      const chest = humanoid?.getNormalizedBoneNode("upperChest") ?? humanoid?.getNormalizedBoneNode("chest");
      const chestPosition = new THREE.Vector3();
      chest?.getWorldPosition(chestPosition);

      const top = (bounds.isEmpty() ? 1.9 : bounds.max.y) + 0.10;
      const bottom = hips
        ? hipsPosition.y + 0.01
        : chest
          ? chestPosition.y - 0.26
          : (bounds.min.y + (bounds.max.y - bounds.min.y) * 0.56);
      const frameHeight = Math.max(top - bottom, 0.76);
      const frameWidth = bounds.isEmpty()
        ? 0.82
        : Math.max(Math.min(bounds.max.x - bounds.min.x, 0.90), 0.82);
      const target = new THREE.Vector3(0, (top + bottom) / 2, center.z);

      fitCamera = () => {
        const requiredHeight = Math.max(frameHeight, frameWidth / Math.max(camera.aspect, 0.55));
        const distance = requiredHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.04;

        const targetWithOffset = target.clone();
        const horizontalHalfView = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
        targetWithOffset.x += horizontalOffset * distance * horizontalHalfView;

        camera.position.set(targetWithOffset.x, targetWithOffset.y, targetWithOffset.z + distance);
        camera.lookAt(targetWithOffset);
      };
      fitCamera();

      const expressions = Object.keys(vrm.expressionManager?.expressionMap ?? {});
      onReadyRef.current?.(expressions);
      setStatus("ready");

      // Animation state tracked across frames for smooth natural transitions.
      const exprValues: Record<string, number> = {};
      let nextBlinkAt = 2.6;
      let blinkProgress = -1;
      let nextNodAt = 1.8;
      let nodProgress = -1;
      let nodCount = 1;
      let gazeX = 0;
      let gazeY = 0;
      let speakWeight = 0;
      let listenWeight = 0;
      let thinkWeight = 0;
      let voiceEnergy = 0;
      let gestureTime = 0;
      let waveTime = greetRef.current ? 0 : -1;

      const animate = () => {
        if (disposed || !renderer || !vrm) return;
        frame = requestAnimationFrame(animate);
        const delta = Math.min(clock.getDelta(), 0.05);
        const time = clock.elapsedTime;
        const activeState = stateRef.current;
        if (waveTime >= 0) waveTime = waveTime < WAVE_DURATION ? waveTime + delta : -1;

        // 1. Randomized natural eye blink (with occasional double-blink).
        if (blinkProgress < 0 && time >= nextBlinkAt) {
          blinkProgress = 0;
        }
        let blinkValue = 0;
        if (blinkProgress >= 0) {
          const blinkDuration = 0.15;
          blinkProgress += delta;
          if (blinkProgress >= blinkDuration) {
            blinkProgress = -1;
            nextBlinkAt = time + (Math.random() < 0.15 ? 0.22 : 2.5 + Math.random() * 3.0);
          } else {
            blinkValue = Math.sin((blinkProgress / blinkDuration) * Math.PI);
          }
        }

        // 2. Authentic Japanese listening nods (aizuchi).
        if (activeState === "listening") {
          if (nodProgress < 0 && time >= nextNodAt) {
            nodProgress = 0;
            nodCount = Math.random() < 0.45 ? 2 : 1;
          }
        } else {
          nodProgress = -1;
        }
        let nodAmount = 0;
        if (nodProgress >= 0) {
          const nodDuration = nodCount === 2 ? 0.85 : 0.46;
          nodProgress += delta;
          if (nodProgress >= nodDuration) {
            nodProgress = -1;
            nextNodAt = time + 2.8 + Math.random() * 2.6;
          } else {
            nodAmount = Math.sin((nodProgress / nodDuration) * Math.PI * nodCount);
            nodAmount = Math.max(0, nodAmount);
          }
        }

        // 3. Smooth facial expressions + audio-reactive multi-vowel lip-sync.
        const metrics = speechMetricsRef.current?.();
        const manager = vrm.expressionManager;
        if (manager) {
          const moodTargets = stateMoodTargets[activeState];
          for (const preset of MOOD_PRESETS) {
            const nextVal = damp(exprValues[preset] ?? 0, preset === "happy" ? Math.max(moodTargets.happy, waveWeightAt(waveTime) * 0.5) : moodTargets[preset], 6, delta);
            exprValues[preset] = nextVal;
            if (manager.getExpression(preset)) manager.setValue(preset, nextVal);
          }

          const visemeTargets = computeVisemeTargets(activeState, time, metrics);
          for (const viseme of VISEMES) {
            const targetVal = visemeTargets[viseme];
            const prevVal = exprValues[viseme] ?? 0;
            const speed = targetVal > prevVal ? 24 : 15;
            const nextVal = damp(prevVal, targetVal, speed, delta);
            exprValues[viseme] = nextVal;
            if (manager.getExpression(viseme)) manager.setValue(viseme, nextVal);
          }

          if (manager.getExpression("blink")) {
            manager.setValue("blink", blinkValue);
          }
        }

        // 4. Natural eye contact via VRMLookAt (micro-saccades + thinking glance).
        const targetGazeX =
          activeState === "thinking" ? 0.24 : Math.sin(time * 0.43) * 0.04;
        const targetGazeY =
          activeState === "thinking" ? 0.16 : Math.cos(time * 0.61) * 0.025;
        gazeX = damp(gazeX, targetGazeX, 4.5, delta);
        gazeY = damp(gazeY, targetGazeY, 4.5, delta);
        lookAtTarget.position.set(
          camera.position.x + gazeX,
          camera.position.y + gazeY,
          camera.position.z
        );

        // 5. Smooth state & voice-paced gesture weights (lift smoothly to speak, settle gently at rest).
        const speakTarget = activeState === "speaking" ? 1 : 0;
        speakWeight = damp(speakWeight, speakTarget, speakTarget > speakWeight ? 5.2 : 3.4, delta);
        listenWeight = damp(listenWeight, activeState === "listening" ? 1 : 0, 5.0, delta);
        thinkWeight = damp(thinkWeight, activeState === "thinking" ? 1 : 0, 5.0, delta);
        const targetVoice =
          activeState === "speaking" && metrics
            ? Math.min(1, Math.max(0, (metrics.volume - 0.02) * 3.5))
            : 0;
        voiceEnergy = damp(voiceEnergy, targetVoice, 6.5, delta);
        gestureTime += delta * (0.45 + speakWeight * (0.30 + 0.65 * voiceEnergy));

        applyInterviewPosture(time, gestureTime, nodAmount, speakWeight, listenWeight, thinkWeight, voiceEnergy, waveTime);
        vrm.scene.position.y = 0.005 * Math.sin(time * 1.35);
        vrm.update(delta);
        renderer.render(scene, camera);
      };
      animate();
    }, undefined, (cause) => {
      if (disposed) return;
      console.error(`Failed to load ${modelUrl}`, cause);
      setError(`Could not load ${modelUrl}. Please verify the VRM file exists in public/models/ and reload the page.`);
      setStatus("error");
    });

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      pixelRatioQuery?.removeEventListener("change", handlePixelRatioChange);
      if (vrm) {
        scene.remove(vrm.scene);
        VRMUtils.deepDispose(vrm.scene);
      }
      renderer?.dispose();
      renderer?.domElement.remove();
    };
  }, [horizontalOffset, modelUrl, hostRef]);

  return (
    <div className={`relative h-full min-h-[340px] w-full overflow-hidden rounded-2xl ${className ?? ""}`}>
      <div ref={hostRef} className="absolute inset-0" />
      {status !== "ready" && (
        <div
          role={status === "error" ? "alert" : "status"}
          className={`absolute inset-0 z-10 flex items-center justify-center p-6 text-center ${
            status === "error" ? "bg-red-50 text-red-800" : "bg-[#edf3fb]/90 text-slate-700"
          }`}
        >
          {status === "loading" ? (
            <div>
              <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-700" />
              <p className="font-medium">Loading AI Interviewer...</p>
            </div>
          ) : (
            <p className="max-w-sm text-sm">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}
