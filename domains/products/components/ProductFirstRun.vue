<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ProductFirstRunGuide } from '../data/types'
import FirstRunPicture from './FirstRunPicture.vue'
import AppLink from '~/components/AppLink.vue'
import ConsoleRail from '~/components/console/ConsoleRail.vue'
import { consoleUi } from '~/utils/console-ui'

const props = defineProps<{ guide: ProductFirstRunGuide }>()

const versionId = ref(props.guide.versions?.[0]?.id)
const versionName = computed(() => (
  props.guide.versions?.find(version => version.id === versionId.value)?.name
))

const steps = computed(() => props.guide.steps.map((step) => {
  const variant = step.variants?.find(({ version }) => version === versionId.value)
  return {
    title: step.title,
    body: variant?.body ?? step.body,
    picture: variant?.picture ?? step.picture,
    /** Only a step whose text depends on the version says which one it is for. */
    versionName: variant?.body ? versionName.value : undefined,
  }
}))
</script>

<template>
  <ConsoleRail
    section-id="first-run"
    label="First run"
    aria-labelledby="first-run-heading"
    :content-class="`${consoleUi.pane} space-y-7`"
  >
    <div class="space-y-3.5">
      <h2 id="first-run-heading" :class="consoleUi.h2Small">
        {{ guide.title }}
      </h2>
      <p v-if="guide.intro" class="m-0 max-w-[62ch] text-[17px] text-console-soft">
        {{ guide.intro }}
      </p>
    </div>

    <div
      v-if="guide.warning"
      role="note"
      class="flex max-w-[720px] items-start gap-3 rounded-xl border border-console-edge bg-console-panel px-4 py-3.5"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="mt-0.5 size-5 flex-none text-console-mint"
      >
        <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
      <p class="m-0 text-[15px] leading-relaxed text-console-text">
        {{ guide.warning }}
      </p>
    </div>

    <div v-if="guide.versions?.length" class="flex flex-wrap items-center gap-x-5 gap-y-3">
      <p id="first-run-version" :class="consoleUi.label">
        Your macOS
      </p>
      <div
        role="group"
        aria-labelledby="first-run-version"
        class="inline-flex gap-1 rounded-xl border border-console-rule bg-console-panel p-1"
      >
        <button
          v-for="version in guide.versions"
          :key="version.id"
          type="button"
          :aria-pressed="version.id === versionId"
          class="min-h-11 rounded-lg px-[18px] text-[15px] font-medium"
          :class="version.id === versionId
            ? 'bg-console-mint text-console-mint-ink'
            : 'text-console-soft hover:text-console-text'"
          @click="versionId = version.id"
        >
          {{ version.label }}
        </button>
      </div>
      <p v-if="guide.versionHint" class="m-0 text-sm text-console-muted">
        {{ guide.versionHint }}
      </p>
    </div>

    <ol class="m-0 list-none border-b border-console-line p-0">
      <li
        v-for="(step, index) in steps"
        :key="step.title"
        class="flex flex-wrap items-start gap-x-12 gap-y-5 border-t border-console-line py-8"
      >
        <div class="flex min-w-0 flex-[1_1_300px] gap-5">
          <span aria-hidden="true" class="w-7 flex-none pt-[5px] font-geist-mono text-[13px] text-console-mint">
            {{ String(index + 1).padStart(2, '0') }}
          </span>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h3 class="m-0 text-xl font-semibold leading-[1.3] tracking-[-0.015em] text-console-text">
                {{ step.title }}
              </h3>
              <span v-if="step.versionName" :class="consoleUi.tag">{{ step.versionName }}</span>
            </div>
            <p class="m-0 mt-2 max-w-[46ch] text-console-soft">
              {{ step.body }}
            </p>
          </div>
        </div>
        <FirstRunPicture v-if="step.picture" :name="step.picture" />
      </li>
    </ol>

    <p v-if="guide.help" class="m-0 text-[15px] text-console-muted">
      {{ guide.help.text }}
      <AppLink :href="guide.help.href" :class="consoleUi.link">
        {{ guide.help.label }}
      </AppLink>
    </p>
  </ConsoleRail>
</template>
