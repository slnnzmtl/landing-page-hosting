<script setup lang="ts">
import ConsolePage from '~/components/console/ConsolePage.vue'
import { trackHomepageHref } from '~/composables/useHomepageConversion'
import { CONTACT_EMAIL, contact, contactPage, services } from '~/data/console-homepage'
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

const replyTo = ref('')
const website = ref('')
const status = ref<'idle' | 'sending' | 'sent' | 'failed'>('idle')
const error = ref('')
const sending = computed(() => status.value === 'sending')
const direct = contactPage.directSubmissionEnabled
const copied = ref<'email' | 'draft' | 'blocked' | ''>('')
let resetTimer: ReturnType<typeof setTimeout> | undefined

async function copyText(kind: 'email' | 'draft', text: string) {
  try {
    await navigator.clipboard.writeText(text)
    copied.value = kind
  }
  catch {
    copied.value = 'blocked'
  }
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copied.value = ''
  }, 4000)
}
onBeforeUnmount(() => clearTimeout(resetTimer))

async function send() {
  if (!direct || sending.value || status.value === 'sent') return
  error.value = ''
  if (!answers.message.trim()) {
    error.value = 'Please add a short message.'
    return
  }
  status.value = 'sending'
  try {
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: replyTo.value.trim(),
        message: answers.message.trim(),
        topic: chosen.value?.title || 'Project inquiry',
        website: website.value,
      }),
      signal: AbortSignal.timeout(15000),
    })
    if (response.status === 429) {
      error.value = 'Too many attempts. Please wait a few minutes or email me directly.'
    }
    if (!response.ok || (await response.json()).ok !== true) throw new Error('Submission failed')
  }
  catch {
    status.value = 'failed'
    error.value ||= 'I couldn’t confirm receipt. Your message is still here. Try again or email me directly.'
    return
  }
  status.value = 'sent'
  answers.message = ''
  answers.need = ''
  trackHomepageHref('/contact', { contact: true })
}

const fieldClass = 'box-border w-full rounded-[10px] border border-console-strong bg-console-panel px-3.5 py-[11px] text-base leading-normal text-console-text hover:border-[#7b817f] focus:border-transparent focus:outline-none focus:ring-2 focus:ring-console-mint placeholder:text-[#7b817f]'
const fieldLabel = 'text-lg font-semibold tracking-[-0.01em]'
</script>

<template>
  <ConsolePage>
    <section class="grid items-start gap-9 px-5 py-10 md:px-8 md:py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14 lg:py-20">
      <div class="min-w-0">
        <h1 :class="consoleUi.h1">
          {{ contact.heading }}
        </h1>
        <p class="mb-7 mt-5 max-w-[32em] text-console-soft md:mb-10 md:text-lg">
          {{ contact.body }}
        </p>
        <dl class="m-0 border-b border-console-line">
          <div
            v-for="link in home.contact.links"
            :key="link.href"
            class="flex min-h-12 flex-wrap items-center gap-x-3 border-t border-console-line py-1"
          >
            <dt class="console-label w-16 shrink-0">
              {{ link.label }}
            </dt>
            <dd class="m-0 flex min-w-0 flex-[1_1_265px] items-center justify-between gap-2">
              <a
                :href="link.href"
                v-bind="outboundAttrs(link.href)"
                :class="[consoleUi.link, linkFocus, 'min-w-0 py-2.5 font-geist-mono text-sm [overflow-wrap:anywhere]']"
                @click="trackHomepageHref(link.href, { contact: true })"
              >{{ link.label === 'LinkedIn' ? home.person.name : link.href.startsWith('https://t.me/') ? '@' + link.title.replace(/^@/, '') : link.title }}</a>
              <button
                v-if="link.href.startsWith('mailto:')"
                type="button"
                :class="[linkFocus, 'min-h-11 shrink-0 rounded text-sm font-medium text-console-mint hover:text-console-text']"
                aria-label="Copy email address"
                @click="copyText('email', link.href.slice(7).split('?')[0] || CONTACT_EMAIL)"
              >
                {{ copied === 'email' ? 'Copied' : 'Copy' }}
              </button>
            </dd>
          </div>
          <div class="flex min-h-12 items-center gap-3 border-t border-console-line">
            <dt class="console-label w-16 shrink-0">
              Status
            </dt>
            <dd class="m-0 text-[15px] text-console-mint">
              {{ contactPage.availability }}
            </dd>
          </div>
          <div class="flex min-h-12 items-center gap-3 border-t border-console-line">
            <dt class="console-label w-16 shrink-0">
              Location
            </dt>
            <dd class="m-0 text-[15px]">
              {{ contactPage.location }}
            </dd>
          </div>
        </dl>
        <p role="status" class="m-0 text-sm text-console-soft">
          {{ copied === 'email' ? 'Email address copied.' : '' }}
        </p>
      </div>

      <div class="min-w-0 rounded-xl border border-console-edge bg-console-panel p-4 sm:p-6">
        <div v-if="status === 'sent'" role="status" class="flex flex-col items-start gap-4">
          <h2 :class="consoleUi.h2Small">
            Thanks for reaching out!
          </h2>
          <p class="m-0 text-console-soft [overflow-wrap:anywhere]">
            Message received. I’ll reply to {{ replyTo }}.
          </p>
          <button type="button" :class="[consoleUi.link, linkFocus]" @click="status = 'idle'">
            Write another message
          </button>
        </div>
        <form
          v-else
          class="flex flex-col gap-5"
          aria-label="Contact Daniel"
          @submit.prevent="send"
        >
          <fieldset class="m-0 min-w-0 border-0 p-0" :disabled="sending">
            <legend :class="fieldLabel" class="mb-3 p-0">
              {{ contactPage.needLegend }} <span class="text-sm font-normal text-console-muted">(optional)</span>
            </legend>
            <div class="flex flex-wrap gap-2">
              <label
                v-for="need in needs"
                :key="need.id"
                class="relative inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-sm font-medium has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-[3px] has-[:focus-visible]:outline-console-mint"
                :class="[interactiveTransition, answers.need === need.id
                  ? 'border-console-mint bg-console-mint text-console-mint-ink'
                  : 'border-console-strong text-console-text hover:border-[#7b817f]']"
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
            <p aria-live="polite" class="m-0 text-sm text-console-soft empty:hidden" :class="{ 'mt-3': chosen }">
              {{ chosen?.firstStep }}
            </p>
          </fieldset>
          <label v-if="direct" class="flex flex-col gap-2">
            <span :class="fieldLabel">Your email</span>
            <input
              v-model="replyTo"
              type="email"
              autocomplete="email"
              required
              maxlength="254"
              placeholder="you@company.com"
              :class="fieldClass"
              :disabled="sending"
            />
          </label>
          <input
            v-if="direct"
            v-model="website"
            type="text"
            name="website"
            hidden
            tabindex="-1"
            autocomplete="off"
            aria-hidden="true"
          />
          <label class="flex flex-col gap-2">
            <span :class="fieldLabel">{{ contactPage.messageLabel }}</span>
            <textarea
              v-model="answers.message"
              :required="direct"
              rows="4"
              maxlength="2000"
              :placeholder="contactPage.messagePlaceholder"
              :class="fieldClass"
              class="resize-y"
              :disabled="sending"
            />
          </label>
          <p v-if="error" role="alert" class="m-0 text-sm text-console-text">
            {{ error }}
          </p>
          <button
            v-if="direct"
            type="submit"
            :disabled="sending"
            :class="[consoleUi.primaryBtn, interactiveTransition, linkFocus, 'disabled:opacity-60']"
          >
            {{ sending ? 'Sending…' : 'Send message' }}
          </button>
          <div v-if="!direct || status === 'failed'" class="flex flex-col gap-3">
            <div class="flex flex-wrap gap-3">
              <a
                :href="draft.mailto"
                :class="[consoleUi.primaryBtn, interactiveTransition, linkFocus, 'grow']"
                @click="trackHomepageHref(draft.mailto, { contact: true })"
              >Open in email app</a>
              <button
                type="button"
                :class="[consoleUi.ghostBtn, interactiveTransition, linkFocus, 'grow']"
                @click="copyText('draft', draft.text)"
              >
                {{ copied === 'draft' ? 'Copied' : 'Copy draft' }}
              </button>
            </div>
            <p class="m-0 text-sm text-console-soft" role="status">
              {{ copied === 'draft' ? 'Draft copied. Paste it into your email and send it to ' + CONTACT_EMAIL + '.' : 'Review and send the draft in your email app.' }}
            </p>
          </div>
          <p v-if="copied === 'blocked'" role="alert" class="m-0 text-sm text-console-soft">
            Copying was blocked. Select the text and copy it manually.
          </p>
        </form>
      </div>
    </section>
  </ConsolePage>
</template>
