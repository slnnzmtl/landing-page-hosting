<script setup lang="ts">
import { computed } from 'vue'
import type { FirstRunPictureName } from '../data/types'

/** Schematic drawings of the converter's first start, not copies of Apple's windows. */
const props = defineProps<{ name: FirstRunPictureName }>()

const APP = 'Simple Rekordbox Converter'

/** Shared look of the line icons. */
const LINE = {
  'viewBox': '0 0 24 24',
  'fill': 'none',
  'stroke': 'currentColor',
  'stroke-width': 1.6,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
} as const

const ALT: Record<FirstRunPictureName, string> = {
  'install': 'The zip file in Downloads becomes the app in Applications.',
  'warning-done': 'A macOS warning with two buttons. Choose Done, not Move to Trash.',
  'warning-cancel': 'A macOS warning with two buttons. Choose Cancel, not Move to Trash.',
  'open-anyway': 'System Settings, Privacy & Security: the Security section names the app beside an Open Anyway button.',
  'control-click': 'The menu that opens when you Control-click the app, with Open in it.',
  'first-start': 'The box for anonymous usage statistics starts ticked. With access to Documents the app saves to rekordbox-converter in Documents, without it to rekordbox-converter in your home folder.',
}

const closeButton = computed(() => (props.name === 'warning-done' ? 'Done' : 'Cancel'))
</script>

<template>
  <!-- A name from the CMS that has no drawing shows nothing. -->
  <div
    v-if="ALT[name]"
    role="img"
    :aria-label="ALT[name]"
    class="box-border flex min-w-0 max-w-[440px] flex-[1_1_320px] flex-col gap-3 rounded-xl border border-console-edge bg-console-panel p-4 text-[13px] leading-normal text-console-muted"
  >
    <template v-if="name === 'install'">
      <div class="flex items-center gap-3">
        <svg
          v-bind="LINE"
          viewBox="0 0 36 36"
          stroke-width="1.5"
          class="size-9 flex-none"
        >
          <path d="M9 4h12l6 6v22H9z" />
          <path d="M21 4v6h6M17 14v2M17 19v2M17 24v2" />
        </svg>
        <div class="min-w-0">
          <div class="break-words font-geist-mono text-[12.5px] text-console-text">
            Simple-Rekordbox-Converter-macos-universal2.zip
          </div>
          <div>Downloads</div>
        </div>
      </div>
      <div class="flex items-center gap-3 pl-2">
        <svg v-bind="LINE" class="size-5 flex-none text-console-mint">
          <path d="M12 4v15M6 13l6 6 6-6" />
        </svg>
        <span>Open it, then move the app</span>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex size-9 flex-none items-center justify-center rounded-[9px] bg-console-mint-deep text-console-mint">
          <svg v-bind="LINE" class="size-5">
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="2.5" />
          </svg>
        </div>
        <div>
          <div class="text-sm font-medium text-console-text">
            {{ APP }}
          </div>
          <div>Applications</div>
        </div>
      </div>
    </template>

    <template v-else-if="name === 'warning-done' || name === 'warning-cancel'">
      <div class="flex flex-col gap-2.5 rounded-[10px] border border-console-rule bg-console-raised p-4">
        <div class="flex items-center gap-2.5">
          <svg v-bind="LINE" class="size-[22px] flex-none text-amber-400">
            <path d="M12 4l9 16H3z" />
            <path d="M12 10v4M12 17v.5" />
          </svg>
          <span class="text-sm font-semibold text-console-text">{{ APP }}</span>
        </div>
        <div class="h-1.5 w-[92%] rounded-full bg-console-bubble" />
        <div class="h-1.5 w-[64%] rounded-full bg-console-bubble" />
        <div class="mt-1.5 flex flex-wrap gap-2">
          <span class="rounded-lg border border-console-rule px-3 py-1.5">Move to Trash</span>
          <span class="rounded-lg border border-console-mint px-3 py-1.5 font-semibold text-console-text">{{ closeButton }}</span>
        </div>
      </div>
      <div>Choose {{ closeButton }}, not Move to Trash.</div>
    </template>

    <template v-else-if="name === 'open-anyway'">
      <div class="font-geist-mono text-xs">
        System Settings › Privacy &amp; Security › Security
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-console-rule bg-console-raised p-3.5">
        <div class="flex min-w-0 flex-[1_1_140px] flex-col gap-2">
          <span class="text-sm font-medium text-console-text">{{ APP }}</span>
          <div class="h-1.5 w-4/5 rounded-full bg-console-bubble" />
        </div>
        <span class="rounded-lg bg-console-mint px-3.5 py-[7px] font-semibold text-console-mint-ink">Open Anyway</span>
      </div>
      <div class="flex flex-wrap gap-x-5 gap-y-1.5">
        <span class="inline-flex items-center gap-1.5">
          <svg v-bind="LINE" stroke-width="1.8" class="size-[15px] flex-none">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M12 7.5V12l3 2" />
          </svg>
          There for about an hour
        </span>
        <span class="inline-flex items-center gap-1.5">
          <svg v-bind="LINE" stroke-width="1.8" class="size-[15px] flex-none">
            <rect
              x="5"
              y="11"
              width="14"
              height="9"
              rx="2"
            />
            <path d="M8 11V8a4 4 0 018 0v3" />
          </svg>
          Asks for your Mac password
        </span>
      </div>
    </template>

    <template v-else-if="name === 'control-click'">
      <div class="font-geist-mono text-xs">
        Control-click the app
      </div>
      <div class="flex max-w-60 flex-col gap-1 rounded-[10px] border border-console-rule bg-console-raised p-1.5">
        <span class="rounded-md bg-console-mint-deep px-2.5 py-1.5 text-sm font-medium text-console-mint-pale">Open</span>
        <div class="mx-2.5 my-[9px] h-1.5 w-[70%] rounded-full bg-console-bubble" />
        <div class="mx-2.5 my-[9px] h-1.5 w-[52%] rounded-full bg-console-bubble" />
      </div>
      <div>Then click Open again in the warning.</div>
    </template>

    <template v-else>
      <div class="flex items-start gap-2.5">
        <div class="mt-0.5 flex size-[18px] flex-none items-center justify-center rounded-[5px] bg-console-mint text-console-mint-ink">
          <svg v-bind="LINE" stroke-width="3.5" class="size-3">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <span class="text-sm text-console-text">Help improve the app by sending anonymous usage statistics.</span>
      </div>
      <div class="h-px bg-console-edge" />
      <div class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
        <span>Documents allowed</span>
        <span class="break-words font-geist-mono text-[12.5px] text-console-text">~/Documents/rekordbox-converter</span>
        <span>Documents declined</span>
        <span class="break-words font-geist-mono text-[12.5px] text-console-text">~/rekordbox-converter</span>
      </div>
    </template>
  </div>
</template>
