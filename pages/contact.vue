<script setup lang="ts">
import ConsolePage from '~/components/console/ConsolePage.vue'
import { trackHomepageHref } from '~/composables/useHomepageConversion'
import { CONTACT_EMAIL, consoleHero, contact, contactPage, services } from '~/data/console-homepage'
import { contactDraft, contactNeeds, type ContactAnswers } from '~/utils/contact-draft'
import { consoleUi } from '~/utils/console-ui'
import { contactPageSeo, resolveSiteUrl } from '~/utils/seo'

const portfolio = await requirePortfolio()
const home = portfolio.homepage
const siteUrl = resolveSiteUrl(useRuntimeConfig().public.siteUrl as string)
usePageSeo(
  contactPageSeo(siteUrl, { title: contactPage.seoTitle, description: contactPage.seoDescription }),
  home.siteName,
)

const { interactiveTransition, linkFocus, outboundAttrs } = useHomepageUi()

const needs = contactNeeds(services)
const answers = reactive<ContactAnswers>({ need: '', message: '' })
const chosen = computed(() => needs.find(need => need.id === answers.need))
const draft = computed(() => contactDraft(answers, needs, CONTACT_EMAIL))

const copied = ref<'' | 'email' | 'draft'>('')
const blocked = ref<'' | 'email' | 'draft'>('')
let resetTimer: ReturnType<typeof setTimeout> | undefined

async function copy(which: 'email' | 'draft', text: string) {
  let ok = true
  try {
    await navigator.clipboard.writeText(text)
  }
  catch {
    ok = false
  }
  copied.value = ok ? which : ''
  blocked.value = ok ? '' : which
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copied.value = ''
    blocked.value = ''
  }, 4000)
}
onBeforeUnmount(() => clearTimeout(resetTimer))

const emailButtonLabel = computed(() =>
  copied.value === 'email' ? 'Copied' : blocked.value === 'email' ? 'Blocked' : 'Copy',
)
const draftButtonLabel = computed(() => (copied.value === 'draft' ? 'Copied' : 'Copy draft'))
const note = computed(() => (blocked.value ? contactPage.copyFailed : contactPage.privacyNote))

const fieldClass = 'box-border w-full rounded-[10px] border border-console-strong bg-console-panel px-3.5 py-[11px] text-base leading-normal text-console-text hover:border-[#7b817f] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-console-mint placeholder:text-[#7b817f]'
const fieldLabel = 'text-lg font-semibold tracking-[-0.01em]'
/** Both rows share one grid, so the details list and the draft card line up. */
const row = 'grid gap-9 px-5 md:px-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16'
</script>

<template>
  <ConsolePage>
    <section :class="[row, 'items-end pb-10 pt-12 md:pb-16 md:pt-[88px]']">
      <div class="flex min-w-0 flex-col gap-5">
        <h1 class="m-0 text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] [text-wrap:balance] md:text-[clamp(44px,5.6vw,72px)]">
          {{ contact.heading }}
        </h1>
        <p class="m-0 max-w-[32em] text-console-soft md:text-lg">
          {{ contact.body }}
        </p>
      </div>

      <dl class="m-0 min-w-0 border-b border-console-line lg:px-7">
        <div
          v-for="link in home.contact.links"
          :key="link.href"
          class="flex min-h-14 flex-wrap items-center gap-x-2 border-t border-console-line md:gap-x-4"
        >
          <dt class="console-label w-[72px]">
            {{ link.label }}
          </dt>
          <dd class="m-0 flex min-w-0 flex-1 items-center justify-between gap-3">
            <a
              :href="link.href"
              v-bind="outboundAttrs(link.href)"
              :class="[consoleUi.link, linkFocus, 'inline-flex min-h-11 items-center font-geist-mono text-[15px]']"
              @click="trackHomepageHref(link.href, { contact: true })"
            >{{ link.title }}</a>
            <button
              v-if="link.href.startsWith('mailto:')"
              type="button"
              :class="[linkFocus, 'min-h-11 rounded px-1 text-sm font-medium text-console-mint hover:text-console-text']"
              aria-label="Copy email address"
              @click="copy('email', CONTACT_EMAIL)"
            >
              {{ emailButtonLabel }}
            </button>
          </dd>
        </div>
        <div class="flex min-h-14 flex-wrap items-center gap-x-2 border-t border-console-line md:gap-x-4">
          <dt class="console-label w-[72px]">
            Status
          </dt>
          <dd class="m-0 flex-1 text-[15px]">
            {{ consoleHero.availability }}
          </dd>
        </div>
      </dl>
    </section>

    <section aria-label="Contact form" :class="[row, 'items-start pb-12 md:pb-16']">
      <form
        class="flex min-w-0 flex-col gap-8"
        @submit.prevent
      >
        <fieldset class="m-0 min-w-0 border-0 p-0">
          <legend :class="fieldLabel" class="mb-3 p-0">
            {{ contactPage.needLegend }}
          </legend>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="need in needs"
              :key="need.id"
              class="relative inline-flex min-h-11 cursor-pointer items-center rounded-full border px-[18px] font-medium has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-console-mint"
              :class="[
                interactiveTransition,
                answers.need === need.id
                  ? 'border-console-mint bg-console-mint text-console-mint-ink'
                  : 'border-console-strong bg-console-panel text-console-text hover:border-[#7b817f]',
              ]"
            >
              <input
                v-model="answers.need"
                type="radio"
                name="need"
                :value="need.id"
                class="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
              />
              {{ need.title }}
            </label>
          </div>
          <p aria-live="polite" class="m-0 mt-3 min-h-12 max-w-[34em] text-console-soft">
            {{ chosen ? chosen.firstStep : contactPage.needPrompt }}
          </p>
        </fieldset>

        <div class="flex flex-col gap-2.5">
          <label for="contact-message" :class="fieldLabel">{{ contactPage.messageLabel }}</label>
          <p id="contact-message-hint" class="-mt-1 mb-0.5 text-[15px] text-console-muted">
            {{ contactPage.messageHint }}
          </p>
          <textarea
            id="contact-message"
            v-model="answers.message"
            aria-describedby="contact-message-hint"
            :placeholder="contactPage.messagePlaceholder"
            rows="6"
            maxlength="2000"
            :class="fieldClass"
            class="resize-y"
          />
        </div>
      </form>

      <div class="min-w-0 rounded-xl bg-console-panel lg:sticky lg:top-8">
        <div class="flex flex-col gap-6 px-5 py-7 md:px-7">
          <h2 class="m-0 text-lg font-semibold tracking-[-0.01em]">
            {{ contactPage.draftHeading }}
          </h2>
          <dl class="m-0 text-[15px]">
            <div class="flex gap-4 border-t border-console-edge py-2.5">
              <dt class="console-label w-[72px] flex-none leading-[23px]">
                To
              </dt>
              <dd class="m-0 min-w-0 [overflow-wrap:anywhere]">
                {{ CONTACT_EMAIL }}
              </dd>
            </div>
            <div class="flex gap-4 border-y border-console-edge py-2.5">
              <dt class="console-label w-[72px] flex-none leading-[23px]">
                Subject
              </dt>
              <dd class="m-0 min-w-0">
                {{ draft.subject }}
              </dd>
            </div>
          </dl>

          <div class="flex flex-col gap-[18px] text-[15px] leading-relaxed lg:min-h-[240px]">
            <span>Hi Daniel,</span>
            <span v-if="answers.message.trim()" class="whitespace-pre-wrap [overflow-wrap:anywhere]">{{ answers.message.trim() }}</span>
            <span v-else aria-hidden="true" class="flex flex-col gap-3.5">
              <span class="h-6 border-b border-dashed border-console-strong" />
              <span class="h-6 border-b border-dashed border-console-strong" />
              <span class="h-6 w-3/5 border-b border-dashed border-console-strong" />
            </span>
          </div>

          <div class="flex flex-wrap gap-3">
            <a
              :href="draft.mailto"
              :class="[consoleUi.primaryBtn, interactiveTransition, linkFocus, 'flex-[1_1_200px] whitespace-nowrap']"
              @click="trackHomepageHref(draft.mailto, { contact: true })"
            >{{ contactPage.openLabel }}</a>
            <button
              type="button"
              :class="[consoleUi.ghostBtn, interactiveTransition, linkFocus, 'flex-[1_1_130px] whitespace-nowrap font-semibold']"
              @click="copy('draft', draft.text)"
            >
              {{ draftButtonLabel }}
            </button>
          </div>
          <p aria-live="polite" class="m-0 text-sm text-console-muted">
            {{ note }}
          </p>
        </div>
      </div>
    </section>
  </ConsolePage>
</template>
