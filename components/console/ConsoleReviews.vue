<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { reviewParts, reviews } from '~/data/reviews'

/**
 * One review at a time. Wide screens show names beside the chosen quote; below
 * `lg` the names become an accordion, where the open one can also be closed.
 */
const active = ref<string | null>(reviews[0]?.id ?? null)
const expanded = ref(false)

/** Text above the pressed button can collapse, so hold the button still on screen. */
async function holdInPlace(event: MouseEvent, change: () => void) {
  const button = event.currentTarget as HTMLElement
  const before = button.getBoundingClientRect().top
  change()
  await nextTick()
  const moved = button.getBoundingClientRect().top - before
  if (moved) window.scrollBy({ top: moved, behavior: 'instant' })
}

function choose(id: string) {
  if (active.value === id) {
    if (window.matchMedia('(min-width: 1024px)').matches) return
    active.value = null
  }
  else {
    active.value = id
  }
  expanded.value = false
}

/** Opening reads downwards from the same spot; only closing needs the button held. */
function toggleFull() {
  expanded.value = !expanded.value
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
          :aria-expanded="active === review.id"
          :aria-controls="`review-${review.id}`"
          class="flex min-h-14 w-full items-center justify-between gap-3 text-left text-[17px] font-semibold tracking-[-0.01em] transition-colors lg:min-h-11 lg:text-base lg:font-medium lg:tracking-normal"
          :class="active === review.id ? 'text-console-mint' : 'text-console-soft hover:text-console-text'"
          @click="holdInPlace($event, () => choose(review.id))"
        >
          {{ review.name }}
          <span class="console-label lg:hidden" aria-hidden="true">{{ active === review.id ? '−' : '+' }}</span>
        </button>
      </h3>
      <div
        v-show="active === review.id"
        :id="`review-${review.id}`"
        role="group"
        :aria-labelledby="`review-${review.id}-name`"
        class="review-panel flex min-w-0 flex-col gap-2.5 pb-2.5 lg:gap-4 lg:pb-0 lg:pt-3"
      >
        <p class="console-label m-0">
          <span class="block lg:inline">{{ review.role }}</span>
          <span class="hidden lg:inline"> · </span>
          <span class="block lg:inline">{{ review.context }}</span>
        </p>
        <blockquote
          v-show="!review.pull || !expanded"
          class="m-0 text-[21px] font-medium leading-[1.35] tracking-[-0.02em] [text-wrap:pretty] lg:text-[29px] lg:leading-[1.28]"
          :class="{ 'pb-2.5 lg:pb-0': !review.pull }"
        >
          “{{ review.pull ?? review.paragraphs.join(' ') }}”
        </blockquote>
        <template v-if="review.pull">
          <blockquote
            v-show="expanded"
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
            :aria-expanded="expanded"
            :aria-controls="`review-${review.id}-full`"
            class="inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-medium text-console-text transition-colors hover:text-console-mint"
            @click="expanded ? holdInPlace($event, toggleFull) : toggleFull()"
          >
            {{ expanded ? 'Show less' : 'Read full review' }}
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
              :class="{ 'rotate-180': expanded }"
            >
              <path d="M2.5 4.5 6 8l3.5-3.5" />
            </svg>
          </button>
        </template>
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
