<script setup lang="ts">
import { homepageSeo, resolveSiteUrl } from '~/utils/seo'
import { trackHomepageHref } from '~/composables/useHomepageConversion'
import ConsoleReviews from '~/components/console/ConsoleReviews.vue'
import ConsoleFooter from '~/components/console/ConsoleFooter.vue'
import { consoleUi } from '~/utils/console-ui'
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO,
  CONTACT_PATH,
  LINKEDIN_URL,
  PRODUCTS_PATH,
  conciera,
  consoleHero,
  consoleOgImage,
  consoleSeo,
  contact,
  employers,
  employersHeading,
  services,
  stack,
  subbly,
  tools,
  upwork,
} from '~/data/console-homepage'

useHashScroll()
useContactHashRoute()

const portfolio = await requirePortfolio()
const home = portfolio.homepage
const siteUrl = resolveSiteUrl(useRuntimeConfig().public.siteUrl as string)
usePageSeo(
  homepageSeo(siteUrl, { ...home, seoTitle: consoleSeo.title, seoDescription: consoleSeo.description, ogImage: consoleOgImage }),
  home.siteName,
)

const { h2, h2Small: h2Case, body, primaryBtn, ghostBtn, link } = consoleUi

const soundcloudAfter = ref(true)
const soundcloudViews = [{ label: 'Before', after: false }, { label: 'After', after: true }]
const soundcloudShot = computed(() => soundcloudAfter.value ? tools.soundcloud.after : tools.soundcloud.before)
const toolCard = 'flex w-[300px] flex-none snap-start flex-col gap-3 rounded-2xl border border-console-edge bg-console-panel px-3 pb-1.5 pt-3 lg:w-auto'
const toolShot = 'block aspect-[16/10] w-full rounded-[10px] border border-console-edge object-cover'
const toolTitle = 'm-0 mt-1 text-lg font-semibold tracking-[-0.02em]'
const toolBody = 'm-0 flex-1 text-[15px] leading-normal text-console-soft'
const toolLinks = 'm-0 flex flex-wrap gap-x-5 text-[15px]'

const phoneTools = [
  { title: tools.soundcloud.title, short: tools.soundcloud.short, icon: tools.soundcloud.icon, href: tools.soundcloud.links[0].href, external: false },
  { title: tools.rekordbox.title, short: tools.rekordbox.short, icon: tools.rekordbox.icon, href: tools.rekordbox.link.href, external: false },
  { title: tools.directus.title, short: tools.directus.short, icon: undefined, href: tools.directus.link.href, external: true },
]
</script>

<template>
  <div class="console relative z-10 min-h-screen w-full font-geist text-base leading-[1.55] text-console-text antialiased">
    <div class="mx-auto max-w-[1200px]">
      <!-- Hero -->
      <section class="flex flex-wrap items-center gap-x-10 gap-y-6 px-5 pb-9 pt-5 md:px-8 md:pb-16 md:pt-20">
        <div class="order-2 flex min-w-0 flex-[1.35_1_480px] flex-col gap-[18px] md:order-1 md:gap-7">
          <p class="console-label m-0 !text-console-mint">
            {{ consoleHero.kicker }} / <span class="inline-block">{{ consoleHero.descriptor }}</span>
          </p>
          <h1 class="m-0 text-[46px] font-semibold leading-[0.96] tracking-[-0.05em] [text-wrap:balance] md:text-[clamp(44px,5.6vw,76px)]">
            {{ consoleHero.headline }}
          </h1>
          <p class="m-0 max-w-[28em] text-console-soft [text-wrap:pretty] md:text-lg">
            {{ consoleHero.intro }}
          </p>
          <div class="flex flex-col gap-2.5 md:mt-3 md:flex-row md:flex-wrap md:gap-3">
            <NuxtLink :to="consoleHero.primary.href" :class="primaryBtn" @click="trackHomepageHref(consoleHero.primary.href, { contact: true })">{{ consoleHero.primary.label }}</NuxtLink>
            <a :href="consoleHero.secondary.href" :class="ghostBtn">{{ consoleHero.secondary.label }}</a>
          </div>
          <p class="m-0 flex items-center gap-2.5 text-sm text-console-soft">
            <span class="size-2 flex-none rounded-full bg-console-mint" aria-hidden="true" />
            {{ consoleHero.availability }}
          </p>
        </div>
        <div class="order-1 flex min-w-0 flex-[1_1_260px] justify-center md:order-2">
          <img
            src="/brand/daniel-kazansky-portrait-460w.webp"
            srcset="/brand/daniel-kazansky-portrait-460w.webp 460w, /brand/daniel-kazansky-portrait-700w.webp 700w"
            sizes="(min-width: 768px) 340px, 160px"
            :alt="consoleHero.portraitAlt"
            width="460"
            height="571"
            fetchpriority="high"
            class="hero-portrait block h-auto w-[160px] md:w-[min(100%,340px)]"
          />
        </div>
      </section>

      <!-- Employers -->
      <section aria-labelledby="employers-heading" class="flex flex-wrap">
        <div class="w-full px-5 pt-1 md:w-auto md:flex-none md:basis-[200px] md:px-8 md:pt-7">
          <h2 id="employers-heading" class="console-label m-0 font-normal">
            {{ employersHeading }}
          </h2>
        </div>
        <!-- Each row opens that role on /experience. Rows are at least 44px tall so they are easy to tap.
             The chevron marks them as links on touch screens; wider screens have hover instead. -->
        <ul class="m-0 grid min-w-0 flex-[999_1_560px] list-none grid-cols-1 gap-x-6 gap-y-0.5 px-5 pb-5 pt-2 md:grid-cols-[repeat(auto-fit,minmax(min(180px,100%),1fr))] md:gap-y-2 md:px-8 md:py-4">
          <li v-for="employer in employers" :key="employer.name" class="min-w-0">
            <AppLink
              :href="employer.href"
              class="group -mx-2 flex min-h-[52px] items-center gap-3 rounded-[10px] px-2 py-1.5 text-console-text no-underline hover:bg-console-raised active:bg-console-raised"
            >
              <img
                :src="employer.logo"
                alt=""
                width="28"
                height="28"
                class="size-7 flex-none rounded-[7px] grayscale transition-[filter] duration-300 group-hover:grayscale-0 group-focus-visible:grayscale-0"
              />
              <span class="min-w-0 flex-1">
                <span class="flex flex-wrap items-baseline gap-x-2 text-[15px] font-medium group-hover:text-console-mint">
                  {{ employer.name }}<span class="console-label whitespace-nowrap">{{ employer.years }}</span>
                </span>
                <span class="block text-[13px] text-console-muted">
                  {{ employer.scope }}
                </span>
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
                class="flex-none text-console-muted group-hover:text-console-mint md:hidden"
              ><path d="M6 3.5 10.5 8 6 12.5" /></svg>
            </AppLink>
          </li>
        </ul>
      </section>

      <!-- Work -->
      <ConsoleRail
        section-id="work"
        num="01"
        label="Work"
        rail-class="hidden md:block md:pt-14"
      >
        <!-- Old homepage anchor: the case study and shared links still point here. -->
        <span id="featured-projects" aria-hidden="true" />
        <!-- Conciera -->
        <article class="flex flex-col gap-7 px-5 pb-0 pt-11 md:px-8 md:py-14">
          <div class="flex flex-col gap-2.5">
            <p class="console-label m-0">
              <span class="md:hidden"><span class="text-console-mint">01</span> / Conciera · in development with a team</span>
              <span class="hidden md:inline">{{ conciera.kicker }}</span>
            </p>
            <h2 :class="h2" class="max-w-[18em]">
              {{ conciera.heading }}
            </h2>
          </div>
          <p class="m-0 max-w-[36em] text-console-soft md:text-lg">
            {{ conciera.intro }}
          </p>
          <figure id="demo" class="m-0 flex flex-col gap-2.5 md:gap-3">
            <ConsoleBookingDemo />
            <figcaption class="console-label">
              {{ consoleHero.demoCaption }}
            </figcaption>
          </figure>
          <p class="m-0 flex flex-wrap items-baseline gap-x-7 gap-y-2 text-[15px]">
            <AppLink :href="conciera.live.href" :class="link" class="inline-flex items-center gap-1.5">
              {{ conciera.live.label }}<span class="sr-only"> (opens in a new tab)</span><svg
                aria-hidden="true"
                width="13"
                height="13"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="flex-none"
              ><path d="M5 3h6v6M11 3 3.5 10.5" /></svg>
            </AppLink>
            <AppLink :href="conciera.ownCaseStudy.href" :class="link">
              {{ conciera.ownCaseStudy.label }}
            </AppLink>
            <span class="console-label">{{ conciera.evaluationNote }}</span>
          </p>

          <div class="flex flex-col gap-[18px] border-t border-console-rule pt-[22px]">
            <p class="console-label m-0">
              {{ conciera.earlierKicker }}
            </p>
            <div class="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-8 gap-y-4">
              <div v-for="block in [conciera.started, conciera.built]" :key="block.title">
                <h3 class="m-0 mb-1.5 text-[17px] font-semibold">
                  {{ block.title }}
                </h3>
                <p :class="body" class="text-[15px] md:text-base">
                  {{ block.body }}
                </p>
              </div>
            </div>
            <details class="group border-y border-console-line">
              <summary class="flex min-h-[52px] items-center justify-between gap-4 font-medium">
                {{ conciera.disclosure.title }}<span class="console-label flex-none" aria-hidden="true"><span class="group-open:hidden"><span class="hidden md:inline">expand </span>+</span><span class="hidden group-open:inline"><span class="hidden md:inline">collapse </span>−</span></span>
              </summary>
              <div class="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-8 gap-y-3.5 pb-5 pt-1 text-[15px] text-console-soft">
                <div v-for="block in [conciera.disclosure.failed, conciera.disclosure.changed]" :key="block.title">
                  <h4 class="m-0 mb-1 text-[15px] font-semibold text-console-text">
                    {{ block.title }}
                  </h4>
                  <p class="m-0">
                    {{ block.body }}
                  </p>
                </div>
              </div>
            </details>
            <p class="m-0 text-[15px]">
              <AppLink :href="conciera.caseStudy.href" :class="link">
                {{ conciera.caseStudy.label }}
              </AppLink>
            </p>
          </div>
        </article>

        <!-- Upwork -->
        <article class="flex flex-wrap items-center gap-x-12 gap-y-9 px-5 pt-11 md:px-8 md:py-14">
          <div class="flex min-w-0 flex-[1_1_300px] flex-col gap-3.5">
            <p class="console-label m-0 flex items-center gap-2.5">
              <img
                src="/images/experience/upwork.png"
                alt=""
                width="20"
                height="20"
                class="size-5 rounded-[5px] grayscale"
              />
              <span>{{ upwork.kicker }}<br />{{ upwork.period }}</span>
            </p>
            <h2 :class="h2Case">
              {{ upwork.heading }}
            </h2>
            <p :class="body">
              {{ upwork.task }}
            </p>
            <dl class="m-0 hidden flex-col gap-2.5 text-[15px] md:flex">
              <div v-for="item in upwork.details" :key="item.label">
                <dt class="console-label">
                  {{ item.label }}
                </dt>
                <dd class="m-0 text-console-soft">
                  {{ item.body }}
                </dd>
              </div>
            </dl>
            <div class="flex flex-col gap-2 md:hidden">
              <p :class="body">
                {{ upwork.details[0]!.body }}
              </p>
              <p class="m-0 text-sm text-console-muted">
                {{ upwork.details[2]!.body }}
              </p>
            </div>
          </div>
          <div class="min-w-0 flex-[1.25_1_400px]">
            <ConsoleUpworkPreview />
          </div>
        </article>

        <!-- Subbly -->
        <article class="flex flex-wrap items-center gap-x-12 gap-y-9 px-5 pt-11 md:px-8 md:py-14">
          <div class="order-2 min-w-0 flex-[1.25_1_400px] lg:order-1">
            <ConsoleSubblyPreview />
          </div>
          <div class="order-1 flex min-w-0 flex-[1_1_300px] flex-col gap-3.5 lg:order-2">
            <p class="console-label m-0 flex items-center gap-2.5">
              <img
                src="/images/experience/subbly.png"
                alt=""
                width="20"
                height="20"
                class="size-5 rounded-[5px] grayscale"
              />{{ subbly.kicker }}
            </p>
            <h2 :class="h2Case">
              {{ subbly.heading }}
            </h2>
            <p :class="body">
              {{ subbly.lead }}
            </p>
            <div class="flex flex-wrap items-center gap-x-7 gap-y-1.5 border-y border-console-rule py-3 md:py-3.5">
              <div class="flex items-center gap-3">
                <span class="text-[40px] font-semibold leading-none tracking-[-0.04em] text-console-mint md:text-[44px]">{{ subbly.result.value }}</span>
                <span class="font-medium leading-tight">higher onboarding<br />completion</span>
              </div>
              <span class="console-label">{{ subbly.result.scope }}<br />{{ subbly.result.source }}</span>
            </div>
            <dl class="m-0 hidden flex-col gap-2.5 text-[15px] md:flex">
              <div v-for="item in subbly.details" :key="item.label">
                <dt class="console-label">
                  {{ item.label }}
                </dt>
                <dd class="m-0 text-console-soft">
                  {{ item.body }}
                </dd>
              </div>
            </dl>
          </div>
        </article>
      </ConsoleRail>

      <!-- Services -->
      <ConsoleRail
        section-id="services"
        num="02"
        label="Services"
        class="mt-11 md:mt-0"
        content-class="flex flex-col gap-4 px-5 pt-4 md:gap-7 md:px-8 md:py-14"
      >
        <h2 :class="h2">
          How I can help
        </h2>
        <div class="flex flex-col">
          <div
            v-for="(service, index) in services"
            :key="service.title"
            class="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-10 gap-y-1 border-t border-console-rule py-3.5 md:py-5"
            :class="index === services.length - 1 ? 'md:border-b' : ''"
          >
            <h3 class="m-0 text-[17px] font-semibold tracking-[-0.01em] md:text-[19px]">
              {{ service.title }}
            </h3>
            <p class="m-0 text-[15px] text-console-soft md:text-base">
              <span class="console-label block">First paid deliverable</span>{{ service.deliverable }}
            </p>
          </div>
        </div>
        <details class="group border-y border-console-line md:hidden">
          <summary class="flex min-h-[52px] items-center justify-between text-[15px] font-medium">
            Stack<span class="console-label" aria-hidden="true"><span class="group-open:hidden">+</span><span class="hidden group-open:inline">−</span></span>
          </summary>
          <dl class="m-0 flex flex-col gap-2.5 pb-1 pt-3.5 text-[15px]">
            <div v-for="item in stack" :key="item.title">
              <dt class="font-semibold">
                {{ item.title }}
              </dt>
              <dd class="m-0 text-console-soft">
                {{ item.body }}
              </dd>
            </div>
          </dl>
        </details>
      </ConsoleRail>

      <!-- Reviews -->
      <ConsoleRail
        section-id="reviews"
        label="Reviews"
        class="mt-11 md:mt-0"
        content-class="flex flex-col gap-[18px] px-5 pb-5 pt-[18px] md:gap-7 md:px-8 md:py-14"
      >
        <h2 :class="h2" class="[text-wrap:balance]">
          What it’s like to work with me
        </h2>
        <ConsoleReviews />
        <p class="m-0 text-[15px]">
          <a
            :href="LINKEDIN_URL"
            target="_blank"
            rel="noopener noreferrer"
            :class="link"
            class="inline-flex min-h-11 items-center"
          >Recommendations on LinkedIn</a>
        </p>
      </ConsoleRail>

      <!-- Tools -->
      <ConsoleRail
        section-id="tools"
        num="03"
        label="Tools"
        content-class="flex flex-col gap-[18px] px-5 pt-[18px] md:gap-9 md:px-8 md:py-14"
      >
        <h2 :class="h2">
          Tools people can try
        </h2>

        <!-- Phone: one row per tool; screenshots live on each tool's page. -->
        <div class="md:hidden">
          <ul class="m-0 list-none border-b border-console-line p-0">
            <li v-for="tool in phoneTools" :key="tool.title" class="border-t border-console-line">
              <AppLink :href="tool.href" class="group flex min-h-[76px] items-center gap-3.5 py-3.5 text-console-text no-underline">
                <img
                  v-if="tool.icon"
                  :src="tool.icon"
                  alt=""
                  width="48"
                  height="48"
                  loading="lazy"
                  class="size-12 flex-none rounded-xl border border-console-rule object-cover"
                />
                <span v-else class="flex size-12 flex-none flex-col justify-center gap-1 rounded-xl border border-console-rule bg-console-panel px-[9px]" aria-hidden="true">
                  <span class="font-geist-mono text-[9px] leading-none tracking-[0.04em] text-console-mint">EN DE</span>
                  <span class="h-[3px] rounded-sm bg-console-strong" />
                  <span class="h-[3px] w-[70%] rounded-sm bg-console-rule" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block text-[17px] font-semibold tracking-[-0.01em]">{{ tool.title }}</span>
                  <span class="block text-sm leading-[1.45] text-console-soft">{{ tool.short }}</span>
                </span>
                <svg
                  v-if="tool.external"
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 14 14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="flex-none text-console-muted group-hover:text-console-mint"
                ><path d="M5 3h6v6M11 3 3.5 10.5" /></svg>
                <svg
                  v-else
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.6"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="flex-none text-console-muted group-hover:text-console-mint"
                ><path d="M6 3.5 10.5 8 6 12.5" /></svg>
              </AppLink>
            </li>
          </ul>
        </div>

        <!-- Tablet and desktop: one card per tool; cards scroll sideways until all three fit. -->
        <div
          role="region"
          aria-label="Tools"
          tabindex="0"
          class="tool-cards -mx-8 hidden snap-x snap-mandatory scroll-px-8 gap-4 overflow-x-auto px-8 pb-1 md:flex lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0"
        >
          <article :class="toolCard">
            <img
              :src="soundcloudShot.src"
              :srcset="soundcloudShot.srcset"
              sizes="(min-width: 1024px) 310px, 300px"
              :alt="soundcloudShot.alt"
              width="1280"
              height="800"
              loading="lazy"
              :class="toolShot"
            />
            <div class="flex items-center justify-between gap-2">
              <div role="group" aria-label="Show SoundCloud layout" class="inline-flex rounded-full border border-console-rule bg-console-bg p-[3px]">
                <button
                  v-for="option in soundcloudViews"
                  :key="option.label"
                  type="button"
                  :aria-pressed="soundcloudAfter === option.after"
                  class="min-h-[38px] rounded-full px-4 text-sm font-medium transition-colors"
                  :class="soundcloudAfter === option.after ? 'bg-console-text text-console-mint-ink' : 'text-console-soft hover:text-console-text'"
                  @click="soundcloudAfter = option.after"
                >
                  {{ option.label }}
                </button>
              </div>
              <span class="console-label">Free</span>
            </div>
            <h3 :class="toolTitle">
              {{ tools.soundcloud.title }}
            </h3>
            <p :class="toolBody">
              {{ tools.soundcloud.body }} {{ tools.soundcloud.availability }}.
            </p>
            <p :class="toolLinks">
              <AppLink :href="tools.soundcloud.links[0].href" :class="link" class="inline-flex min-h-11 items-center">
                Details<span class="sr-only"> about {{ tools.soundcloud.title }}</span>
              </AppLink>
              <AppLink :href="tools.soundcloud.links[1].href" :class="link" class="inline-flex min-h-11 items-center gap-1.5">
                {{ tools.soundcloud.links[1].label }}<svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 14 14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="flex-none"
                ><path d="M5 3h6v6M11 3 3.5 10.5" /></svg>
              </AppLink>
            </p>
          </article>

          <article :class="toolCard">
            <img
              :src="tools.rekordbox.image.src"
              :srcset="tools.rekordbox.image.srcset"
              sizes="(min-width: 1024px) 310px, 300px"
              :alt="tools.rekordbox.image.alt"
              width="2240"
              height="1520"
              loading="lazy"
              :class="toolShot"
            />
            <h3 :class="toolTitle">
              {{ tools.rekordbox.title }}
            </h3>
            <p :class="toolBody">
              {{ tools.rekordbox.body }}
            </p>
            <p :class="toolLinks">
              <AppLink :href="tools.rekordbox.link.href" :class="link" class="inline-flex min-h-11 items-center">
                Details and setup<span class="sr-only"> for {{ tools.rekordbox.title }}</span>
              </AppLink>
            </p>
          </article>

          <article :class="toolCard">
            <div role="img" :aria-label="tools.directus.illustrationAlt" class="flex aspect-[16/10] flex-col gap-2 rounded-[10px] border border-console-edge bg-console-bg p-3 text-xs">
              <div class="flex items-center justify-between">
                <span class="flex gap-0.5"><span class="rounded-[5px] bg-console-chip px-2 py-[3px] font-semibold">EN</span><span class="px-2 py-[3px] text-console-muted">DE</span><span class="px-2 py-[3px] text-console-muted">ES</span></span>
                <span class="console-label !text-[11px]">pages / pricing</span>
              </div>
              <div class="rounded-[7px] border border-console-rule px-2.5 py-1.5">
                <span class="text-console-muted">Title</span> · Plans for every roastery
              </div>
              <div class="rounded-[7px] border border-console-rule px-2.5 py-1.5 text-console-muted">
                Intro · fictional sample copy
              </div>
              <div class="mt-auto flex items-center justify-between gap-3">
                <span class="text-console-mint">Live · no redeploy</span><span class="text-console-muted">Published</span>
              </div>
            </div>
            <h3 :class="toolTitle">
              {{ tools.directus.title }}
            </h3>
            <p :class="toolBody">
              {{ tools.directus.body }}
            </p>
            <p :class="toolLinks">
              <AppLink :href="tools.directus.link.href" :class="link" class="inline-flex min-h-11 items-center gap-1.5">
                Repository on GitHub<span class="sr-only"> for {{ tools.directus.title }}</span><svg
                  aria-hidden="true"
                  width="13"
                  height="13"
                  viewBox="0 0 14 14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="flex-none"
                ><path d="M5 3h6v6M11 3 3.5 10.5" /></svg>
              </AppLink>
            </p>
          </article>
        </div>

        <p class="m-0 -mt-2 text-[15px] md:mt-0">
          <NuxtLink :to="PRODUCTS_PATH" :class="link" class="inline-flex min-h-11 items-center">
            All products
          </NuxtLink>
        </p>
      </ConsoleRail>

      <!-- Stack (desktop; phone shows it under Services) -->
      <ConsoleRail
        num="04"
        label="Stack"
        class="hidden md:flex"
        rail-class="md:pt-10"
        content-class="grid grid-cols-[repeat(auto-fit,minmax(min(190px,100%),1fr))] gap-x-7 gap-y-6 px-8 py-10 text-[15px]"
      >
        <div v-for="item in stack" :key="item.title">
          <h3 class="m-0 mb-1.5 text-[15px] font-semibold">
            {{ item.title }}
          </h3>
          <p :class="body">
            {{ item.body }}
          </p>
        </div>
      </ConsoleRail>

      <!-- Contact -->
      <section id="contact" class="flex flex-col gap-4 px-5 pb-10 pt-14 md:gap-5 md:px-8 md:pb-[72px] md:pt-[88px]">
        <h2 class="m-0 text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] md:text-[clamp(40px,5.6vw,72px)]">
          {{ contact.heading }}
        </h2>
        <p class="m-0 max-w-[32em] text-console-soft md:text-lg">
          {{ contact.body }}
        </p>
        <div class="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-x-7 md:pt-2.5">
          <NuxtLink :to="CONTACT_PATH" :class="primaryBtn" @click="trackHomepageHref(CONTACT_PATH, { contact: true })">Discuss a project</NuxtLink>
          <a
            :href="CONTACT_MAILTO"
            :class="link"
            class="inline-flex min-h-11 items-center font-geist-mono md:text-[17px]"
            @click="trackHomepageHref(CONTACT_MAILTO)"
          >{{ CONTACT_EMAIL }}</a>
          <a
            :href="LINKEDIN_URL"
            target="_blank"
            rel="noopener noreferrer"
            :class="link"
            class="hidden min-h-11 items-center md:inline-flex"
          >LinkedIn</a>
        </div>
      </section>

      <ConsoleFooter />
    </div>
  </div>
</template>

<style scoped>
.tool-cards {
  scrollbar-width: none;
}

.tool-cards::-webkit-scrollbar {
  display: none;
}

/* Fade the bottom of the portrait into the page, so the cut-off shoulders don't end on a hard edge. */
.hero-portrait {
  -webkit-mask-image: linear-gradient(#000 72%, transparent 97%);
  mask-image: linear-gradient(#000 72%, transparent 97%);
}
</style>
