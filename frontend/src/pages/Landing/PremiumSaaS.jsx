import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, OrbitControls, RoundedBox } from '@react-three/drei';
import './PremiumSaaS.css';

const services = [
  {
    title: 'AI Expense Intelligence',
    description: 'Predictive spend insights with adaptive anomaly detection in real time.',
  },
  {
    title: 'Automated Approvals',
    description: 'Smart policy-driven routing with escalation paths and instant decisions.',
  },
  {
    title: 'Global Compliance',
    description: 'Region-aware tax rules, audit trails, and frictionless governance controls.',
  },
  {
    title: 'Executive Analytics',
    description: 'Interactive KPI dashboards for finance leaders and operations teams.',
  },
];

const avatars = [
  { name: 'Ava Chen', role: 'Product Strategy' },
  { name: 'Mason Reed', role: 'Finance Ops' },
  { name: 'Noah Kim', role: 'Growth Engineering' },
];

const socialLinks = [
  { label: 'LinkedIn', icon: 'in' },
  { label: 'Twitter', icon: '𝕏' },
  { label: 'GitHub', icon: '⌘' },
];

const buildingLayout = [
  { position: [-2.4, 0, -1.2], size: [0.6, 2.1, 0.6] },
  { position: [-1.4, 0.1, 0.4], size: [0.55, 1.5, 0.55] },
  { position: [-0.3, 0.2, -1.6], size: [0.72, 2.7, 0.72] },
  { position: [0.8, -0.05, 0.3], size: [0.7, 2.0, 0.7] },
  { position: [1.8, 0.1, -0.6], size: [0.58, 1.8, 0.58] },
  { position: [2.8, 0.2, 0.9], size: [0.52, 2.3, 0.52] },
  { position: [-0.9, -0.1, 1.2], size: [0.62, 1.7, 0.62] },
  { position: [1.1, 0.2, 1.5], size: [0.68, 2.4, 0.68] },
];

function FuturisticBuildings() {
  const groupRef = useRef();
  const blockRefs = useRef([]);

  const data = useMemo(
    () =>
      buildingLayout.map((block, i) => ({
        ...block,
        baseY: block.position[1],
        speed: 0.4 + i * 0.08,
        phase: i * 0.7,
      })),
    []
  );

  useFrame(({ clock }) => {
    const time = clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.y += 0.005;
      groupRef.current.position.y = Math.sin(time) * 0.2;
    }

    blockRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const block = data[index];
      mesh.position.y = block.baseY + Math.sin(time * block.speed + block.phase) * 0.06;
    });
  });

  return (
    <group ref={groupRef}>
      {data.map((block, index) => (
        <Float key={`building-${index}`} speed={0.8} rotationIntensity={0.08} floatIntensity={0.2}>
          <RoundedBox
            ref={(el) => {
              blockRefs.current[index] = el;
            }}
            args={block.size}
            radius={0.05}
            smoothness={4}
            position={block.position}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#3b82f6"
              metalness={0.82}
              roughness={0.24}
              emissive="#3b82f6"
              emissiveIntensity={0.14}
            />
          </RoundedBox>
        </Float>
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.25, 0]} receiveShadow>
        <circleGeometry args={[4.6, 64]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.3} />
      </mesh>
    </group>
  );
}

function PremiumSaaS() {
  const pageRef = useRef(null);

  useEffect(() => {
    const node = pageRef.current;
    if (!node) return undefined;

    const handleMove = (event) => {
      const { clientX, clientY } = event;
      const x = (clientX / window.innerWidth - 0.5) * 2;
      const y = (clientY / window.innerHeight - 0.5) * 2;

      node.style.setProperty('--mouse-x', `${x * 18}px`);
      node.style.setProperty('--mouse-y', `${y * 18}px`);
    };

    window.addEventListener('mousemove', handleMove);
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <main ref={pageRef} className="premium-page">
      <div className="bg-glow bg-glow-1" />
      <div className="bg-glow bg-glow-2" />

      <section className="hero-grid">
        <div className="hero-content glass-shell">
          <p className="hero-label">NEXT-GEN REIMBURSEMENT CLOUD</p>
          <h1>Innovate. Transform. Thrive.</h1>
          <p className="hero-subtext">
            Premium-grade finance orchestration for modern teams. Automate expenses, approvals,
            and insight pipelines with depth-first intelligence.
          </p>
          <button type="button" className="cta-button">
            Start Your Transformation
          </button>
        </div>

        <div className="hero-visual glass-shell">
          <Canvas shadows camera={{ position: [5.3, 3.8, 5.8], fov: 45 }}>
            <color attach="background" args={['#0f172a']} />
            <ambientLight intensity={0.35} />
            <hemisphereLight args={['#ffffff', '#1e293b', 0.4]} />
            <pointLight position={[3.5, 4, 2.4]} color="#3b82f6" intensity={1.8} castShadow />
            <pointLight position={[-3.5, 2.2, -2.4]} color="#6366f1" intensity={1.1} />
            <spotLight
              position={[0, 7, 0]}
              angle={0.45}
              penumbra={0.5}
              intensity={0.6}
              color="#3b82f6"
            />
            <FuturisticBuildings />
            <Environment preset="city" />
            <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.28} />
          </Canvas>
        </div>
      </section>

      <section className="service-grid">
        {services.map((service) => (
          <article className="service-card" key={service.title}>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
          </article>
        ))}
      </section>

      <section className="avatar-section glass-shell">
        <div className="section-header">
          <h2>Meet Your AI-Enhanced Team</h2>
          <p>Collaborative 3D presence with fluid motion and intelligent workflow awareness.</p>
        </div>

        <div className="avatar-grid">
          {avatars.map((avatar, index) => (
            <article key={avatar.name} className="avatar-card" style={{ animationDelay: `${index * 0.3}s` }}>
              <div className="avatar-orb">
                <span>{avatar.name.split(' ').map((n) => n[0]).join('')}</span>
              </div>
              <h4>{avatar.name}</h4>
              <p>{avatar.role}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="contact-section glass-shell">
        <div className="section-header">
          <h2>Contact Our Innovation Studio</h2>
          <p>Design your transformation roadmap with our strategy and platform experts.</p>
        </div>

        <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
          <input className="contact-input" type="text" placeholder="Your Name" />
          <input className="contact-input" type="email" placeholder="Work Email" />
          <textarea className="contact-input contact-textarea" placeholder="Tell us about your goals" />
          <button type="submit" className="cta-button cta-full">
            Send Message
          </button>
        </form>

        <div className="social-row">
          {socialLinks.map((social) => (
            <button type="button" key={social.label} className="social-icon" aria-label={social.label}>
              {social.icon}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

export default PremiumSaaS;
