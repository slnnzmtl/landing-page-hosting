<script setup lang="ts">
import type { CaseChallenge, CaseChallenges } from '~/data/case-extras'
import CaseSectionFrame from './CaseSectionFrame.vue'
import { caseBodyText, caseReadingWidth } from '../../utils/case-ui'

/** Engineering challenges, each one opening into problem, decision, trade-off and check. */
defineProps<{
  challenges: CaseChallenges
}>()

const steps: Array<{ key: keyof Pick<CaseChallenge, 'problem' | 'decision' | 'tradeoff' | 'verification'>, label: string }> = [
  { key: 'problem', label: 'Problem' },
  { key: 'decision', label: 'Decision' },
  { key: 'tradeoff', label: 'Trade-off' },
  { key: 'verification', label: 'How it’s checked' },
]
</script>

<template>
  <CaseSectionFrame :section="{ anchor: challenges.anchor, eyebrow: challenges.label, heading: challenges.heading }">
    <p :class="[caseReadingWidth, caseBodyText]">
      {{ challenges.intro }}
    </p>

    <div class="flex max-w-[900px] flex-col gap-3">
      <details
        v-for="(item, index) in challenges.items"
        :key="item.title"
        :open="index === 0"
        class="group rounded-xl border border-console-edge bg-console-panel"
      >
        <summary class="flex min-h-11 cursor-pointer list-none items-start gap-4 rounded-xl p-5 hover:bg-console-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-console-mint [&::-webkit-details-marker]:hidden">
          <span class="pt-0.5 font-geist-mono text-xs text-console-mint">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="flex min-w-0 flex-1 flex-col gap-1">
            <span class="text-[17px] font-semibold leading-snug tracking-[-0.01em] text-console-text">{{ item.title }}</span>
            <span class="text-[15px] leading-snug text-console-soft">{{ item.summary }}</span>
          </span>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="mt-1 flex-none text-console-muted transition-transform group-open:rotate-180"
          ><path d="m3.5 6 4.5 4.5L12.5 6" /></svg>
        </summary>
        <dl class="m-0 grid gap-x-8 gap-y-5 border-t border-console-edge p-5 sm:grid-cols-2">
          <div
            v-for="step in steps"
            :key="step.key"
            class="flex flex-col gap-1.5"
          >
            <dt class="console-label m-0 !text-console-mint">
              {{ step.label }}
            </dt>
            <dd class="m-0 text-[15px] leading-relaxed text-console-soft">
              {{ item[step.key] }}
            </dd>
          </div>
        </dl>
      </details>
    </div>
  </CaseSectionFrame>
</template>
