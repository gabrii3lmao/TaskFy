import { computed, ref } from 'vue'
import { useQuery, useMutation, useQueryClient } from '@tanstack/vue-query'
import {
  teamService,
  type Team,
  type TeamDetails,
  type TeamRole,
} from '@/services/teamService'
import { queryKeys } from '@/query/queryKeys'

function getErrorMessage(error: unknown, fallback: string) {
  const axiosError = error as { response?: { data?: { message?: string } } }
  return axiosError.response?.data?.message || fallback
}

export function useTeams() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: queryKeys.teams.all,
    queryFn: teamService.getTeams,
    staleTime: 1000 * 60 * 5,
  })

  const teams = computed(() => query.data.value as Team[] | undefined)

  const createMutation = useMutation({
    mutationFn: (name: string) => teamService.createTeam(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.all })
    },
  })

  const addMemberMutation = useMutation({
    mutationFn: (params: { teamId: string; userId: string; role: TeamRole }) =>
      teamService.addMember(params.teamId, params.userId, params.role),
    onSuccess: (_data, params) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.detail(params.teamId) })
    },
  })

  return {
    teams,
    isLoading: computed(() => !!query.isLoading.value),
    isError: computed(() => !!query.isError.value),
    error: computed(() => query.error.value as Error | null),
    refetch: query.refetch,
    createTeam: createMutation.mutateAsync,
    isCreating: computed(() => createMutation.isPending.value as boolean),
    addMember: addMemberMutation.mutateAsync,
    isAddingMember: computed(() => addMemberMutation.isPending.value as boolean),
  }
}

export function useTeamDetails(teamId: string) {
  const queryClient = useQueryClient()
  const actionError = ref<string | null>(null)
  const actionSuccess = ref<string | null>(null)

  const query = useQuery({
    queryKey: queryKeys.teams.detail(teamId),
    queryFn: () => teamService.getTeamDetails(teamId),
    staleTime: 1000 * 60 * 5,
  })

  const clearFeedback = () => {
    actionError.value = null
    actionSuccess.value = null
  }

  const removeMemberMutation = useMutation({
    mutationFn: (userId: string) => teamService.removeMember(teamId, userId),
    onSuccess: () => {
      actionError.value = null
      actionSuccess.value = 'Membro removido com sucesso.'
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.detail(teamId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.all })
    },
    onError: (error) => {
      actionSuccess.value = null
      actionError.value = getErrorMessage(
        error,
        'Não foi possível remover o membro. Tente novamente.',
      )
    },
  })

  const deleteTeamMutation = useMutation({
    mutationFn: () => teamService.deleteTeam(teamId),
    onSuccess: () => {
      actionError.value = null
      queryClient.removeQueries({ queryKey: queryKeys.teams.detail(teamId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.teams.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
    onError: (error) => {
      actionSuccess.value = null
      actionError.value = getErrorMessage(
        error,
        'Não foi possível excluir a equipe. Tente novamente.',
      )
    },
  })

  const team = computed(() => query.data.value as TeamDetails | undefined)

  return {
    team,
    isLoading: computed(() => !!query.isLoading.value),
    isError: computed(() => !!query.isError.value),
    error: computed(() => query.error.value as Error | null),
    refetch: query.refetch,
    removeMember: removeMemberMutation.mutateAsync,
    isRemovingMember: computed(() => removeMemberMutation.isPending.value as boolean),
    deletingUserId: computed(() => {
      const variables = removeMemberMutation.variables.value
      return removeMemberMutation.isPending.value ? (variables as string) : null
    }),
    deleteTeam: deleteTeamMutation.mutateAsync,
    isDeletingTeam: computed(() => deleteTeamMutation.isPending.value as boolean),
    actionError,
    actionSuccess,
    clearFeedback,
  }
}
