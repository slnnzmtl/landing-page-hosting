<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CaseArchitecture } from '~/data/console-homepage'
import CaseSectionFrame from './CaseSectionFrame.vue'
import { caseBodyText, caseReadingWidth } from '../../utils/case-ui'

/** A layered diagram of a product. Picking a part shows what it does and what it withstands. */
const props = defineProps<{
  architecture: CaseArchitecture
}>()

const parts = computed(() => props.architecture.layers.flatMap(layer => layer.parts))
const openId = ref(props.architecture.initial)
const open = computed(() => parts.value.find(part => part.id === openId.value) ?? parts.value[0])
const openLayer = computed(() =>
  props.architecture.layers.find(layer => layer.parts.some(part => part.id === open.value?.id)),
)
</script>

<template>
  <CaseSectionFrame
    :section="{ anchor: architecture.anchor, eyebrow: architecture.label, heading: architecture.heading }"
    header-wide
  >
    <p :class="[caseReadingWidth, caseBodyText]">
      {{ architecture.intro }}
    </p>

    <figure class="m-0 flex flex-col gap-3">
      <div class="grid gap-4 rounded-2xl border border-console-edge bg-console-panel p-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-5 lg:p-5">
        <ol class="m-0 flex list-none flex-col p-0">
          <li
            v-for="(layer, index) in architecture.layers"
            :key="layer.id"
          >
            <div class="grid gap-2 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:items-start sm:gap-3">
              <p class="console-label m-0 sm:pt-3">
                <span class="text-console-mint">{{ String(index + 1).padStart(2, '0') }}</span> / {{ layer.label }}
              </p>
              <div
                class="grid gap-2"
                :class="layer.parts.length > 1 ? 'grid-cols-2' : 'grid-cols-1'"
              >
                <button
                  v-for="part in layer.parts"
                  :key="part.id"
                  type="button"
                  :aria-pressed="open?.id === part.id"
                  :aria-controls="`${architecture.anchor}-detail`"
                  class="flex min-h-[60px] flex-col justify-center gap-0.5 rounded-[10px] border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-console-mint"
                  :class="[
                    open?.id === part.id
                      ? 'border-console-mint bg-console-mint-deep'
                      : 'border-console-rule bg-console-raised hover:border-console-strong',
                    layer.parts.length % 2 === 1 && part === layer.parts[layer.parts.length - 1] && layer.parts.length > 1 ? 'col-span-2' : '',
                  ]"
                  @click="openId = part.id"
                >
                  <span class="text-[15px] font-semibold leading-snug" :class="open?.id === part.id ? 'text-console-mint-pale' : 'text-console-text'">{{ part.title }}</span>
                  <span class="font-geist-mono text-[11px] leading-snug" :class="open?.id === part.id ? 'text-console-mint-pale' : 'text-console-muted'">{{ part.note }}</span>
                </button>
              </div>
            </div>
            <!-- Connector to the next layer, with what is handed over. -->
            <div
              v-if="layer.handsOver"
              class="grid sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-3"
              aria-hidden="true"
            >
              <span class="hidden sm:block" />
              <div class="flex items-center gap-2.5 py-2 pl-4 font-geist-mono text-[11px] text-console-muted">
                <svg
                  width="10"
                  height="22"
                  viewBox="0 0 10 22"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.4"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="flex-none text-console-strong"
                ><path d="M5 1v19M1.5 16.5 5 20l3.5-3.5" /></svg>
                {{ layer.handsOver }}
              </div>
            </div>
            <span v-if="layer.handsOver" class="sr-only">Hands over: {{ layer.handsOver }}</span>
          </li>
        </ol>

        <div
          v-if="open"
          :id="`${architecture.anchor}-detail`"
          aria-live="polite"
          class="flex flex-col gap-3 rounded-xl border border-console-edge bg-console-raised p-4"
        >
          <p class="console-label m-0 !text-console-mint">
            {{ openLayer?.label }}
          </p>
          <h3 class="m-0 text-xl font-semibold leading-snug tracking-[-0.02em] text-console-text">
            {{ open.title }}
          </h3>
          <p class="m-0 text-[15px] leading-relaxed text-console-soft">
            {{ open.role }}
          </p>
          <div v-if="open.guards.length" class="mt-1 border-t border-console-rule pt-3">
            <p class="console-label m-0">
              Built to withstand
            </p>
            <ul class="m-0 mt-2 flex list-none flex-col gap-1.5 p-0 text-[15px] leading-snug text-console-soft">
              <li
                v-for="guard in open.guards"
                :key="guard"
                class="flex gap-2.5"
              >
                <span class="mt-[9px] size-1.5 flex-none rounded-full bg-console-mint" aria-hidden="true" />
                <span>{{ guard }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <figcaption class="console-label">
        {{ architecture.caption }}
      </figcaption>
    </figure>
  </CaseSectionFrame>
</template>
