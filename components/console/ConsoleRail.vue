<script setup lang="ts">
/** Section with the Console left rail: a numbered mono label beside the content. */
withDefaults(defineProps<{
  label: string
  num?: string
  sectionId?: string
  railClass?: string
  contentClass?: string
  as?: 'section' | 'article' | 'div'
}>(), {
  num: undefined,
  sectionId: undefined,
  railClass: undefined,
  contentClass: undefined,
  as: 'section',
})
</script>

<template>
  <component :is="as" :id="sectionId" class="flex flex-wrap border-t border-console-line">
    <div class="box-border w-full px-5 pt-11 md:w-[200px] md:flex-none md:px-8" :class="railClass ?? 'md:pt-14'">
      <slot name="rail">
        <p class="console-label m-0">
          <template v-if="num">
            <span class="text-console-mint">{{ num }}</span> /
          </template>{{ label }}
        </p>
      </slot>
    </div>
    <div class="box-border min-w-0 flex-[999_1_560px] md:border-l md:border-console-line" :class="contentClass">
      <slot />
    </div>
  </component>
</template>
