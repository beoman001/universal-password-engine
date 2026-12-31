<script setup lang="ts">
import { ref } from 'vue';
import { UpePasswordField, type EvaluationResult } from '@universal-password-engine/vue';

const password = ref('');
const isValid = ref(false);

function handleEvaluate(result: EvaluationResult) {
  isValid.value = result.valid;
}

function handleSubmit() {
  if (!isValid.value) return;
  // Submit over HTTPS to your backend for independent validation and Argon2id/scrypt/bcrypt hashing.
}
</script>

<template>
  <form method="post" @submit.prevent="handleSubmit">
    <UpePasswordField
      v-model="password"
      :policy="{ preset: 'SMART', minLength: 12 }"
      label="Create account password"
      @evaluate="handleEvaluate"
    />
    <button type="submit" :disabled="!isValid">Create Account</button>
  </form>
</template>
