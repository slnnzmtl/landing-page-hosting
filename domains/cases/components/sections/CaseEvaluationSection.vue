<script setup lang="ts">
import type { CaseEvaluation } from '~/data/case-extras'
import CaseSectionFrame from './CaseSectionFrame.vue'
import { caseBodyText, caseReadingWidth } from '../../utils/case-ui'

/** Test layers with their named subsets, one real scenario, and what the figures leave out. */
defineProps<{
  evaluation: CaseEvaluation
}>()

const row = 'grid grid-cols-[5.25rem_minmax(0,1fr)] gap-x-4 gap-y-1 sm:grid-cols-[6.5rem_minmax(0,0.9fr)_minmax(0,1.3fr)] sm:items-baseline'
</script>

<template>
  <CaseSectionFrame :section="{ anchor: evaluation.anchor, eyebrow: evaluation.label, heading: evaluation.heading }">
    <p :class="[caseReadingWidth, caseBodyText]">
      {{ evaluation.intro }}
    </p>

    <div class="max-w-[900px] overflow-hidden rounded-xl border border-console-edge bg-console-panel">
      <div
        class="hidden border-b border-console-edge px-5 py-3 font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted sm:grid"
        :class="row"
        aria-hidden="true"
      >
        <span>Size</span>
        <span>Layer</span>
        <span>What it checks</span>
      </div>
      <ul class="m-0 list-none p-0">
        <li
          v-for="layer in evaluation.layers"
          :key="layer.label"
          class="border-t border-console-edge px-5 py-4 first:border-t-0"
        >
          <div :class="row">
            <span class="font-geist-mono text-2xl font-medium leading-none tracking-[-0.02em] text-console-mint">{{ layer.value }}</span>
            <span class="text-[15px] font-semibold text-console-text">{{ layer.label }}</span>
            <span class="col-start-2 text-[15px] leading-snug text-console-soft sm:col-start-auto">{{ layer.checks }}</span>
          </div>
          <ul class="m-0 mt-3 flex list-none flex-col gap-2.5 p-0">
            <li
              v-for="subset in layer.subsets"
              :key="subset.label"
              :class="row"
            >
              <span class="font-geist-mono text-[15px] text-console-mint-pale">{{ subset.value }}</span>
              <span class="text-[15px] text-console-text"><span class="text-console-muted">of which </span>{{ subset.label.charAt(0).toLowerCase() + subset.label.slice(1) }}</span>
              <span class="col-start-2 text-[13px] leading-snug text-console-muted sm:col-start-auto">{{ subset.checks }}</span>
            </li>
          </ul>
        </li>
      </ul>
      <p class="m-0 border-t border-console-edge px-5 py-3 font-geist-mono text-[11px] uppercase tracking-[0.06em] text-console-muted">
        Recorded {{ evaluation.asOf }}
      </p>
    </div>

    <details class="group max-w-[900px] rounded-xl border border-console-edge bg-console-panel">
      <summary class="flex min-h-11 cursor-pointer list-none items-center gap-4 rounded-xl p-5 hover:bg-console-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-console-mint [&::-webkit-details-marker]:hidden">
        <span class="flex min-w-0 flex-1 flex-col gap-1">
          <span class="console-label !text-console-mint">Example</span>
          <span class="text-[17px] font-semibold leading-snug tracking-[-0.01em] text-console-text">{{ evaluation.example.summary }}</span>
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
          class="flex-none text-console-muted transition-transform group-open:rotate-180"
        ><path d="m3.5 6 4.5 4.5L12.5 6" /></svg>
      </summary>
      <dl class="m-0 grid gap-x-8 gap-y-5 border-t border-console-edge p-5 sm:grid-cols-2">
        <div class="flex flex-col gap-1.5">
          <dt class="console-label m-0">
            Setup
          </dt>
          <dd class="m-0 text-[15px] leading-relaxed text-console-soft">
            {{ evaluation.example.setup }}
          </dd>
        </div>
        <div class="flex flex-col gap-1.5">
          <dt class="console-label m-0">
            Patient says
          </dt>
          <dd class="m-0 self-start rounded-[14px_14px_4px_14px] bg-console-bubble px-3 py-2 text-[15px] text-console-text">
            {{ evaluation.example.patientLine }}
          </dd>
        </div>
        <div class="flex flex-col gap-1.5">
          <dt class="console-label m-0 !text-console-mint">
            Expected
          </dt>
          <dd class="m-0 text-[15px] leading-relaxed text-console-soft">
            {{ evaluation.example.expected }}
          </dd>
        </div>
        <div class="flex flex-col gap-1.5">
          <dt class="console-label m-0 !text-[#ff9f8c]">
            Must not happen
          </dt>
          <dd class="m-0">
            <ul class="m-0 flex list-none flex-col gap-1 p-0 text-[15px] leading-snug text-console-soft">
              <li
                v-for="item in evaluation.example.forbidden"
                :key="item"
                class="flex gap-2.5"
              >
                <span class="mt-[9px] size-1.5 flex-none rounded-full bg-[#ff9f8c]" aria-hidden="true" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </dd>
        </div>
        <div class="flex flex-col gap-1.5 sm:col-span-2">
          <dt class="console-label m-0">
            Release rule
          </dt>
          <dd class="m-0 text-[15px] leading-relaxed text-console-soft">
            {{ evaluation.example.release }}
          </dd>
        </div>
      </dl>
    </details>

    <div :class="caseReadingWidth">
      <p class="console-label m-0">
        What these figures don’t show
      </p>
      <ul class="m-0 mt-2.5 flex list-none flex-col gap-1.5 p-0 text-[15px] leading-snug text-console-soft">
        <li
          v-for="limit in evaluation.limits"
          :key="limit"
          class="flex gap-2.5"
        >
          <span class="mt-[9px] size-1.5 flex-none rounded-full bg-console-strong" aria-hidden="true" />
          <span>{{ limit }}</span>
        </li>
      </ul>
    </div>
  </CaseSectionFrame>
</template>
