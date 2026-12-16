<script setup lang="ts">
import { subbly } from '~/data/console-homepage'

const row = 'flex justify-between gap-2 rounded-lg border border-console-rule px-3 py-[9px]'
</script>

<template>
  <figure class="m-0 flex flex-col gap-2.5">
    <div
      role="img"
      :aria-label="subbly.previewAlt"
      class="overflow-hidden rounded-[14px] border border-console-edge bg-console-panel text-[13px]"
    >
      <div class="flex justify-between gap-3 border-b border-console-edge px-4 py-3">
        <span class="font-semibold">Fern &amp; Kettle Tea Club</span>
        <span class="console-label">Subscription setup</span>
      </div>
      <div class="flex flex-col sm:flex-row">
        <div class="flex gap-3 border-b border-console-edge px-4 py-3.5 text-console-muted sm:w-[34%] sm:flex-none sm:flex-col sm:border-b-0 sm:border-r">
          <span><span class="text-console-mint">✓</span> Product</span>
          <span class="font-semibold text-console-text">2 · Billing plan</span>
          <span>3 · Review</span>
        </div>
        <div class="flex min-w-0 flex-1 flex-col gap-2.5 px-4 pb-4 pt-3.5">
          <div class="text-[15px] font-semibold">
            Billing plan
          </div>
          <div :class="row">
            <span class="text-console-muted">Product</span><span>Monthly tea box</span>
          </div>
          <div :class="row">
            <span class="text-console-muted">Renews</span><span>Every month</span>
          </div>
          <div class="flex items-center gap-2.5 rounded-[12px_12px_3px_12px] bg-console-mint-deep px-3 py-2.5 text-console-mint-pale">
            <span aria-hidden="true" class="size-2 flex-none rounded-full bg-console-mint" />
            Need help setting up a subscription?
          </div>
        </div>
      </div>
    </div>
    <figcaption class="console-label">
      {{ subbly.caption }}
    </figcaption>
  </figure>
</template>
