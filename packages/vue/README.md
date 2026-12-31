# @beoman001/vue

Accessible Vue 3 composable (`usePasswordEvaluation`) and component (`<UpePasswordField>`) powered by `@beoman001/core`.

- Reuses `@beoman001/core` with zero duplicated logic.
- Zero network calls, zero password storage, sanitized `evaluate` event payload.

## Install

```bash
npm install @beoman001/vue@next
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { UpePasswordField } from '@beoman001/vue';
const password = ref('');
</script>

<template>
  <UpePasswordField v-model="password" policy="SMART" />
</template>
```

Documentation & source: https://github.com/beoman001/universal-password-engine
License: MIT
