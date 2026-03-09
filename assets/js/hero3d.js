
window.initStreetUnion3D = function initStreetUnion3D(){
  if(!window.THREE) return;
  const mounts = document.querySelectorAll("[data-hero-3d]");
  mounts.forEach((mount) => {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 1000);
    camera.position.set(0, 1.1, 6.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.2));

    const warmLight = new THREE.DirectionalLight(0xffd1a1, 1.2);
    warmLight.position.set(3,4,5);
    scene.add(warmLight);

    const pinkLight = new THREE.DirectionalLight(0xff4f93, 0.8);
    pinkLight.position.set(-4,2,-2);
    scene.add(pinkLight);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, transparent:true, opacity:0.13, roughness:0.2, transmission:0.5, clearcoat:1
    });
    const bun = new THREE.MeshStandardMaterial({ color: 0xd08a3c, roughness: 0.88 });
    const patty = new THREE.MeshStandardMaterial({ color: 0x4f2d17, roughness: 1 });
    const lettuce = new THREE.MeshStandardMaterial({ color: 0x7bcf53, roughness: 0.8 });
    const cheese = new THREE.MeshStandardMaterial({ color: 0xffcf45, roughness: 0.7 });
    const warm = new THREE.MeshStandardMaterial({ color: 0xff9a2f, roughness: 0.55 });
    const pink = new THREE.MeshStandardMaterial({ color: 0xff2e74, roughness: 0.4 });
    const cup = new THREE.MeshStandardMaterial({ color: 0xf6f6f6, roughness: 0.35 });

    const root = new THREE.Group();
    scene.add(root);

    const stage = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.5, 0.32, 48), glassMat);
    stage.position.y = -1.65;
    root.add(stage);

    const stageGlow = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.06, 16, 120), pink);
    stageGlow.rotation.x = Math.PI/2;
    stageGlow.position.y = -1.45;
    root.add(stageGlow);

    const burger = new THREE.Group();
    const topBun = new THREE.Mesh(new THREE.SphereGeometry(1.15, 42, 32, 0, Math.PI*2, 0, Math.PI/2), bun);
    topBun.scale.y = 0.58; topBun.position.y = 1.02; burger.add(topBun);
    const pattyMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.04,1.04,0.28,40), patty);
    pattyMesh.position.y = 0.18; burger.add(pattyMesh);
    const cheeseMesh = new THREE.Mesh(new THREE.BoxGeometry(1.55,0.06,1.55), cheese);
    cheeseMesh.rotation.y = 0.42; cheeseMesh.position.y = 0.42; burger.add(cheeseMesh);
    const lettuceMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(0.88,0.09,100,16,2,5), lettuce);
    lettuceMesh.scale.set(1,0.16,1); lettuceMesh.position.y = 0.58; burger.add(lettuceMesh);
    const bottomBun = new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.08,0.34,40), bun);
    bottomBun.position.y = -0.26; burger.add(bottomBun);
    burger.position.set(-1.55,-0.42,0);
    burger.rotation.y = 0.55;
    root.add(burger);

    const drink = new THREE.Group();
    const cupMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.72,0.88,1.95,36), cup);
    drink.add(cupMesh);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.82,0.92,0.14,36), warm);
    lid.position.y = 1.0; drink.add(lid);
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,1.5,14), pink);
    straw.position.set(0.18,1.55,0); straw.rotation.z = -0.15; drink.add(straw);
    drink.position.set(1.75,-0.35,0.35);
    drink.rotation.y = -0.55;
    root.add(drink);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.58,0.05,16,64), warm);
    ring1.position.set(-2.4,1.6,-0.8); root.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.42,0.04,16,64), pink);
    ring2.position.set(2.35,1.3,-0.5); root.add(ring2);

    function resize(){
      const w = mount.clientWidth || 320;
      const h = mount.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener("resize", resize);

    let t = 0;
    function animate(){
      t += 0.01;
      burger.rotation.y += 0.006;
      drink.rotation.y -= 0.005;
      burger.position.y = -0.42 + Math.sin(t*1.8)*0.05;
      drink.position.y = -0.35 + Math.cos(t*1.6)*0.05;
      ring1.rotation.x += 0.01; ring1.rotation.y += 0.005;
      ring2.rotation.y -= 0.01; ring2.rotation.z += 0.005;
      root.rotation.y = Math.sin(t*0.35)*0.14;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();
  });
};
