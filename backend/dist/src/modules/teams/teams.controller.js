import { TeamsService } from "./teams.service.js";
import { HttpException } from "../../core/errorHandler.js";
function requireUserId(req) {
    const userId = req.user?.id;
    if (!userId) {
        throw new HttpException("Usuário não autenticado", 401);
    }
    return userId;
}
export class TeamsController {
    static async create(req, res, next) {
        try {
            const { name } = req.body;
            const userId = requireUserId(req);
            const team = await TeamsService.createTeam(name, userId);
            res.status(201).json({ status: "success", data: team });
        }
        catch (error) {
            next(error);
        }
    }
    static async getUsersTeams(req, res, next) {
        try {
            const userId = requireUserId(req);
            const userTeams = await TeamsService.getUserTeams(userId);
            res.status(200).json({ status: "success", data: userTeams });
        }
        catch (error) {
            next(error);
        }
    }
    static async getDetails(req, res, next) {
        try {
            const userId = requireUserId(req);
            const teamId = req.params.teamId;
            const team = await TeamsService.getTeamDetails(teamId, userId);
            res.status(200).json({ status: "success", data: team });
        }
        catch (error) {
            next(error);
        }
    }
    static async addMember(req, res, next) {
        try {
            const userId = requireUserId(req);
            const teamId = req.params.teamId;
            const { userId: memberUserId, role } = req.body;
            const member = await TeamsService.addMemberToTeam(userId, {
                teamId,
                userId: memberUserId,
                role,
            });
            res.status(201).json({ status: "success", data: member });
        }
        catch (error) {
            next(error);
        }
    }
    static async removeMember(req, res, next) {
        try {
            const userId = requireUserId(req);
            const teamId = req.params.teamId;
            const targetUserId = req.params.userId;
            const result = await TeamsService.removeMember(userId, teamId, targetUserId);
            res.status(200).json({ status: "success", data: result });
        }
        catch (error) {
            next(error);
        }
    }
    static async delete(req, res, next) {
        try {
            const userId = requireUserId(req);
            const teamId = req.params.teamId;
            const result = await TeamsService.deleteTeam(userId, teamId);
            res.status(200).json({ status: "success", data: result });
        }
        catch (error) {
            next(error);
        }
    }
}
//# sourceMappingURL=teams.controller.js.map