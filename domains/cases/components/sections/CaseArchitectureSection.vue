<script setup lang="ts">
import { computed, ref } from 'vue'
import type { CaseArchitecture } from '~/data/case-extras'
import CaseSectionFrame from './CaseSectionFrame.vue'
import { caseBodyText, caseReadingWidth } from '../../utils/case-ui'
import { consoleUi } from '~/utils/console-ui'

/**
 * A layered diagram of a product. Picking a part shows what it is responsible
 * for, how it works and how it fails, and marks the path a request takes to it.
 */
const props = defineProps<{
  architecture: CaseArchitecture
}>()

const parts = computed(() => props.architecture.layers.flatMap(layer => layer.parts))
const openId = ref(props.architecture.initial)
const open = computed(() => parts.value.find(part => part.id === openId.value) ?? parts.value[0])
const openLayerIndex = computed(() =>
  props.architecture.layers.findIndex(layer => layer.parts.some(part => part.id === open.value?.id)),
)
const openLayer = computed(() => props.architecture.layers[openLayerIndex.value])

const details = computed(() => open.value
  ? [
      { label: 'How it works', items: open.value.how },
      { label: 'Failure cases', items: open.value.failures },
    ].filter(block => block.items.length)
  : [])
</script>

<template>
  <CaseSectionFrame
    :section="{ anchor: architecture.anchor, eyebrow: architecture.label, heading: architecture.heading }"
    wide
  >
    <p
      v-if="architecture.statement"
      class="m-0 border-l-2 border-console-mint pl-4 text-xl font-semibold leading-snug tracking-[-0.02em] text-console-text md:text-2xl"
    >
      {{ architecture.statement }}
    </p>
    <p :class="[caseReadingWidth, caseBodyText]">
      {{ architecture.intro }}
    </p>

    <figure class="m-0 flex flex-col gap-4">
      <div class="grid gap-5 rounded-2xl border border-console-edge bg-console-panel p-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-7 lg:p-7">
        <ol class="m-0 flex list-none flex-col p-0">
          <li
            v-for="(layer, index) in architecture.layers"
            :key="layer.id"
          >
            <div class="grid gap-2 sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-start sm:gap-4">
              <p
                class="console-label m-0 transition-colors sm:pt-3.5"
                :class="index <= openLayerIndex ? '!text-console-soft' : ''"
              >
                <span class="text-console-mint">{{ String(index + 1).padStart(2, '0') }}</span> / {{ layer.label }}
              </p>
              <div
                class="grid gap-2.5"
                :class="layer.parts.length > 1 ? 'grid-cols-2' : 'grid-cols-1'"
              >
                <button
                  v-for="part in layer.parts"
                  :key="part.id"
                  type="button"
                  :aria-pressed="open?.id === part.id"
                  :aria-controls="`${architecture.anchor}-detail`"
                  class="flex min-h-[64px] flex-col justify-center gap-0.5 rounded-[10px] border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-console-mint"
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
            <!-- Connector to the next layer, with what is handed over. Lit when the open part is further down. -->
            <div
              v-if="layer.handsOver"
              class="grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-4"
              aria-hidden="true"
            >
              <span class="hidden sm:block" />
              <div
                data-test="architecture-connector"
                :data-on-path="index < openLayerIndex"
                class="flex items-center gap-3 py-3 pl-5 font-geist-mono text-[11px] leading-snug transition-colors"
                :class="index < openLayerIndex ? 'text-console-mint-pale' : 'text-console-muted'"
              >
                <svg
                  width="14"
                  height="30"
                  viewBox="0 0 14 30"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="flex-none transition-colors"
                  :class="index < openLayerIndex ? 'text-console-mint' : 'text-console-strong'"
                ><path d="M7 1v27M2 22.5 7 28l5-5.5" /></svg>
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
          class="flex flex-col gap-4 rounded-xl border border-console-edge bg-console-raised p-5"
        >
          <div class="flex flex-col gap-2">
            <p class="console-label m-0 !text-console-mint">
              {{ openLayer?.label }}
            </p>
            <h3 class="m-0 text-xl font-semibold leading-snug tracking-[-0.02em] text-console-text">
              {{ open.title }}
            </h3>
          </div>
          <div>
            <p class="console-label m-0">
              Responsibility
            </p>
            <p class="m-0 mt-2 text-[15px] leading-relaxed text-console-soft">
              {{ open.role }}
            </p>
          </div>
          <div
            v-for="block in details"
            :key="block.label"
            class="border-t border-console-rule pt-4"
          >
            <p class="console-label m-0">
              {{ block.label }}
            </p>
            <ul class="m-0 mt-2 flex list-none flex-col gap-2 p-0 text-[15px] leading-snug text-console-soft">
              <li
                v-for="item in block.items"
                :key="item"
                class="flex gap-2.5"
              >
                <span class="mt-[9px] size-1.5 flex-none rounded-full bg-console-mint" aria-hidden="true" />
                <span>{{ item }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div
        v-if="architecture.stack.length"
        class="flex flex-col gap-2.5 sm:flex-row sm:items-baseline sm:gap-4"
      >
        <p class="console-label m-0 flex-none">
          Built with
        </p>
        <ul class="m-0 flex list-none flex-wrap gap-2 p-0">
          <li
            v-for="item in architecture.stack"
            :key="item"
            :class="consoleUi.tag"
          >
            {{ item }}
          </li>
        </ul>
      </div>
      <figcaption class="console-label">
        {{ architecture.caption }}
      </figcaption>
    </figure>
  </CaseSectionFrame>
</template>
