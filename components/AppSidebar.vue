<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useHomepageUi } from '~/composables/useHomepageUi'
import { isNavItemActive, parseAppLink, splitSiteNav } from '~/utils/app-link'
import { scrollHomeToTop, scrollToAnchor } from '~/utils/silent-hash'
import { caseDemos, consoleHero } from '~/data/console-homepage'
import { experienceRolePath } from '~/data/experience'

const router = useRouter()
const { interactiveTransition, linkFocus, outboundAttrs } = useHomepageUi()
const { data: portfolio } = await usePortfolio()

const routePath = computed(() => router.currentRoute.value.path)
const routeHash = computed(() => router.currentRoute.value.hash)
const currentCase = computed(() => {
  const slug = routePath.value.replace(/^\/projects\//, '').split('/')[0]
  return portfolio.value?.cases.find(item => item.slug === slug)
})

watch(routePath, () => {
  if (menuOpen.value) closeMenu()
})

type NavItem = { label: string, to: string }

const navItems = computed(() =>
  (portfolio.value?.homepage.navItems || []).map(item => ({
    label: item.label,
    to: item.href,
  })),
)

const homeSections: NavItem[] = [
  { label: 'Selected work', to: '/#work' },
  { label: 'Services', to: '/#services' },
  { label: 'Reviews', to: '/#reviews' },
]

/** Sections of the open page, shown under its own menu entry. */
const pageSections = computed<NavItem[]>(() => {
  if (routePath.value === '/') return homeSections
  if (routePath.value === '/experience' || routePath.value === '/experience/') {
    return (portfolio.value?.experience ?? []).map(role => ({
      label: role.organization,
      to: experienceRolePath(role.id),
    }))
  }
  const caseStudy = currentCase.value
  if (!caseStudy) return []
  const demo = caseDemos[caseStudy.slug]
  return caseStudy.sections.flatMap((section) => {
    const items = [{ label: section.eyebrow || section.heading, to: `${routePath.value}#${section.anchor}` }]
    if (demo?.afterAnchor === section.anchor) {
      items.push({ label: demo.label, to: `${routePath.value}#${demo.anchor}` })
    }
    return items
  })
})

const groupedNav = computed(() => {
  const { pageItems, utilityItems } = splitSiteNav(navItems.value)
  const seen = new Set(utilityItems.map(item => item.to))
  for (const link of portfolio.value?.homepage.profileLinks || []) {
    if (seen.has(link.href)) continue
    utilityItems.push({ label: link.label, to: link.href })
    seen.add(link.href)
  }
  return { pageItems, utilityItems }
})

const menuOpen = ref(false)
const menuButton = ref<HTMLButtonElement | null>(null)
const menuPanel = ref<HTMLElement | null>(null)
const menuId = 'site-nav-panel'

let previousMenuOverflow = ''
let previousMenuFocus: HTMLElement | null = null

/** The toggle sits in the top bar, outside the panel, but belongs to the same focus loop. */
function focusableMenuElements(): HTMLElement[] {
  if (!menuPanel.value || !menuButton.value) return []
  return [menuButton.value, ...menuPanel.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
}

async function openMenu() {
  previousMenuFocus = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null
  previousMenuOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  menuOpen.value = true
  await nextTick()
  focusableMenuElements()[1]?.focus()
}

function closeMenu(restoreFocus = true) {
  menuOpen.value = false
  if (import.meta.client) document.body.style.overflow = previousMenuOverflow
  if (restoreFocus) {
    nextTick(() => {
      (previousMenuFocus || menuButton.value)?.focus({ preventScroll: true })
      previousMenuFocus = null
    })
  }
}

function toggleMenu() {
  if (menuOpen.value) closeMenu()
  else void openMenu()
}

async function onNavClick(item: NavItem, event: MouseEvent) {
  if (menuOpen.value) closeMenu()
  if (!import.meta.client) return

  const { path, hash } = parseAppLink(item.to)
  const replace = (to: { path: string, hash: string }) => router.replace(to)

  if (path === '/' && !hash) {
    if (routePath.value !== '/') return
    event.preventDefault()
    await scrollHomeToTop({
      currentHash: routeHash.value,
      replace,
    })
    return
  }

  if (hash && path === routePath.value) {
    event.preventDefault()
    await scrollToAnchor(hash, {
      path: routePath.value,
      currentPath: routePath.value,
      currentHash: routeHash.value,
      replace,
    })
  }
}

function onMenuAfterLeave() {
  if (!import.meta.client) return
  document.body.style.overflow = previousMenuOverflow
}

function onKeydown(event: KeyboardEvent) {
  if (!menuOpen.value) return
  if (event.key === 'Escape') closeMenu()
  if (event.key !== 'Tab') return
  const nodes = focusableMenuElements()
  if (!nodes.length) return
  event.preventDefault()
  const index = nodes.indexOf(document.activeElement as HTMLElement)
  const next = event.shiftKey ? (index <= 0 ? nodes.length - 1 : index - 1) : (index + 1) % nodes.length
  nodes[next]?.focus()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onSectionScroll, { passive: true })
  syncSection()
})
onUnmounted(() => {
  if (!import.meta.client) return
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onSectionScroll)
  document.body.style.overflow = previousMenuOverflow
})

/** Scroll spy for the open page's sections. */
const currentSection = ref('')
let sectionTicking = false

function syncSection() {
  const line = window.innerHeight * 0.35
  let current = ''
  for (const section of pageSections.value) {
    const id = parseAppLink(section.to).hash.slice(1)
    const top = document.getElementById(id)?.getBoundingClientRect().top
    if (top !== undefined && top <= line) current = section.to
  }
  currentSection.value = current
}

function onSectionScroll() {
  if (sectionTicking) return
  sectionTicking = true
  requestAnimationFrame(() => {
    syncSection()
    sectionTicking = false
  })
}

watch(routePath, () => {
  currentSection.value = ''
  if (import.meta.client) nextTick(syncSection)
})

function isActive(item: NavItem) {
  return isNavItemActive(item.to, routePath.value, '')
}

function isSectionActive(item: NavItem) {
  return currentSection.value === item.to
}

function ariaCurrent(item: NavItem) {
  return isActive(item) ? 'page' : undefined
}

type Variant = 'overlay' | 'rail'

const linkBase = ['block rounded no-underline', interactiveTransition, linkFocus, 'focus-visible:ring-offset-background']

function itemClass(item: NavItem, variant: Variant) {
  const size = variant === 'overlay'
    ? 'py-2 text-2xl font-semibold tracking-[-0.02em]'
    : 'py-1.5 text-[15px] font-medium'
  return [linkBase, size, isActive(item) ? 'text-console-mint' : 'text-console-soft hover:text-console-text']
}

function sectionClass(item: NavItem, variant: Variant) {
  return [
    linkBase,
    '-ml-px rounded-none border-l pl-3 leading-snug',
    variant === 'overlay' ? 'py-2.5 text-base' : 'py-1.5 text-[13px]',
    isSectionActive(item)
      ? 'border-console-mint text-console-text'
      : 'border-transparent text-console-muted hover:text-console-text',
  ]
}

function utilityClass(variant: Variant) {
  return [linkBase, variant === 'overlay' ? 'py-2.5 text-base' : 'py-1 text-[13px]', 'text-console-muted hover:text-console-text']
}
</script>

<template>
  <!-- Below xl: a slim top bar that never covers the page, plus a full-screen menu. -->
  <div class="fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between border-b border-console-line bg-console-bg px-5 md:px-8 xl:hidden">
    <NuxtLink
      to="/"
      :class="linkFocus"
      class="logo-link inline-flex min-h-11 items-center gap-2.5 rounded text-[15px] font-semibold text-console-text no-underline"
      @click="onNavClick({ label: 'Home', to: '/' }, $event)"
    >
      <img
        src="/brand/daniel-kazansky-96.png"
        alt=""
        width="32"
        height="32"
        class="logo-head size-8 flex-none rounded-full object-cover"
      />
      {{ consoleHero.name }}
    </NuxtLink>
    <button
      ref="menuButton"
      type="button"
      :class="linkFocus"
      class="-mr-3 inline-flex min-h-11 items-center gap-2 rounded px-3 text-[15px] font-medium text-console-text"
      :aria-expanded="menuOpen"
      :aria-controls="menuId"
      @click="toggleMenu"
    >
      <span class="relative block h-3 w-4" aria-hidden="true">
        <span
          class="absolute left-0 top-[2px] h-0.5 w-4 rounded-full bg-console-mint transition-transform duration-300"
          :class="menuOpen ? 'translate-y-[3px] rotate-45' : ''"
        />
        <span
          class="absolute left-0 top-[8px] h-0.5 w-4 rounded-full bg-console-mint transition-transform duration-300"
          :class="menuOpen ? '-translate-y-[3px] -rotate-45' : ''"
        />
      </span>
      {{ menuOpen ? 'Close' : 'Menu' }}
    </button>

    <Teleport to="body">
      <Transition name="nav-menu" @after-leave="onMenuAfterLeave">
        <nav
          v-if="menuOpen"
          :id="menuId"
          ref="menuPanel"
          class="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-console-bg px-5 pb-10 pt-20 font-geist md:px-8 xl:hidden"
          aria-label="Site"
        >
          <ul class="m-0 flex list-none flex-col p-0">
            <li v-for="item in groupedNav.pageItems" :key="item.to">
              <NuxtLink
                :to="item.to"
                :class="itemClass(item, 'overlay')"
                :aria-current="ariaCurrent(item)"
                @click="onNavClick(item, $event)"
              >
                {{ item.label }}
              </NuxtLink>
              <Transition name="sub-menu">
                <div v-if="pageSections.length && ariaCurrent(item) === 'page'" class="sub-menu">
                  <div class="sub-menu-inner">
                    <ul
                      class="mb-3 mt-1 ml-0.5 list-none border-l border-console-rule p-0"
                      aria-label="On this page"
                    >
                      <li v-for="section in pageSections" :key="section.to">
                        <NuxtLink
                          :to="section.to"
                          :class="sectionClass(section, 'overlay')"
                          :aria-current="isSectionActive(section) ? 'location' : undefined"
                          @click="onNavClick(section, $event)"
                        >
                          {{ section.label }}
                        </NuxtLink>
                      </li>
                    </ul>
                  </div>
                </div>
              </Transition>
            </li>
          </ul>
          <div class="mt-6 flex gap-x-6 border-t border-console-rule pt-4">
            <a
              v-for="item in groupedNav.utilityItems"
              :key="item.to"
              :href="item.to"
              v-bind="outboundAttrs(item.to)"
              :class="utilityClass('overlay')"
              @click="closeMenu()"
            >
              {{ item.label }}
            </a>
          </div>
        </nav>
      </Transition>
    </Teleport>
  </div>

  <!-- xl and up: reserved left column -->
  <aside class="hidden xl:sticky xl:top-0 xl:z-40 xl:col-start-1 xl:row-start-1 xl:block xl:h-screen xl:self-start">
    <nav class="flex h-full flex-col overflow-y-auto px-5 py-6" aria-label="Site">
      <NuxtLink
        to="/"
        :class="linkFocus"
        class="logo-link mb-8 flex items-center gap-2.5 whitespace-nowrap rounded text-[15px] font-semibold leading-tight text-console-text no-underline"
        @click="onNavClick({ label: 'Home', to: '/' }, $event)"
      >
        <img
          src="/brand/daniel-kazansky-96.png"
          alt=""
          width="36"
          height="36"
          class="logo-head size-9 flex-none rounded-full object-cover"
        />
        {{ consoleHero.name }}
      </NuxtLink>
      <ul class="m-0 flex list-none flex-col p-0">
        <li v-for="item in groupedNav.pageItems" :key="item.to">
          <NuxtLink
            :to="item.to"
            :class="itemClass(item, 'rail')"
            :aria-current="ariaCurrent(item)"
            @click="onNavClick(item, $event)"
          >
            {{ item.label }}
          </NuxtLink>
          <Transition name="sub-menu">
            <div v-if="pageSections.length && ariaCurrent(item) === 'page'" class="sub-menu">
              <div class="sub-menu-inner">
                <ul
                  class="mb-2 mt-0.5 ml-0.5 list-none border-l border-console-rule p-0"
                  aria-label="On this page"
                >
                  <li v-for="section in pageSections" :key="section.to">
                    <NuxtLink
                      :to="section.to"
                      :class="sectionClass(section, 'rail')"
                      :aria-current="isSectionActive(section) ? 'location' : undefined"
                      @click="onNavClick(section, $event)"
                    >
                      {{ section.label }}
                    </NuxtLink>
                  </li>
                </ul>
              </div>
            </div>
          </Transition>
        </li>
      </ul>
      <div class="mt-auto flex flex-col pt-6">
        <a
          v-for="item in groupedNav.utilityItems"
          :key="item.to"
          :href="item.to"
          v-bind="outboundAttrs(item.to)"
          :class="utilityClass('rail')"
        >
          {{ item.label }}
        </a>
      </div>
    </nav>
  </aside>
</template>

<style scoped>
.nav-menu-enter-active {
  transition: opacity 320ms cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-menu-leave-active {
  transition: opacity 220ms ease-in;
}

.nav-menu-enter-from,
.nav-menu-leave-to {
  opacity: 0;
}

/* Page sections under the current menu item: slide open and shut. */
.sub-menu {
  display: grid;
  grid-template-rows: 1fr;
}

.sub-menu-inner {
  min-height: 0;
}

.sub-menu-enter-active,
.sub-menu-leave-active {
  transition:
    grid-template-rows 280ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 220ms ease;
}

.sub-menu-enter-active .sub-menu-inner,
.sub-menu-leave-active .sub-menu-inner {
  overflow: hidden;
}

.sub-menu-enter-from,
.sub-menu-leave-to {
  grid-template-rows: 0fr;
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .sub-menu-enter-active,
  .sub-menu-leave-active {
    transition: none;
  }
}

/* Logo: an eager "yes, yes!" nod on hover or keyboard focus. */
.logo-link {
  perspective: 240px;
}

.logo-head {
  transform-origin: 50% 85%;
}

.logo-link:hover .logo-head,
.logo-link:focus-visible .logo-head {
  animation: logo-nod 900ms cubic-bezier(0.36, 0, 0.3, 1);
}

@keyframes logo-nod {
  0% { transform: none; }
  12% { transform: translateY(-2px) rotateX(-14deg) rotate(-3deg); }
  28% { transform: translateY(2px) rotateX(28deg) rotate(2deg) scaleY(0.94); }
  42% { transform: translateY(-1px) rotateX(-10deg) rotate(-2deg); }
  58% { transform: translateY(2px) rotateX(24deg) rotate(3deg) scaleY(0.95); }
  72% { transform: translateY(-1px) rotateX(-6deg) rotate(-4deg); }
  86% { transform: rotate(-6deg); }
  100% { transform: none; }
}

@media (prefers-reduced-motion: reduce) {
  .logo-link:hover .logo-head,
  .logo-link:focus-visible .logo-head {
    animation: none;
  }
}
</style>
