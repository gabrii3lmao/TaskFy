<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation } from '@tanstack/vue-query'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import axios from 'axios'

interface LoginPayload {
  email: string
  password: string
}

interface ApiErrorResponse {
  message?: string
}

const emit = defineEmits<{ 'switch-to-register': [] }>()

const authStore = useAuthStore()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const showPassword = ref(false)

const loginMutation = useMutation({
  mutationFn: ({ email: loginEmail, password: loginPassword }: LoginPayload) =>
    authStore.login(loginEmail, loginPassword),
})

const isPending = computed(() => loginMutation.isPending.value)

const handleLogin = async () => {
  errorMessage.value = ''

  if (!email.value || !password.value) {
    errorMessage.value = 'Por favor, preencha todos os campos.'
    return
  }

  try {
    await loginMutation.mutateAsync({ email: email.value, password: password.value })
    router.push({ name: 'Dashboard' })
  } catch (error: unknown) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      errorMessage.value = error.response?.data?.message || 'E-mail ou senha inválidos.'
    } else {
      errorMessage.value = 'Erro ao fazer login. Verifique suas credenciais.'
    }
  }
}
</script>

<template>
  <div>
    <header class="mb-8">
      <h1 class="text-3xl font-bold tracking-tight text-foreground">Entrar no Taskfy</h1>
      <p class="mt-2 text-base text-muted">Use suas credenciais para acessar sua conta.</p>
    </header>

    <form class="space-y-5" novalidate @submit.prevent="handleLogin">
      <div
        v-if="errorMessage"
        class="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/10 p-3"
        role="alert"
        aria-live="polite"
      >
        <i class="pi pi-exclamation-triangle mt-0.5 shrink-0 text-base text-danger"></i>
        <p class="text-sm font-medium leading-relaxed text-danger">{{ errorMessage }}</p>
      </div>

      <div>
        <label for="login-email" class="mb-1.5 block text-base font-medium text-foreground">
          E-mail
        </label>
        <div class="relative">
          <i class="pi pi-envelope absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted"></i>
          <input
            id="login-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            required
            placeholder="seu@email.com"
            class="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-base text-foreground transition-all placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <div>
        <label for="login-password" class="mb-1.5 block text-base font-medium text-foreground">
          Senha
        </label>
        <div class="relative">
          <i class="pi pi-lock absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted"></i>
          <input
            id="login-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            name="password"
            autocomplete="current-password"
            required
            placeholder="Sua senha"
            class="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-10 text-base text-foreground transition-all placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <button
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
            :aria-label="showPassword ? 'Ocultar senha' : 'Mostrar senha'"
            :aria-pressed="showPassword"
            @click="showPassword = !showPassword"
          >
            <i :class="showPassword ? 'pi pi-eye-slash' : 'pi pi-eye'" class="text-base"></i>
          </button>
        </div>
        <div class="mt-2 text-right">
          <a href="#" class="text-sm font-medium text-primary hover:underline">
            Esqueci minha senha
          </a>
        </div>
      </div>

      <button
        type="submit"
        :disabled="isPending"
        class="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <i v-if="isPending" class="pi pi-spinner animate-spin"></i>
        <span>{{ isPending ? 'Entrando...' : 'Entrar' }}</span>
      </button>
    </form>

    <p class="mt-8 text-center text-base text-muted">
      Não tem uma conta?
      <button
        type="button"
        class="font-semibold text-primary hover:underline"
        @click="emit('switch-to-register')"
      >
        Cadastre-se
      </button>
    </p>
  </div>
</template>
