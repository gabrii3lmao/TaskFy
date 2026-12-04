import type { Team } from "../../types/team.js";
export declare class TeamsService {
    private static getTeamOrThrow;
    private static getMembership;
    private static canManage;
    static getUserTeams(userId: string): Promise<{
        id: string;
        name: string;
        role: "admin" | "member" | "supervisor";
        joinedAt: Date;
        createdAt: Date;
    }[]>;
    static getTeamDetails(teamId: string, requesterId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        requesterRole: "admin" | "member" | "supervisor";
        members: {
            userId: string;
            name: string;
            email: string;
            role: "admin" | "member" | "supervisor";
            joinedAt: Date;
        }[];
    }>;
    static createTeam(name: string, creatorUserId: string): Promise<{
        id: string;
        name: string;
        createdAt: Date;
        updatedAt: Date;
    } | undefined>;
    static addMemberToTeam(requesterId: string, data: Team): Promise<{
        id: string;
        teamId: string;
        userId: string;
        role: "admin" | "member" | "supervisor";
        joinedAt: Date;
    } | undefined>;
    static removeMember(requesterId: string, teamId: string, targetUserId: string): Promise<{
        message: string;
    }>;
    static deleteTeam(requesterId: string, teamId: string): Promise<{
        message: string;
    }>;
}
//# sourceMappingURL=teams.service.d.ts.map