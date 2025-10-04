// install this packeg :- npm i three@0.133.1

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const TEXTURE_PATH = "https://s3-us-west-2.amazonaws.com/s.cdpn.io/123879/";

export default function EarthTracker({ className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId;
    let resizeObserver;
    let camera, scene, renderer, controls;
    let sphere, sphereCloud, baseRotationPoint, worldRotationPoint;

    const earthRadius = 80;
    const degreeOffset = 90;

    const getEarthRotation = () => {
      const d = new Date();
      const minutes = d.getUTCHours() * 60 + d.getUTCMinutes();
      return minutes / 3.9907 + degreeOffset;
    };

    let degrees = getEarthRotation();
    const minuteTimer = setInterval(() => (degrees = getEarthRotation()), 60000);

    // Scene
    scene = new THREE.Scene();

    // Rotation parents
    baseRotationPoint = new THREE.Object3D();
    scene.add(baseRotationPoint);

    worldRotationPoint = new THREE.Object3D();
    scene.add(worldRotationPoint);

    const rotationPoint = new THREE.Object3D();
    rotationPoint.position.set(0, 0, earthRadius * 4);
    baseRotationPoint.add(rotationPoint);

    // Camera
    const getAspect = () =>
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight);
    camera = new THREE.PerspectiveCamera(45, getAspect(), 1, 10000);
    rotationPoint.add(camera);

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    container.appendChild(renderer.domElement);

    // Controls
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.maxDistance = earthRadius * 8;
    controls.minDistance = earthRadius * 2;
    controls.target.copy(new THREE.Vector3(0, 0, -1 * earthRadius * 4));

    // Lights
    scene.add(new THREE.AmbientLight(0x222222));

    const sun1 = new THREE.PointLight(0xffeecc, 1, 5000);
    sun1.position.set(-400, 0, 100);
    scene.add(sun1);

    [
      [-400, 0, 250],
      [-400, 0, -150],
      [-400, 150, 100],
      [-400, -150, 100],
    ].forEach((p) => {
      const l = new THREE.PointLight(0xffffff, 0.6, 4000);
      l.position.set(p, p[11], p[12]);
      scene.add(l);
    });

    // Earth
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    const colorMap = loader.load(TEXTURE_PATH + "ColorMap.jpg");
    const bumpMap = loader.load(TEXTURE_PATH + "Bump.jpg");
    const specMap = loader.load(TEXTURE_PATH + "SpecMask.jpg");

    const earthGeom = new THREE.SphereGeometry(earthRadius, 128, 128);
    const earthMat = new THREE.MeshPhongMaterial({
      color: "#ffffff",
      shininess: 5,
      map: colorMap,
      specularMap: specMap,
      specular: "#666666",
      bumpMap: bumpMap,
    });

    sphere = new THREE.Mesh(earthGeom, earthMat);
    sphere.rotation.y = -1 * ((8.7 * Math.PI) / 17); // initial prime‑meridian-ish focus
    worldRotationPoint.add(sphere);

    // Clouds shell
    const cloudGeom = new THREE.SphereGeometry(earthRadius + 0.2, 128, 128);
    const alphaMap = loader.load(TEXTURE_PATH + "alphaMap.jpg");
    const cloudMat = new THREE.MeshPhongMaterial({ alphaMap, transparent: true });
    sphereCloud = new THREE.Mesh(cloudGeom, cloudMat);
    scene.add(sphereCloud);

    // Glow sprite
    const glowMap = loader.load(TEXTURE_PATH + "glow.png");
    const spriteMat = new THREE.SpriteMaterial({
      map: glowMap,
      color: 0x0099ff,
      transparent: false,
      blending: THREE.AdditiveBlending,
    });
    const glow = new THREE.Sprite(spriteMat);
    glow.scale.set(earthRadius * 2.5, earthRadius * 2.5, 1);
    sphereCloud.add(glow);

    // Simple sun mesh (decorative)
    const sunGeom = new THREE.SphereGeometry(100, 16, 16);
    const sunMat = new THREE.MeshLambertMaterial({
      color: "#ffff55",
      emissive: "#ffff55",
    });
    const sunMesh = new THREE.Mesh(sunGeom, sunMat);
    sunMesh.position.set(-9500, 0, 0);
    scene.add(sunMesh);

    // Skybox: stable, version‑safe approach
    const addSkybox = () => {
      const urls = [
        TEXTURE_PATH + "test.jpg",
        TEXTURE_PATH + "test.jpg",
        TEXTURE_PATH + "test.jpg",
        TEXTURE_PATH + "test.jpg",
        TEXTURE_PATH + "test.jpg",
        TEXTURE_PATH + "test.jpg",
      ];
      const cubeLoader = new THREE.CubeTextureLoader();
      cubeLoader.setCrossOrigin("anonymous");
      const textureCube = cubeLoader.load(urls);
      // Docs: set CubeTexture as scene background directly
      scene.background = textureCube;
    };
    addSkybox();

    // Resize to container
    const fit = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    fit();

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(fit);
      resizeObserver.observe(container);
    } else {
      window.addEventListener("resize", fit);
    }

    // Loop
    const update = () => {
      worldRotationPoint.rotation.y = (degrees * Math.PI) / 180;
      sphereCloud.rotation.y += 0.00025;
      baseRotationPoint.rotation.y -= 0.00025;
    };
    const renderScene = () => renderer.render(scene, camera);
    const animate = () => {
      update();
      renderScene();
      rafId = requestAnimationFrame(animate);
    };
    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(rafId);
      clearInterval(minuteTimer);

      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener("resize", fit);

      const disposeMesh = (m) => {
        if (!m) return;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          if (!mat) return;
          ["map", "alphaMap", "bumpMap", "specularMap"].forEach((k) => {
            mat[k]?.dispose?.();
          });
          mat.dispose?.();
        });
        scene.remove(m);
      };

      disposeMesh(sphere);
      disposeMesh(sphereCloud);
      disposeMesh(sunMesh);

      renderer.dispose();
      if (renderer.domElement?.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className={`relative w-full h-full ${className}`} />;
}
