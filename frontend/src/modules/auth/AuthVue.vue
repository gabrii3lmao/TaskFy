<script setup lang="ts">
import { ref } from 'vue'
import LoginForm from './components/LoginForm.vue'
import RegisterForm from './components/RegisterForm.vue'

const activeTab = ref<'login' | 'register'>('login')
</script>

<template>
  <div class="grid min-h-screen bg-background lg:grid-cols-2">
    <aside
      class="relative hidden items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-12 lg:flex xl:p-16"
    >
      <div class="absolute -top-32 -right-32 h-72 w-72 rounded-full bg-primary/10 blur-3xl"></div>
      <div class="absolute -bottom-32 -left-32 h-72 w-72 rounded-full bg-secondary/10 blur-3xl"></div>

      <div class="relative z-10 text-center">
        <img
          src="/taskfy_azul.svg"
          alt="TaskFy"
          class="mx-auto h-32 w-32 select-none"
          draggable="false"
        />
        <p class="mt-8 text-4xl font-bold tracking-tight text-foreground">TaskFy</p>
        <p class="mx-auto mt-3 max-w-xs text-base leading-relaxed text-muted">
          Organize seu trabalho com clareza e simplicidade.
        </p>
      </div>
    </aside>

    <main
      class="flex items-center justify-center bg-surface px-4 py-10 sm:px-6 lg:border-l lg:border-border lg:px-8"
    >
      <div class="w-full max-w-[420px]">
        <div class="mb-8 flex justify-center lg:hidden">
          <img
            src="/taskfy_azul.svg"
            alt="TaskFy"
            class="h-20 w-20 select-none"
            draggable="false"
          />
        </div>

        <LoginForm v-if="activeTab === 'login'" @switch-to-register="activeTab = 'register'" />
        <RegisterForm
          v-else
          @registered="activeTab = 'login'"
          @switch-to-login="activeTab = 'login'"
        />
      </div>
    </main>
  </div>
</template>
