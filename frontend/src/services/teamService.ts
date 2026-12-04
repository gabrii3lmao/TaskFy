import { api } from './api'

export type TeamRole = 'admin' | 'member' | 'supervisor'

export interface Team {
  id: string
  name: string
  role: TeamRole
  joinedAt: string
  createdAt: string
}

export interface TeamMember {
  userId: string
  name: string
  email: string
  role: TeamRole
  joinedAt: string
}

export interface TeamDetails {
  id: string
  name: string
  createdAt: string
  requesterRole: TeamRole
  members: TeamMember[]
}

export interface SearchedUser {
  id: string
  name: string
  email: string
}

export const teamService = {
  async getTeams(): Promise<Team[]> {
    const response = await api.get('/teams')
    return response.data.data
  },

  async getTeamDetails(teamId: string): Promise<TeamDetails> {
    const response = await api.get(`/teams/${teamId}`)
    return response.data.data
  },

  async createTeam(name: string): Promise<Team> {
    const response = await api.post('/teams', { name })
    return response.data.data
  },

  async addMember(teamId: string, userId: string, role: TeamRole) {
    const response = await api.post(`/teams/${teamId}/members`, { userId, role })
    return response.data.data
  },

  async removeMember(teamId: string, userId: string) {
    const response = await api.delete(`/teams/${teamId}/members/${userId}`)
    return response.data.data
  },

  async deleteTeam(teamId: string) {
    const response = await api.delete(`/teams/${teamId}`)
    return response.data.data
  },

  async searchUsers(query: string): Promise<SearchedUser[]> {
    const response = await api.get('/users/search', { params: { q: query } })
    return response.data.data
  },
}
