<script setup lang="ts">
import LandingCta from '@/components/landing/LandingCta.vue'
import LandingHero from '@/components/landing/LandingHero.vue'
import LandingModules from '@/components/landing/LandingModules.vue'
import LandingPillars from '@/components/landing/LandingPillars.vue'
import LandingWorkflow from '@/components/landing/LandingWorkflow.vue'
</script>

<template>
  <div>
    <LandingHero />
    <LandingWorkflow />
    <LandingModules />
    <LandingPillars />
    <LandingCta />
  </div>
</template>
