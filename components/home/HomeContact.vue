<script setup lang="ts">
import { computed } from 'vue'
import type { HomepageContent } from '~/data/homepage'
import { useHomepageUi } from '~/composables/useHomepageUi'
import { consoleUi } from '~/utils/console-ui'
import { trackHomepageHref } from '~/composables/useHomepageConversion'

const props = withDefaults(defineProps<{
  contact: HomepageContent['contact']
  /** Single full-width CTA band (case pages). */
  compact?: boolean
  /** Override CMS copy when this contact block is used as a page template. */
  heading?: string
  summary?: string
  primaryLabel?: string
  /** Render as a semantic footer when the block closes a page. */
  as?: 'section' | 'footer'
}>(), {
  compact: false,
  heading: undefined,
  summary: undefined,
  primaryLabel: 'Contact',
  as: 'section',
})

const displayHeading = computed(() => props.heading || props.contact.heading)
const displaySummary = computed(() => props.summary || props.contact.summary)

const { interactiveTransition, linkFocus, outboundAttrs } = useHomepageUi()

function onContactClick(href: string) {
  trackHomepageHref(href, { contact: true })
}
</script>

<template>
  <component
    :is="as"
    id="contact"
    aria-labelledby="contact-heading"
    :class="compact
      ? 'flex flex-col gap-5 border-t border-console-line px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:gap-8 md:px-8'
      : 'flex flex-col gap-4 border-t border-console-line px-5 pb-11 pt-14 md:gap-5 md:px-8 md:pb-[72px] md:pt-[88px]'"
  >
    <h2
      id="contact-heading"
      :class="compact ? consoleUi.h2Small : consoleUi.h1"
      class="max-w-[18em]"
    >
      {{ displayHeading }}
    </h2>
    <p class="m-0 max-w-[32em] text-console-soft" :class="compact ? '' : 'md:text-lg'">
      {{ displaySummary }}
    </p>

    <div
      v-if="compact"
      class="flex flex-wrap items-center gap-x-6 gap-y-3"
    >
      <a
        v-if="contact.links[0]"
        :href="contact.links[0].href"
        v-bind="outboundAttrs(contact.links[0].href)"
        :class="[consoleUi.primaryBtn, interactiveTransition, linkFocus]"
        @click="onContactClick(contact.links[0].href)"
      >
        {{ primaryLabel }}
      </a>
      <a
        v-for="link in contact.links.slice(1)"
        :key="link.href"
        :href="link.href"
        v-bind="outboundAttrs(link.href)"
        :class="[consoleUi.link, linkFocus]"
        @click="onContactClick(link.href)"
      >
        {{ link.label }}
      </a>
    </div>

    <dl
      v-else
      class="m-0 flex flex-col gap-x-12 gap-y-4 md:flex-row md:flex-wrap md:pt-2.5"
    >
      <div
        v-for="link in contact.links"
        :key="link.href"
      >
        <dt class="console-label">
          {{ link.label }}
        </dt>
        <dd class="m-0">
          <a
            :href="link.href"
            v-bind="outboundAttrs(link.href)"
            :class="[consoleUi.link, linkFocus, 'inline-flex min-h-11 items-center font-geist-mono md:text-[17px]']"
            @click="onContactClick(link.href)"
          >
            {{ link.title }}
          </a>
        </dd>
      </div>
    </dl>
  </component>
</template>
