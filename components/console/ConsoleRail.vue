<script setup lang="ts">
/** Section with the Console left rail: a numbered mono label beside the content. */
withDefaults(defineProps<{
  label: string
  num?: string
  sectionId?: string
  railClass?: string
  contentClass?: string
  /** Put the label above full-width content instead of beside it. */
  stacked?: boolean
  as?: 'section' | 'article' | 'div'
}>(), {
  num: undefined,
  sectionId: undefined,
  railClass: undefined,
  contentClass: undefined,
  stacked: false,
  as: 'section',
})
</script>

<template>
  <component :is="as" :id="sectionId" class="flex flex-wrap">
    <div
      class="box-border w-full px-5 pt-11 md:px-8"
      :class="[stacked ? '' : 'md:w-[200px] md:flex-none', railClass ?? 'md:pt-14']"
    >
      <slot name="rail">
        <p class="console-label m-0">
          <template v-if="num">
            <span class="text-console-mint">{{ num }}</span> /
          </template>{{ label }}
        </p>
      </slot>
    </div>
    <div class="box-border min-w-0" :class="[stacked ? 'w-full' : 'flex-[999_1_560px]', contentClass]">
      <slot />
    </div>
  </component>
</template>
