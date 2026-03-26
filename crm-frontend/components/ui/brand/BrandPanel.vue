<script setup lang="ts">
// ── Data-driven feature cards (แก้ inline animation-delay) ──────────────────
const featureCards = [
  {
    icon: 'Clients' as const,
    label: 'Client Management',
    desc: '360° client insights',
  },
  {
    icon: 'TrendingUp' as const,
    label: 'Portfolio Analytics',
    desc: 'Real-time AUM tracking',
  },
  {
    icon: 'ShieldCheck' as const,
    label: 'Bank-Grade Security',
    desc: 'SOC 2 compliant',
  },
] as const

const stats = [
  { value: '99.9%', label: 'Uptime' },
  { value: '256-bit', label: 'Encryption' },
  { value: 'PDPA', label: 'Compliant' },
] as const
</script>

<template>
  <div class="brand-panel" role="complementary" aria-label="SolutionCRM brand panel">
    <!-- ── Animated Background ──────────────────────────────────────── -->
    <div class="brand-bg" aria-hidden="true">
      <div class="mesh-gradient" />
      <div class="floating-orb orb-1" />
      <div class="floating-orb orb-2" />
      <div class="floating-orb orb-3" />
    </div>

    <!-- ── Brand Content ────────────────────────────────────────────── -->
    <div class="brand-content">
      <!-- Logo -->
      <div class="brand-logo">
        <div class="logo-mark">
          <LogoMark class="w-full h-full text-white" aria-hidden="true" />
        </div>
        <span class="logo-name">SolutionCRM</span>
      </div>

      <!-- Tagline -->
      <div class="brand-tagline">
        <h1 class="tagline-title">Wealth Management<br />Reimagined</h1>
        <p class="tagline-sub">
          Enterprise-grade CRM platform for financial advisors.
          Manage clients, portfolios, and communications in one unified workspace.
        </p>
      </div>

      <!-- Feature Cards (data-driven + CSS delay classes) -->
      <div class="feature-cards">
        <div
          v-for="(card, index) in featureCards"
          :key="card.label"
          class="feature-card"
          :class="`delay-${index + 1}`"
        >
          <div class="feature-icon" aria-hidden="true">
            <Icon :name="card.icon" size="md" class="text-white" />
          </div>
          <div>
            <div class="feature-label">{{ card.label }}</div>
            <div class="feature-desc">{{ card.desc }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Bottom Stats ──────────────────────────────────────────────── -->
    <div class="brand-footer" aria-label="Platform statistics">
      <template v-for="(stat, index) in stats" :key="stat.label">
        <div class="stat-item">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
        <div v-if="index < stats.length - 1" class="stat-divider" aria-hidden="true" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.brand-panel {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 48px;
  overflow: hidden;
  background: var(--brand-panel-bg);
}

@media (max-width: 1024px) {
  .brand-panel { display: none; }
}

/* ── Animated Background ─────────────────────────────────────── */
.brand-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
}

.mesh-gradient {
  position: absolute;
  inset: -50%;
  background:
    radial-gradient(ellipse at 20% 50%, var(--white-overlay-15) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 20%, rgba(165, 85, 247, 0.3) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 80%, rgba(99, 102, 241, 0.2) 0%, transparent 50%);
  animation: meshFloat 20s ease-in-out infinite;
}

@keyframes meshFloat {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25%       { transform: translate(2%, -2%) rotate(1deg); }
  50%       { transform: translate(-1%, 3%) rotate(-0.5deg); }
  75%       { transform: translate(1%, -1%) rotate(0.5deg); }
}

.floating-orb {
  position: absolute;
  border-radius: 50%;
  background: var(--white-overlay-7);
  backdrop-filter: blur(40px);
}

.orb-1 { width: 400px; height: 400px; top: -100px; right: -100px; animation: orbFloat1 15s ease-in-out infinite; }
.orb-2 { width: 250px; height: 250px; bottom: 10%; left: -50px;  animation: orbFloat2 18s ease-in-out infinite; }
.orb-3 { width: 180px; height: 180px; top: 40%; right: 15%;      animation: orbFloat3 12s ease-in-out infinite; }

@keyframes orbFloat1 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-30px, 40px); } }
@keyframes orbFloat2 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(25px, -35px); } }
@keyframes orbFloat3 { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(-20px, 25px); } }

/* ── Brand Content ───────────────────────────────────────────── */
.brand-content {
  position: relative;
  z-index: 1;
  max-width: 480px;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 48px;
}

.logo-mark { width: 40px; height: 40px; }

.logo-name {
  font-size: 20px;
  font-weight: 700;
  color: white;
  letter-spacing: -0.3px;
}

.brand-tagline { margin-bottom: 48px; }

.tagline-title {
  font-size: 42px;
  font-weight: 800;
  color: white;
  line-height: 1.15;
  letter-spacing: -1px;
  margin: 0 0 16px;
}

.tagline-sub {
  font-size: 15px;
  color: var(--white-overlay-75);
  line-height: 1.7;
  max-width: 400px;
}

/* ── Feature Cards ───────────────────────────────────────────── */
.feature-cards {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feature-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 18px;
  background: var(--white-overlay-10);
  backdrop-filter: blur(12px);
  border: 1px solid var(--white-overlay-15);
  border-radius: 14px;
  animation: cardSlideIn 0.6s ease-out both;
  transition: all 0.3s ease;
}

/* CSS delay classes (แทน inline style) */
.delay-1 { animation-delay: 0.2s; }
.delay-2 { animation-delay: 0.4s; }
.delay-3 { animation-delay: 0.6s; }

.feature-card:hover {
  background: var(--white-overlay-16);
  transform: translateX(6px);
}

@keyframes cardSlideIn {
  from { opacity: 0; transform: translateX(-20px); }
  to   { opacity: 1; transform: translateX(0); }
}

.feature-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--white-overlay-15);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  flex-shrink: 0;
}

.feature-label { font-size: 14px; font-weight: 600; color: white; }
.feature-desc  { font-size: 12px; color: var(--white-overlay-60); margin-top: 2px; }

/* ── Brand Footer ────────────────────────────────────────────── */
.brand-footer {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 20px;
  margin-top: 48px;
  padding-top: 24px;
  border-top: 1px solid var(--white-overlay-15);
}

.stat-item { display: flex; flex-direction: column; gap: 2px; }
.stat-value { font-size: 14px; font-weight: 700; color: white; }
.stat-label { font-size: 11px; color: var(--white-overlay-50); text-transform: uppercase; letter-spacing: 0.5px; }
.stat-divider { width: 1px; height: 28px; background: var(--white-overlay-20); }
</style>
