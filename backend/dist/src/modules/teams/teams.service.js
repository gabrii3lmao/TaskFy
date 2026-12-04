import { and, eq } from "drizzle-orm";
import { db } from "../../core/db.js";
import { users } from "../users/users.schema.js";
import { teams, teamMembers } from "./teams.schema.js";
import { HttpException, NotFoundException } from "../../core/errorHandler.js";
const MANAGE_ROLES = ["admin", "supervisor"];
export class TeamsService {
    static async getTeamOrThrow(teamId) {
        const [team] = await db
            .select()
            .from(teams)
            .where(eq(teams.id, teamId));
        if (!team) {
            throw new NotFoundException("Equipe não encontrada.");
        }
        return team;
    }
    static async getMembership(teamId, userId) {
        const [membership] = await db
            .select()
            .from(teamMembers)
            .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, userId)));
        return membership;
    }
    static canManage(role) {
        return MANAGE_ROLES.includes(role);
    }
    static async getUserTeams(userId) {
        const userTeams = await db
            .select({
            id: teams.id,
            name: teams.name,
            role: teamMembers.role,
            joinedAt: teamMembers.joinedAt,
            createdAt: teams.createdAt,
        })
            .from(teams)
            .innerJoin(teamMembers, eq(teams.id, teamMembers.teamId))
            .where(eq(teamMembers.userId, userId));
        return userTeams;
    }
    static async getTeamDetails(teamId, requesterId) {
        const team = await this.getTeamOrThrow(teamId);
        const requesterMembership = await this.getMembership(teamId, requesterId);
        if (!requesterMembership) {
            throw new HttpException("Você não tem acesso a esta equipe.", 403);
        }
        const members = await db
            .select({
            userId: teamMembers.userId,
            name: users.name,
            email: users.email,
            role: teamMembers.role,
            joinedAt: teamMembers.joinedAt,
        })
            .from(teamMembers)
            .innerJoin(users, eq(users.id, teamMembers.userId))
            .where(eq(teamMembers.teamId, teamId));
        return {
            id: team.id,
            name: team.name,
            createdAt: team.createdAt,
            requesterRole: requesterMembership.role,
            members,
        };
    }
    static async createTeam(name, creatorUserId) {
        const newTeam = await db.transaction(async (tx) => {
            const [insertedTeam] = await tx
                .insert(teams)
                .values({ name })
                .returning();
            await tx.insert(teamMembers).values({
                teamId: insertedTeam.id,
                userId: creatorUserId,
                role: "admin",
            });
            return insertedTeam;
        });
        return newTeam;
    }
    static async addMemberToTeam(requesterId, data) {
        await this.getTeamOrThrow(data.teamId);
        const requesterMembership = await this.getMembership(data.teamId, requesterId);
        if (!requesterMembership || !this.canManage(requesterMembership.role)) {
            throw new HttpException("Você não tem permissão para adicionar membros a esta equipe.", 403);
        }
        const [existingMember] = await db
            .select()
            .from(teamMembers)
            .where(and(eq(teamMembers.userId, data.userId), eq(teamMembers.teamId, data.teamId)));
        if (existingMember) {
            throw new HttpException("Este usuário já é membro desta equipe.", 400);
        }
        const [newMember] = await db.insert(teamMembers).values(data).returning();
        return newMember;
    }
    static async removeMember(requesterId, teamId, targetUserId) {
        await this.getTeamOrThrow(teamId);
        const requesterMembership = await this.getMembership(teamId, requesterId);
        if (!requesterMembership || !this.canManage(requesterMembership.role)) {
            throw new HttpException("Você não tem permissão para remover membros desta equipe.", 403);
        }
        const targetMembership = await this.getMembership(teamId, targetUserId);
        if (!targetMembership) {
            throw new NotFoundException("Membro não encontrado nesta equipe.");
        }
        if (targetMembership.role === "admin") {
            const admins = await db
                .select()
                .from(teamMembers)
                .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.role, "admin")));
            if (admins.length <= 1) {
                throw new HttpException("Não é possível remover o único administrador da equipe. Promova outro membro ou exclua a equipe.", 400);
            }
        }
        await db
            .delete(teamMembers)
            .where(and(eq(teamMembers.teamId, teamId), eq(teamMembers.userId, targetUserId)));
        return { message: "Membro removido com sucesso." };
    }
    static async deleteTeam(requesterId, teamId) {
        await this.getTeamOrThrow(teamId);
        const requesterMembership = await this.getMembership(teamId, requesterId);
        if (!requesterMembership || requesterMembership.role !== "admin") {
            throw new HttpException("Você não tem permissão para excluir esta equipe.", 403);
        }
        await db.transaction(async (tx) => {
            await tx.delete(teamMembers).where(eq(teamMembers.teamId, teamId));
            await tx.delete(teams).where(eq(teams.id, teamId));
        });
        return { message: "Equipe excluída com sucesso." };
    }
}
//# sourceMappingURL=teams.service.js.map