<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { reviewParts, reviews } from '~/data/reviews'

/**
 * Wide screens (lg) show names beside one chosen review, like tabs. Below lg
 * each name opens and closes its own panel, so opening one never collapses
 * another above it, and panels slide rather than snap.
 */
const first = reviews[0]?.id ?? ''
const active = ref(first)
const open = ref<Record<string, boolean>>({ [first]: true })
const expanded = ref<Record<string, boolean>>({})
const isWide = ref(false)

let wideQuery: MediaQueryList | undefined
function syncWide() {
  isWide.value = !!wideQuery?.matches
}
onMounted(() => {
  wideQuery = window.matchMedia('(min-width: 1024px)')
  syncWide()
  wideQuery.addEventListener?.('change', syncWide)
})
onBeforeUnmount(() => wideQuery?.removeEventListener?.('change', syncWide))

const isOpen = (id: string) => isWide.value ? active.value === id : !!open.value[id]

function choose(id: string) {
  if (isWide.value) {
    if (active.value === id) return
    active.value = id
    expanded.value = {}
    return
  }
  const opening = !open.value[id]
  open.value = { ...open.value, [id]: opening }
  if (!opening) expanded.value = { ...expanded.value, [id]: false }
}

/** After "Show less", bring the reviewer's name back on screen if it scrolled away. */
async function toggleFull(id: string) {
  const closing = !!expanded.value[id]
  expanded.value = { ...expanded.value, [id]: !closing }
  if (!closing || isWide.value) return
  await nextTick()
  const name = document.getElementById(`review-${id}-name`)
  const header = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  if (name && name.getBoundingClientRect().top < header) name.scrollIntoView({ block: 'start' })
}
</script>

<template>
  <div
    class="reviews border-b border-console-rule lg:grid lg:min-h-[312px] lg:grid-cols-[minmax(200px,1fr)_2.8fr] lg:gap-x-10 lg:border-b-0 lg:border-t lg:pt-5"
    :style="{ '--review-count': reviews.length }"
  >
    <div v-for="review in reviews" :key="review.id" class="border-t border-console-rule lg:contents">
      <h3 class="m-0 lg:col-start-1">
        <button
          :id="`review-${review.id}-name`"
          type="button"
          :aria-expanded="isOpen(review.id)"
          :aria-controls="`review-${review.id}`"
          class="flex min-h-14 w-full items-center justify-between gap-3 text-left text-[17px] font-semibold tracking-[-0.01em] transition-colors lg:min-h-11 lg:text-base lg:font-medium lg:tracking-normal"
          :class="isOpen(review.id) ? 'text-console-mint' : 'text-console-soft hover:text-console-text'"
          @click="choose(review.id)"
        >
          {{ review.name }}
          <span class="console-label lg:hidden" aria-hidden="true">{{ open[review.id] ? '−' : '+' }}</span>
        </button>
      </h3>
      <div
        :id="`review-${review.id}`"
        role="group"
        :aria-labelledby="`review-${review.id}-name`"
        :inert="!isOpen(review.id) || undefined"
        class="review-panel grid min-w-0 transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none lg:grid-rows-[1fr] lg:transition-none"
        :class="[open[review.id] ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]', active === review.id ? 'lg:grid' : 'lg:hidden']"
      >
        <div class="min-h-0 overflow-hidden">
          <div class="flex flex-col gap-2.5 pb-2.5 lg:gap-4 lg:pb-0 lg:pt-3">
            <p class="console-label m-0">
              <span class="block lg:inline">{{ review.role }}</span>
              <span class="hidden lg:inline"> · </span>
              <span class="block lg:inline">{{ review.context }}</span>
            </p>
            <blockquote
              v-show="!review.pull || !expanded[review.id]"
              class="m-0 text-[21px] font-medium leading-[1.35] tracking-[-0.02em] [text-wrap:pretty] lg:text-[29px] lg:leading-[1.28]"
              :class="{ 'pb-2.5 lg:pb-0': !review.pull }"
            >
              “{{ review.pull ?? review.paragraphs.join(' ') }}”
            </blockquote>
            <template v-if="review.pull">
              <blockquote
                v-show="expanded[review.id]"
                :id="`review-${review.id}-full`"
                class="m-0 flex flex-col gap-3.5 text-console-muted lg:text-[17px]"
              >
                <p v-for="paragraph in review.paragraphs" :key="paragraph" class="m-0 [text-wrap:pretty]">
                  <span
                    v-for="part in reviewParts(paragraph, review.pull)"
                    :key="part.text"
                    :class="{ 'text-console-text': part.pulled }"
                  >{{ part.text }}</span>
                </p>
              </blockquote>
              <button
                type="button"
                :aria-expanded="!!expanded[review.id]"
                :aria-controls="`review-${review.id}-full`"
                class="inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-medium text-console-text transition-colors hover:text-console-mint"
                @click="toggleFull(review.id)"
              >
                {{ expanded[review.id] ? 'Show less' : 'Read full review' }}
                <svg
                  aria-hidden="true"
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="flex-none text-console-muted"
                  :class="{ 'rotate-180': expanded[review.id] }"
                >
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </button>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Names fill the first rows of column one; the open review spans them all plus a stretchy last row. */
@media (min-width: 1024px) {
  .reviews {
    grid-template-rows: repeat(var(--review-count), min-content) 1fr;
  }

  .review-panel {
    grid-column: 2;
    grid-row: 1 / -1;
  }
}
</style>
