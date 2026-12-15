<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { opensInNewTab } from '~/data/homepage'
import { useHomepageUi } from '~/composables/useHomepageUi'
import { isNavItemActive, parseAppLink, splitSiteNav } from '~/utils/app-link'
import { activeSection, scrollHomeToTop, scrollToAnchor } from '~/utils/silent-hash'
import CaseMobileNav from '~/domains/cases/components/CaseMobileNav.vue'

const router = useRouter()
const { interactiveTransition, linkFocus, outboundAttrs } = useHomepageUi()
const { data: portfolio } = await usePortfolio()

const routePath = computed(() => router.currentRoute.value.path)
const routeHash = computed(() => router.currentRoute.value.hash)
const isCaseRoute = computed(() => routePath.value.startsWith('/projects/'))
const currentCase = computed(() => {
  const slug = routePath.value.replace(/^\/projects\//, '').split('/')[0]
  return portfolio.value?.cases.find(item => item.slug === slug)
})

watch(routePath, () => {
  closeMenu()
  burgerHiddenByScroll.value = false
  if (import.meta.client) lastScrollY = window.scrollY
})

type NavItem = { label: string, to: string }

const navItems = computed(() =>
  (portfolio.value?.homepage.navItems || []).map(item => ({
    label: item.label,
    to: item.href,
  })),
)
/** Homepage sections, listed right after Home so the sidebar is the only menu. */
const homeSections: NavItem[] = [
  { label: 'Work', to: '/#work' },
  { label: 'Services', to: '/#services' },
  { label: 'Tools', to: '/#tools' },
]

const groupedNav = computed(() => {
  const { pageItems: cmsPageItems, utilityItems } = splitSiteNav(navItems.value)
  const pageItems = [...cmsPageItems]
  const homeIndex = pageItems.findIndex(item => item.to === '/')
  pageItems.splice(homeIndex + 1, 0, ...homeSections.filter(section => !pageItems.some(item => item.to === section.to)))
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
const burgerHiddenByScroll = ref(false)
const burgerRevealed = computed(() => menuOpen.value || !burgerHiddenByScroll.value)
const menuId = 'site-nav-panel'
const hideOnScrollDelta = 8
const revealNearTopPx = 24

let lastScrollY = 0
let scrollTicking = false
let previousMenuOverflow = ''
let previousMenuFocus: HTMLElement | null = null

function focusableMenuElements(): HTMLElement[] {
  if (!menuPanel.value) return []
  return [...menuPanel.value.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
}

function syncBurgerVisibility() {
  if (!import.meta.client) return
  const y = window.scrollY
  const delta = y - lastScrollY
  lastScrollY = y

  if (y <= revealNearTopPx) {
    burgerHiddenByScroll.value = false
    return
  }

  if (delta > hideOnScrollDelta) burgerHiddenByScroll.value = true
  else if (delta < -hideOnScrollDelta) burgerHiddenByScroll.value = false
}

function onScroll() {
  if (scrollTicking) return
  scrollTicking = true
  requestAnimationFrame(() => {
    syncBurgerVisibility()
    scrollTicking = false
  })
}

async function openMenu() {
  previousMenuFocus = document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null
  previousMenuOverflow = document.body.style.overflow
  document.body.style.overflow = 'hidden'
  menuOpen.value = true
  await nextTick()
  focusableMenuElements()[0]?.focus()
}

function closeMenu(restoreFocus = true) {
  menuOpen.value = false
  if (import.meta.client) document.body.style.overflow = previousMenuOverflow
  if (restoreFocus) {
    nextTick(() => {
      (previousMenuFocus || menuButton.value)?.focus()
      previousMenuFocus = null
    })
  }
}

function toggleMenu() {
  if (menuOpen.value) closeMenu()
  else void openMenu()
}

async function onNavClick(item: NavItem, event: MouseEvent) {
  closeMenu()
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
      path,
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
  const first = nodes[0]!
  const last = nodes[nodes.length - 1]!
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}

onMounted(() => {
  lastScrollY = window.scrollY
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('scroll', onSectionScroll, { passive: true })
  syncHomeSection()
})
onUnmounted(() => {
  if (!import.meta.client) return
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('scroll', onSectionScroll)
  document.body.style.overflow = previousMenuOverflow
})

/** Homepage scroll spy for Work, Services and Tools. Contact keeps its own spy. */
const homeSection = ref('')
let sectionTicking = false

function syncHomeSection() {
  if (routePath.value !== '/') {
    homeSection.value = ''
    return
  }
  const line = window.innerHeight * 0.35
  let current = ''
  for (const section of homeSections) {
    const id = parseAppLink(section.to).hash.slice(1)
    const top = document.getElementById(id)?.getBoundingClientRect().top
    if (top !== undefined && top <= line) current = `#${id}`
  }
  homeSection.value = current
}

function onSectionScroll() {
  if (sectionTicking) return
  sectionTicking = true
  requestAnimationFrame(() => {
    syncHomeSection()
    sectionTicking = false
  })
}

watch(routePath, () => {
  if (import.meta.client) nextTick(syncHomeSection)
})

const sidebarLinkFocus = [linkFocus, 'focus-visible:ring-offset-background'].join(' ')

function isActive(item: NavItem) {
  if (opensInNewTab(item.to)) return false
  // Homepage Contact/Work use scroll-spy highlight; other routes use the URL.
  if (routePath.value === '/') {
    const hash = activeSection.value || homeSection.value
    if (item.to === '/') return !hash
    return isNavItemActive(item.to, '/', hash)
  }
  return isNavItemActive(item.to, routePath.value, routeHash.value)
}

function linkClass(item: NavItem, variant: 'overlay' | 'rail') {
  const active = isActive(item)
  if (variant === 'overlay') {
    return [
      'rounded-xl px-3 py-2 text-lg font-medium',
      interactiveTransition,
      sidebarLinkFocus,
      active ? 'text-foreground' : 'text-white/70 hover:text-foreground',
    ]
  }
  return [
    'relative px-0 py-1.5 text-sm font-medium tracking-wide',
    interactiveTransition,
    sidebarLinkFocus,
    active
      ? 'text-foreground before:absolute before:-left-3 before:top-1/2 before:h-3.5 before:w-px before:-translate-y-1/2 before:bg-foreground'
      : 'text-foreground/75 hover:text-foreground',
  ]
}
</script>

<template>
  <!-- Mobile and tablet: burger + overlay panel (contents: do not occupy a grid track) -->
  <div
    v-if="isCaseRoute && currentCase"
    class="w-full xl:hidden"
  >
    <CaseMobileNav :sections="currentCase.sections" />
  </div>
  <div
    v-else
    class="contents xl:hidden"
  >
    <button
      ref="menuButton"
      type="button"
      class="fixed bottom-8 left-1/2 z-50 inline-flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border border-border/60 bg-card text-foreground shadow-lg backdrop-blur-sm transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      :class="[
        sidebarLinkFocus,
        burgerRevealed ? '' : 'translate-y-24 opacity-0 pointer-events-none',
      ]"
      :aria-expanded="menuOpen"
      :aria-controls="menuId"
      :aria-hidden="burgerRevealed ? undefined : 'true'"
      :tabindex="burgerRevealed ? undefined : -1"
      :aria-label="menuOpen ? 'Close site navigation' : 'Open site navigation'"
      @click="toggleMenu"
    >
      <span
        class="relative block h-5 w-5"
        aria-hidden="true"
      >
        <span
          class="absolute left-0.5 top-[5px] h-0.5 w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :class="menuOpen ? 'translate-y-[5px] rotate-45' : ''"
        />
        <span
          class="absolute left-0.5 top-[9.5px] h-0.5 w-4 rounded-full bg-current transition-opacity duration-200"
          :class="menuOpen ? 'opacity-0' : ''"
        />
        <span
          class="absolute left-0.5 top-[14px] h-0.5 w-4 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          :class="menuOpen ? '-translate-y-[5px] -rotate-45' : ''"
        />
      </span>
    </button>

    <Teleport to="body">
      <Transition
        name="nav-menu"
        @after-leave="onMenuAfterLeave"
      >
        <nav
          v-if="menuOpen"
          :id="menuId"
          ref="menuPanel"
          class="fixed inset-0 z-40 flex flex-col items-center justify-center gap-2 bg-black/50 px-6 backdrop-blur-xl xl:hidden"
          aria-label="Site"
        >
          <template
            v-for="item in groupedNav.pageItems"
            :key="item.to"
          >
            <NuxtLink
              :to="item.to"
              class="w-full max-w-xs text-right"
              :class="linkClass(item, 'overlay')"
              :aria-current="isActive(item) ? 'page' : undefined"
              @click="onNavClick(item, $event)"
            >
              {{ item.label }}
            </NuxtLink>
          </template>
          <template v-if="groupedNav.utilityItems.length">
            <div
              class="my-4 h-px w-full max-w-xs bg-white/15"
              aria-hidden="true"
            />
            <a
              v-for="item in groupedNav.utilityItems"
              :key="item.to"
              :href="item.to"
              v-bind="outboundAttrs(item.to)"
              class="w-full max-w-xs text-right"
              :class="linkClass(item, 'overlay')"
              @click="closeMenu"
            >
              {{ item.label }}
            </a>
          </template>
        </nav>
      </Transition>
    </Teleport>
  </div>

  <!-- Desktop: reserved left column at xl -->
  <aside
    class="hidden bg-transparent xl:sticky xl:top-0 xl:z-40 xl:col-start-1 xl:row-start-1 xl:block xl:h-screen xl:self-start"
    aria-label="Site navigation"
  >
    <nav
      class="flex h-full flex-col px-5 py-8"
      aria-label="Site"
    >
      <div class="flex flex-col">
        <NuxtLink
          v-for="item in groupedNav.pageItems"
          :key="item.to"
          :to="item.to"
          :class="linkClass(item, 'rail')"
          :aria-current="isActive(item) ? 'page' : undefined"
          @click="onNavClick(item, $event)"
        >
          {{ item.label }}
        </NuxtLink>
      </div>
      <div
        v-if="groupedNav.utilityItems.length"
        class="mt-auto flex flex-col"
      >
        <a
          v-for="item in groupedNav.utilityItems"
          :key="item.to"
          :href="item.to"
          v-bind="outboundAttrs(item.to)"
          :class="linkClass(item, 'rail')"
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
</style>
