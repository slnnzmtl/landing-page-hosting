<script setup lang="ts">
import { upwork } from '~/data/console-homepage'
</script>

<template>
  <figure class="m-0 flex flex-col gap-2.5">
    <div
      role="img"
      :aria-label="upwork.previewAlt"
      class="overflow-hidden rounded-[14px] border border-console-edge bg-console-panel text-[13px]"
    >
      <div class="flex items-center gap-3 border-b border-console-edge px-4 py-3.5">
        <span aria-hidden="true" class="inline-flex size-9 items-center justify-center rounded-full bg-console-chip font-semibold">ML</span>
        <div>
          <div class="text-[15px] font-semibold">
            Maya Lindqvist
          </div>
          <div class="text-console-muted">
            CRM consultant · fictional profile
          </div>
        </div>
      </div>
      <div class="flex flex-col gap-2.5 px-4 py-3.5">
        <div class="console-label">
          Certifications
        </div>
        <div class="flex items-center justify-between gap-3 rounded-lg border border-console-rule px-3 py-2.5">
          <span>Administrator certification</span>
          <span class="whitespace-nowrap font-semibold text-console-mint">✓ Verified</span>
        </div>
        <div class="flex items-center justify-between gap-3 rounded-lg border border-dashed border-console-mint px-3 py-2.5">
          <span>
            <span class="block">Developer certification</span>
            <span class="text-console-muted">Eligible to claim</span>
          </span>
          <span class="whitespace-nowrap rounded-lg bg-console-mint px-3.5 py-[7px] font-semibold text-console-mint-ink">Claim credential</span>
        </div>
      </div>
    </div>
    <figcaption class="console-label">
      {{ upwork.caption }}
    </figcaption>
  </figure>
</template>
