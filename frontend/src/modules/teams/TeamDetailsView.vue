<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTeamDetails } from '@/composables/useTeams'
import type { TeamMember, TeamRole } from '@/services/teamService'

const route = useRoute()
const router = useRouter()
const teamId = route.params.teamId as string

const {
  team,
  isLoading,
  isError,
  error,
  refetch,
  removeMember,
  isRemovingMember,
  deletingUserId,
  deleteTeam,
  isDeletingTeam,
  actionError,
  actionSuccess,
  clearFeedback,
} = useTeamDetails(teamId)

const canManage = computed(
  () => team.value?.requesterRole === 'admin' || team.value?.requesterRole === 'supervisor',
)
const isAdmin = computed(() => team.value?.requesterRole === 'admin')
const adminCount = computed(
  () => team.value?.members.filter((member) => member.role === 'admin').length ?? 0,
)

const translateRole = (role: TeamRole) => {
  const map: Record<TeamRole, string> = {
    admin: 'Administrador',
    supervisor: 'Supervisor',
    member: 'Membro',
  }
  return map[role]
}

const getRoleBadgeClass = (role: TeamRole) => {
  switch (role) {
    case 'admin':
      return 'bg-danger/10 text-danger border-danger/20'
    case 'supervisor':
      return 'bg-primary/10 text-primary border-primary/20'
    default:
      return 'bg-background text-muted border-border'
  }
}

const isLastAdmin = (member: TeamMember) =>
  member.role === 'admin' && adminCount.value <= 1

const canRemoveMember = (member: TeamMember) => canManage.value && !isLastAdmin(member)

const getMemberRemovalTitle = (member: TeamMember) => {
  if (!canManage.value) return 'Apenas administradores e supervisores podem remover membros.'
  if (isLastAdmin(member)) {
    return 'Não é possível remover o único administrador da equipe. Promova outro membro ou exclua a equipe.'
  }
  return 'Remover membro'
}

const formatDate = (dateString: string) => {
  if (!dateString) return ''
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(new Date(dateString))
}

const queryErrorMessage = computed(() => {
  const axiosError = error.value as unknown as { response?: { data?: { message?: string } } }
  return axiosError?.response?.data?.message || 'Não foi possível carregar os detalhes da equipe.'
})

const handleRemoveMember = async (member: TeamMember) => {
  if (!canRemoveMember(member)) return

  const confirmed = confirm(
    `Tem certeza que deseja remover ${member.name} da equipe "${team.value?.name}"?`,
  )
  if (!confirmed) return

  try {
    await removeMember(member.userId)
  } catch {
    // O erro já é exposto em `actionError` pelo onError da mutation.
  }
}

const handleDeleteTeam = async () => {
  if (!isAdmin.value) return

  const confirmed = confirm(
    `Tem certeza que deseja excluir a equipe "${team.value?.name}"? Todos os vínculos de membros serão removidos permanentemente.`,
  )
  if (!confirmed) return

  try {
    await deleteTeam()
    router.push({ name: 'Teams' })
  } catch {
    // O erro já é exposto em `actionError` pelo onError da mutation.
  }
}
</script>

<template>
  <div class="space-y-6">
    <button
      @click="router.push({ name: 'Teams' })"
      class="text-sm text-muted hover:text-primary flex items-center gap-2 transition-colors w-fit"
    >
      <i class="pi pi-arrow-left text-[10px]"></i>
      Voltar para Equipes
    </button>

    <div
      v-if="isError"
      class="p-4 bg-danger/10 border border-danger/20 text-danger rounded-xl flex items-center gap-2"
    >
      <i class="pi pi-exclamation-triangle"></i>
      <div class="flex-1">
        <p class="text-sm font-medium">{{ queryErrorMessage }}</p>
        <button @click="refetch()" class="text-xs font-semibold underline mt-1">
          Tentar novamente
        </button>
      </div>
    </div>

    <div v-else-if="isLoading" class="space-y-4">
      <div class="h-24 bg-surface border border-border animate-pulse rounded-2xl"></div>
      <div
        v-for="i in 3"
        :key="i"
        class="h-20 bg-surface border border-border animate-pulse rounded-xl"
      ></div>
    </div>

    <template v-else-if="team">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-foreground flex items-center gap-2">
            <i class="pi pi-users text-primary"></i>
            {{ team.name }}
          </h1>
          <div class="flex items-center gap-3 mt-1">
            <p class="text-sm text-muted">
              {{ team.members.length }} {{ team.members.length === 1 ? 'membro' : 'membros' }}
            </p>
            <span
              :class="[
                'text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border',
                getRoleBadgeClass(team.requesterRole),
              ]"
            >
              {{ translateRole(team.requesterRole) }}
            </span>
          </div>
        </div>
      </div>

      <div
        v-if="actionSuccess"
        class="p-3 bg-success/10 border border-success/20 text-success rounded-lg flex items-center gap-2"
      >
        <i class="pi pi-check"></i>
        <span class="text-sm font-medium flex-1">{{ actionSuccess }}</span>
        <button @click="clearFeedback" class="p-1 hover:opacity-70" title="Fechar">
          <i class="pi pi-times text-xs"></i>
        </button>
      </div>

      <div
        v-if="actionError"
        role="alert"
        class="p-3 bg-danger/10 border border-danger/20 text-danger rounded-lg flex items-center gap-2"
      >
        <i class="pi pi-exclamation-triangle shrink-0"></i>
        <span class="text-sm font-medium flex-1">{{ actionError }}</span>
        <button @click="clearFeedback" class="p-1 hover:opacity-70" title="Fechar">
          <i class="pi pi-times text-xs"></i>
        </button>
      </div>

      <div class="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm">
        <div class="p-5 border-b border-border flex items-center justify-between">
          <h2 class="text-sm font-bold uppercase tracking-wider text-muted flex items-center gap-2">
            <i class="pi pi-id-card text-primary"></i>
            Membros
          </h2>
        </div>

        <ul class="divide-y divide-border">
          <li
            v-for="member in team.members"
            :key="member.userId"
            class="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center gap-3"
          >
            <div
              class="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-sm font-bold text-primary shrink-0"
            >
              {{ member.name?.charAt(0).toUpperCase() || '?' }}
            </div>

            <div class="min-w-0 flex-1">
              <p class="text-base font-semibold text-foreground truncate">{{ member.name }}</p>
              <p class="text-sm text-muted truncate">{{ member.email }}</p>
            </div>

            <div class="flex items-center gap-3 shrink-0">
              <span
                :class="[
                  'text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded border',
                  getRoleBadgeClass(member.role),
                ]"
              >
                {{ translateRole(member.role) }}
              </span>

              <span class="hidden md:inline text-sm text-muted">
                Desde {{ formatDate(member.joinedAt) }}
              </span>

              <button
                v-if="canManage"
                @click="handleRemoveMember(member)"
                :disabled="!canRemoveMember(member) || isRemovingMember"
                :title="getMemberRemovalTitle(member)"
                class="p-2 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed text-muted hover:text-danger hover:bg-danger/10 disabled:hover:text-muted disabled:hover:bg-transparent"
              >
                <i
                  :class="
                    deletingUserId === member.userId
                      ? 'pi pi-spinner animate-spin'
                      : 'pi pi-user-minus'
                  "
                  class="text-sm"
                ></i>
              </button>
            </div>
          </li>
        </ul>
      </div>

      <div v-if="isAdmin" class="bg-surface border border-danger/30 rounded-2xl p-5 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 class="text-sm font-bold uppercase tracking-wider text-danger flex items-center gap-2">
              <i class="pi pi-exclamation-triangle"></i>
              Zona de Perigo
            </h2>
            <p class="text-sm text-muted mt-1">
              Excluir a equipe remove permanentemente todos os vínculos de membros. Esta ação não
              pode ser desfeita.
            </p>
          </div>

          <button
            @click="handleDeleteTeam"
            :disabled="isDeletingTeam"
            class="px-4 py-2 bg-danger hover:bg-danger/90 text-white text-sm font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
          >
            <i :class="isDeletingTeam ? 'pi pi-spinner animate-spin' : 'pi pi-trash'"></i>
            <span>{{ isDeletingTeam ? 'Excluindo...' : 'Excluir Equipe' }}</span>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>
