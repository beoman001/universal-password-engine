# @universal-password-engine/vue

Accessible Vue 3 composable (`usePasswordEvaluation`) and component (`<UpePasswordField>`) powered by `@universal-password-engine/core`.

- Reuses `@universal-password-engine/core` with zero duplicated logic.
- Zero network calls, zero password storage, sanitized `evaluate` event payload.

## Install

```bash
npm install @universal-password-engine/vue@next
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { UpePasswordField } from '@universal-password-engine/vue';
const password = ref('');
</script>

<template>
  <UpePasswordField v-model="password" policy="SMART" />
</template>
```

Documentation & source: https://github.com/beoman001/universal-password-engine
License: MIT
