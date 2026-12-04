<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMutation } from '@tanstack/vue-query'
import { api } from '@/services/api'
import axios from 'axios'

interface RegisterPayload {
  name: string
  email: string
  password: string
}

interface ApiErrorResponse {
  message?: string
}

const emit = defineEmits<{ registered: []; 'switch-to-login': [] }>()

const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')
const successMessage = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const registerMutation = useMutation({
  mutationFn: (payload: RegisterPayload) => api.post('/auth/register', payload),
})

const isPending = computed(() => registerMutation.isPending.value)

const handleRegister = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!name.value || !email.value || !password.value || !confirmPassword.value) {
    errorMessage.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  if (password.value.length < 8) {
    errorMessage.value = 'A senha deve ter no mínimo 8 caracteres.'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'As senhas não coincidem.'
    return
  }

  try {
    await registerMutation.mutateAsync({
      name: name.value,
      email: email.value,
      password: password.value,
    })

    successMessage.value = 'Conta criada com sucesso! Redirecionando...'
    name.value = ''
    email.value = ''
    password.value = ''
    confirmPassword.value = ''

    setTimeout(() => {
      emit('registered')
    }, 1500)
  } catch (error: unknown) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      errorMessage.value =
        error.response?.data?.message || 'Erro ao criar conta. O e-mail pode já estar em uso.'
    } else {
      errorMessage.value = 'Erro ao criar conta. O e-mail pode já estar em uso.'
    }
  }
}
</script>

<template>
  <div>
    <header class="mb-8">
      <h1 class="text-3xl font-bold tracking-tight text-foreground">Criar conta</h1>
      <p class="mt-2 text-base text-muted">Preencha seus dados para começar a organizar seu trabalho.</p>
    </header>

    <form class="space-y-5" novalidate @submit.prevent="handleRegister">
      <div
        v-if="errorMessage"
        class="flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/10 p-3"
        role="alert"
        aria-live="polite"
      >
        <i class="pi pi-exclamation-triangle mt-0.5 shrink-0 text-base text-danger"></i>
        <p class="text-sm font-medium leading-relaxed text-danger">{{ errorMessage }}</p>
      </div>

      <div
        v-if="successMessage"
        class="flex items-start gap-2 rounded-lg border border-success/20 bg-success/10 p-3"
        role="status"
        aria-live="polite"
      >
        <i class="pi pi-check-circle mt-0.5 shrink-0 text-base text-success"></i>
        <p class="text-sm font-medium leading-relaxed text-success">{{ successMessage }}</p>
      </div>

      <div>
        <label for="register-name" class="mb-1.5 block text-base font-medium text-foreground">
          Nome completo
        </label>
        <div class="relative">
          <i class="pi pi-user absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted"></i>
          <input
            id="register-name"
            v-model="name"
            type="text"
            name="name"
            autocomplete="name"
            required
            placeholder="Ex: Juliana Almeida"
            class="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-base text-foreground transition-all placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <div>
        <label for="register-email" class="mb-1.5 block text-base font-medium text-foreground">
          E-mail
        </label>
        <div class="relative">
          <i class="pi pi-envelope absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted"></i>
          <input
            id="register-email"
            v-model="email"
            type="email"
            name="email"
            autocomplete="email"
            required
            placeholder="email@exemplo.com"
            class="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-3 text-base text-foreground transition-all placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      <div>
        <label for="register-password" class="mb-1.5 block text-base font-medium text-foreground">
          Senha
        </label>
        <div class="relative">
          <i class="pi pi-lock absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted"></i>
          <input
            id="register-password"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            name="password"
            autocomplete="new-password"
            required
            placeholder="Mínimo de 8 caracteres"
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
        <p class="mt-1.5 text-sm text-muted">A senha deve ter no mínimo 8 caracteres.</p>
      </div>

      <div>
        <label for="register-confirm-password" class="mb-1.5 block text-base font-medium text-foreground">
          Confirmação de senha
        </label>
        <div class="relative">
          <i class="pi pi-lock absolute left-3 top-1/2 -translate-y-1/2 text-base text-muted"></i>
          <input
            id="register-confirm-password"
            v-model="confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            name="confirmPassword"
            autocomplete="new-password"
            required
            placeholder="Repita sua senha"
            class="w-full rounded-lg border border-border bg-background py-2.5 pl-9 pr-10 text-base text-foreground transition-all placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
          <button
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-foreground"
            :aria-label="showConfirmPassword ? 'Ocultar confirmação de senha' : 'Mostrar confirmação de senha'"
            :aria-pressed="showConfirmPassword"
            @click="showConfirmPassword = !showConfirmPassword"
          >
            <i :class="showConfirmPassword ? 'pi pi-eye-slash' : 'pi pi-eye'" class="text-base"></i>
          </button>
        </div>
      </div>

      <button
        type="submit"
        :disabled="isPending"
        class="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <i v-if="isPending" class="pi pi-spinner animate-spin"></i>
        <span>{{ isPending ? 'Criando conta...' : 'Cadastrar' }}</span>
      </button>
    </form>

    <p class="mt-8 text-center text-base text-muted">
      Já tem uma conta?
      <button
        type="button"
        class="font-semibold text-primary hover:underline"
        @click="emit('switch-to-login')"
      >
        Entrar
      </button>
    </p>
  </div>
</template>
