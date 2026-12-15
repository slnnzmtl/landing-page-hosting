<script setup lang="ts">
import { homepageSeo, resolveSiteUrl } from '~/utils/seo'
import { trackHomepageHref } from '~/composables/useHomepageConversion'
import ConsoleDiary from '~/components/console/ConsoleDiary.vue'
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO,
  EXPERIENCE_PATH,
  GITHUB_URL,
  LINKEDIN_URL,
  conciera,
  consoleHero,
  consoleOgImage,
  consoleSeo,
  contact,
  employers,
  recommendation,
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

const h2 = 'm-0 font-semibold tracking-[-0.03em] text-[28px] leading-[1.08] md:text-4xl'
const h2Case = 'm-0 text-2xl font-semibold leading-[1.12] tracking-[-0.025em] md:text-[28px]'
const body = 'm-0 text-console-soft'
const primaryBtn = 'inline-flex min-h-[52px] items-center justify-center rounded-xl bg-console-mint px-6 font-semibold text-console-mint-ink no-underline hover:-translate-y-px md:min-h-[50px]'
const ghostBtn = 'inline-flex min-h-[52px] items-center justify-center rounded-xl border border-console-strong px-6 font-medium text-console-text no-underline hover:-translate-y-px hover:border-console-mint md:min-h-[50px]'
const link = 'text-console-text underline decoration-console-strong hover:text-console-mint hover:decoration-console-mint'
</script>

<template>
  <div class="console relative z-10 min-h-screen w-full font-geist text-base leading-[1.55] text-console-text antialiased">
    <div class="mx-auto max-w-[1200px] md:border-x md:border-console-line">
      <ConsoleHeader />

      <!-- Hero -->
      <section class="flex flex-wrap items-start gap-x-14 gap-y-12 px-5 pb-9 pt-8 md:px-8 md:pb-20 md:pt-[72px]">
        <div class="flex min-w-0 flex-[1_1_400px] flex-col gap-[18px] md:gap-[22px]">
          <p class="console-label m-0 !text-console-mint">
            {{ consoleHero.kicker }} / <span class="inline-block">{{ consoleHero.descriptor }}</span>
          </p>
          <h1 class="m-0 text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] [text-wrap:balance] md:text-[clamp(40px,5.3vw,68px)]">
            {{ consoleHero.headline }}
          </h1>
          <p class="m-0 max-w-[30em] text-console-soft md:text-lg">
            <span class="hidden md:inline">{{ consoleHero.intro }}</span>
            <span class="md:hidden">{{ consoleHero.introShort }}</span>
          </p>
          <div class="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:gap-3 md:pt-1.5">
            <a :href="consoleHero.primary.href" :class="primaryBtn" @click="trackHomepageHref(consoleHero.primary.href)">{{ consoleHero.primary.label }}</a>
            <a :href="consoleHero.secondary.href" :class="ghostBtn">{{ consoleHero.secondary.label }}</a>
          </div>
          <dl class="m-0 grid grid-cols-1 gap-x-4 gap-y-1.5 text-sm md:mt-2.5 md:grid-cols-[96px_1fr] md:border-t md:border-console-line md:pt-[18px]">
            <dt class="console-label hidden md:block">
              Status
            </dt>
            <dd class="m-0 text-console-soft [text-wrap:balance] md:text-console-text">
              {{ consoleHero.availability }}
            </dd>
          </dl>
        </div>
        <figure id="demo" class="m-0 hidden min-w-0 flex-[1.3_1_460px] flex-col gap-3 md:flex">
          <ConsoleBookingDemo />
          <figcaption class="console-label">
            {{ consoleHero.demoCaption }}
          </figcaption>
        </figure>
      </section>

      <!-- Employers -->
      <section aria-label="Previous employers" class="flex flex-wrap border-t border-console-line">
        <div class="hidden flex-none basis-[200px] px-8 pt-7 md:block">
          <p class="console-label m-0">
            Previously
          </p>
        </div>
        <div class="grid min-w-0 flex-[999_1_560px] grid-cols-1 gap-x-6 gap-y-3.5 p-5 md:grid-cols-[repeat(auto-fit,minmax(min(180px,100%),1fr))] md:gap-y-5 md:border-l md:border-console-line md:px-8 md:py-6">
          <div v-for="employer in employers" :key="employer.name" class="flex items-center gap-3">
            <img
              :src="employer.logo"
              alt=""
              width="28"
              height="28"
              class="size-7 flex-none rounded-[7px] grayscale"
            />
            <div class="min-w-0">
              <div class="flex flex-wrap items-baseline gap-x-2 text-[15px] font-medium">
                {{ employer.name }}<span class="console-label whitespace-nowrap">{{ employer.years }}</span>
              </div>
              <div class="text-[13px] text-console-muted">
                {{ employer.scope }}
              </div>
            </div>
          </div>
        </div>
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
              <span class="md:hidden"><span class="text-console-mint">01</span> / Conciera · in progress with a team</span>
              <span class="hidden md:inline">{{ conciera.kicker }}</span>
            </p>
            <h2 :class="h2" class="max-w-[18em]">
              {{ conciera.heading }}
            </h2>
          </div>
          <p class="m-0 max-w-[36em] text-console-soft md:text-lg">
            {{ conciera.intro }}
          </p>
          <figure class="m-0 flex flex-col gap-2.5 md:hidden">
            <ConsoleBookingDemo />
            <figcaption class="console-label">
              {{ consoleHero.demoCaption }}
            </figcaption>
          </figure>
          <div class="hidden grid-cols-2 gap-4 md:grid">
            <figure v-for="still in conciera.stills" :key="still.caption" class="m-0 flex flex-col gap-2.5">
              <div class="flex-1 rounded-[14px] border border-console-edge bg-console-panel p-4 text-sm leading-[1.45]">
                <ConsoleDiary :state="still.state" />
              </div>
              <figcaption class="console-label">
                {{ still.caption }}
              </figcaption>
            </figure>
          </div>
          <p class="m-0 flex flex-wrap items-baseline gap-x-7 gap-y-2 text-[15px]">
            <a href="#demo" :class="link" class="hidden md:inline">Run the booking sandbox</a>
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

        <!-- Subbly -->
        <article class="flex flex-wrap items-center gap-x-12 gap-y-9 px-5 pt-11 md:border-t md:border-console-line md:px-8 md:py-14">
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

        <!-- Upwork -->
        <article class="flex flex-wrap items-center gap-x-12 gap-y-9 px-5 pt-11 md:border-t md:border-console-line md:px-8 md:py-14">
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

      <!-- Recommendation -->
      <ConsoleRail
        label="Recommendation"
        class="mt-11 md:mt-0"
        rail-class="hidden md:block md:pt-10"
        content-class="flex items-center gap-3.5 p-5 md:gap-4 md:p-8"
      >
        <img
          src="/images/experience/upwork.png"
          alt=""
          width="28"
          height="28"
          class="size-7 flex-none rounded-[7px] grayscale"
        />
        <div class="min-w-0">
          <a
            :href="recommendation.href"
            target="_blank"
            rel="noopener noreferrer"
            :class="link"
            class="inline-flex min-h-11 items-center font-medium leading-snug md:text-[19px] md:tracking-[-0.01em]"
          >{{ recommendation.label }}</a>
          <p class="console-label m-0 mt-0.5">
            {{ recommendation.context }}
          </p>
        </div>
      </ConsoleRail>

      <!-- Tools -->
      <ConsoleRail
        section-id="tools"
        num="03"
        label="Tools"
        content-class="flex flex-col gap-[18px] px-5 pt-[18px] md:gap-9 md:px-8 md:py-14"
      >
        <h2 :class="h2" class="hidden md:block">
          Tools people can try
        </h2>
        <article class="flex flex-col gap-2.5 md:gap-4">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3">
            <figure v-for="shot in [tools.soundcloud.before, tools.soundcloud.after]" :key="shot.src" class="m-0 flex flex-col gap-1.5 md:gap-2">
              <img
                :src="shot.src"
                :srcset="shot.srcset"
                sizes="(min-width: 768px) 460px, (min-width: 640px) 50vw, 100vw"
                :alt="shot.alt"
                width="1280"
                height="800"
                loading="lazy"
                class="aspect-[16/10] w-full rounded-lg border border-console-edge object-cover md:rounded-[10px]"
              />
              <figcaption class="console-label">
                {{ shot.caption }}
              </figcaption>
            </figure>
          </div>
          <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1.5">
            <div>
              <h3 class="m-0 text-[19px] font-semibold tracking-[-0.02em] md:text-[22px]">
                {{ tools.soundcloud.title }}
              </h3>
              <p class="m-0 mt-0.5 hidden text-console-soft md:block">
                {{ tools.soundcloud.body }}
              </p>
              <p class="console-label m-0 mt-1.5">
                {{ tools.soundcloud.availability }}
              </p>
            </div>
            <p class="m-0 flex flex-wrap gap-x-6 text-[15px]">
              <AppLink
                v-for="item in tools.soundcloud.links"
                :key="item.href"
                :href="item.href"
                :class="link"
                class="inline-flex min-h-11 items-center"
              >
                {{ item.label }}
              </AppLink>
            </p>
          </div>
        </article>
        <div class="grid grid-cols-[repeat(auto-fit,minmax(min(360px,100%),1fr))] gap-x-8 gap-y-0 md:gap-y-9">
          <article class="flex flex-col gap-3 border-t border-console-line py-3.5 md:border-0 md:py-0">
            <img
              :src="tools.rekordbox.image.src"
              :srcset="tools.rekordbox.image.srcset"
              sizes="(min-width: 768px) 460px, 100vw"
              :alt="tools.rekordbox.image.alt"
              width="1920"
              height="1080"
              loading="lazy"
              class="hidden aspect-video w-full rounded-[10px] border border-console-edge object-cover md:block"
            />
            <h3 class="m-0 text-[17px] font-semibold tracking-[-0.02em] md:mt-1 md:text-[22px]">
              {{ tools.rekordbox.title }}
            </h3>
            <p :class="body" class="text-[15px] md:text-base">
              {{ tools.rekordbox.body }}
            </p>
            <p class="m-0 text-[15px]">
              <AppLink :href="tools.rekordbox.link.href" :class="link">
                {{ tools.rekordbox.link.label }}
              </AppLink>
            </p>
          </article>
          <article class="flex flex-col gap-3 border-y border-console-line py-3.5 md:border-0 md:py-0">
            <div role="img" :aria-label="tools.directus.illustrationAlt" class="hidden aspect-video flex-col gap-2.5 rounded-[10px] border border-console-edge bg-console-panel p-[18px] text-[13px] md:flex">
              <div class="flex items-center justify-between">
                <span class="flex gap-1"><span class="rounded-md bg-console-chip px-2.5 py-1 font-semibold">EN</span><span class="px-2.5 py-1 text-console-muted">DE</span><span class="px-2.5 py-1 text-console-muted">ES</span></span>
                <span class="console-label">pages / pricing</span>
              </div>
              <div class="rounded-lg border border-console-rule px-3 py-[9px]">
                <span class="text-console-muted">Title</span> · Plans for every roastery
              </div>
              <div class="rounded-lg border border-console-rule px-3 py-[9px] text-console-muted">
                Intro · fictional sample copy
              </div>
              <div class="mt-auto flex items-center justify-between gap-3">
                <span class="text-console-mint">Live · no redeploy</span><span class="text-console-muted">Published</span>
              </div>
            </div>
            <h3 class="m-0 text-[17px] font-semibold tracking-[-0.02em] md:mt-1 md:text-[22px]">
              {{ tools.directus.title }}
            </h3>
            <p :class="body" class="text-[15px] md:text-base">
              {{ tools.directus.body }}
            </p>
            <p class="m-0 text-[15px]">
              <AppLink :href="tools.directus.link.href" :class="link">
                {{ tools.directus.link.label }}
              </AppLink>
            </p>
          </article>
        </div>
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
      <section id="contact" class="flex flex-col gap-4 px-5 pb-10 pt-14 md:gap-5 md:border-t md:border-console-line md:px-8 md:pb-[72px] md:pt-[88px]">
        <h2 class="m-0 text-[44px] font-semibold leading-[0.98] tracking-[-0.045em] md:text-[clamp(40px,5.6vw,72px)]">
          {{ contact.heading }}
        </h2>
        <p class="m-0 max-w-[32em] text-console-soft md:text-lg">
          {{ contact.body }}
        </p>
        <div class="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:gap-x-7 md:pt-2.5">
          <a :href="CONTACT_MAILTO" :class="primaryBtn" @click="trackHomepageHref(CONTACT_MAILTO)">Discuss a project</a>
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

      <footer class="flex flex-wrap justify-between gap-x-6 gap-y-2 px-5 pb-28 pt-[18px] xl:pb-[26px] md:border-t md:border-console-line md:px-8">
        <span class="console-label hidden md:inline">{{ consoleHero.name }} · {{ consoleHero.kicker }}</span>
        <span class="flex flex-wrap gap-x-6 gap-y-2 text-[15px] md:text-sm">
          <AppLink :href="EXPERIENCE_PATH" :class="link" class="inline-flex min-h-11 items-center">Full employment history</AppLink>
          <a
            :href="GITHUB_URL"
            target="_blank"
            rel="noopener noreferrer"
            :class="link"
            class="inline-flex min-h-11 items-center"
          >GitHub</a>
          <a
            :href="LINKEDIN_URL"
            target="_blank"
            rel="noopener noreferrer"
            :class="link"
            class="inline-flex min-h-11 items-center"
          >LinkedIn</a>
        </span>
      </footer>
    </div>
  </div>
</template>
