<script setup lang="ts">
import type { ExperienceRole } from '~/data/experience'

defineProps<{
  roles: ExperienceRole[]
}>()
</script>

<template>
  <ol class="m-0 list-none p-0">
    <li
      v-for="role in roles"
      :id="role.id"
      :key="role.id"
    >
      <ExperienceRoleCard :role="role" />
    </li>
  </ol>
</template>
