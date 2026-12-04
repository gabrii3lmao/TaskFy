import { describe, it, expect, vi, beforeEach } from "vitest";
import { TeamsService } from "../src/modules/teams/teams.service.js";
import { HttpException } from "../src/core/errorHandler.js";
const txWhere = vi.fn().mockResolvedValue(undefined);
vi.mock("../src/core/db", () => ({
    db: {
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        where: vi.fn(),
        insert: vi.fn().mockReturnThis(),
        values: vi.fn().mockReturnThis(),
        returning: vi.fn(),
        delete: vi.fn().mockReturnThis(),
        transaction: vi.fn((cb) => cb({
            delete: vi.fn().mockReturnThis(),
            where: txWhere,
        })),
    },
}));
import { db } from "../src/core/db.js";
const mockDb = db;
describe("TeamsService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockDb.where.mockReset();
        mockDb.returning.mockReset();
    });
    describe("getTeamDetails", () => {
        it("deve lançar 404 se a equipe não existir", async () => {
            mockDb.where.mockResolvedValueOnce([]);
            await expect(TeamsService.getTeamDetails("team-1", "user-1")).rejects.toThrowError(new HttpException("Equipe não encontrada.", 404));
        });
        it("deve lançar 403 se o requisitante não for membro", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1", name: "Equipe" }])
                .mockResolvedValueOnce([]);
            await expect(TeamsService.getTeamDetails("team-1", "intruder")).rejects.toThrowError(new HttpException("Você não tem acesso a esta equipe.", 403));
        });
        it("deve retornar detalhes e membros para um membro da equipe", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1", name: "Equipe" }])
                .mockResolvedValueOnce([{ role: "member" }])
                .mockResolvedValueOnce([
                { userId: "user-1", name: "Ana", email: "ana@x.com", role: "admin" },
            ]);
            const result = await TeamsService.getTeamDetails("team-1", "user-1");
            expect(result.requesterRole).toBe("member");
            expect(result.members).toHaveLength(1);
        });
    });
    describe("addMemberToTeam", () => {
        const data = { teamId: "team-1", userId: "user-2", role: "member" };
        it("deve lançar 403 se o requisitante for membro comum", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "member" }]);
            await expect(TeamsService.addMemberToTeam("user-1", data)).rejects.toThrowError(new HttpException("Você não tem permissão para adicionar membros a esta equipe.", 403));
        });
        it("deve lançar 400 se o usuário já for membro", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "admin" }])
                .mockResolvedValueOnce([{ id: "membership-1" }]);
            await expect(TeamsService.addMemberToTeam("user-1", data)).rejects.toThrowError(new HttpException("Este usuário já é membro desta equipe.", 400));
        });
        it("deve adicionar membro quando o requisitante é supervisor", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "supervisor" }])
                .mockResolvedValueOnce([]);
            mockDb.returning.mockResolvedValueOnce([
                { id: "membership-2", ...data },
            ]);
            const result = await TeamsService.addMemberToTeam("user-1", data);
            expect(result).toMatchObject({ userId: "user-2", role: "member" });
        });
    });
    describe("removeMember", () => {
        it("deve lançar 403 para membro comum", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "member" }]);
            await expect(TeamsService.removeMember("user-1", "team-1", "user-2")).rejects.toThrowError(new HttpException("Você não tem permissão para remover membros desta equipe.", 403));
        });
        it("deve lançar 404 se o alvo não for membro", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "admin" }])
                .mockResolvedValueOnce([]);
            await expect(TeamsService.removeMember("user-1", "team-1", "user-2")).rejects.toThrowError(new HttpException("Membro não encontrado nesta equipe.", 404));
        });
        it("deve impedir remover o único administrador", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "admin" }])
                .mockResolvedValueOnce([{ role: "admin" }])
                .mockResolvedValueOnce([{ id: "admin-1", role: "admin" }]);
            await expect(TeamsService.removeMember("user-1", "team-1", "user-2")).rejects.toThrowError(new HttpException("Não é possível remover o único administrador da equipe. Promova outro membro ou exclua a equipe.", 400));
        });
        it("deve remover membro quando houver outro administrador", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "admin" }])
                .mockResolvedValueOnce([{ role: "admin" }])
                .mockResolvedValueOnce([
                { id: "admin-1", role: "admin" },
                { id: "admin-2", role: "admin" },
            ])
                .mockResolvedValueOnce(undefined);
            const result = await TeamsService.removeMember("user-1", "team-1", "user-2");
            expect(result).toEqual({ message: "Membro removido com sucesso." });
        });
    });
    describe("deleteTeam", () => {
        it("deve lançar 403 se o requisitante não for admin", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "supervisor" }]);
            await expect(TeamsService.deleteTeam("user-1", "team-1")).rejects.toThrowError(new HttpException("Você não tem permissão para excluir esta equipe.", 403));
        });
        it("deve excluir equipe e vínculos em transação", async () => {
            mockDb.where
                .mockResolvedValueOnce([{ id: "team-1" }])
                .mockResolvedValueOnce([{ role: "admin" }]);
            const result = await TeamsService.deleteTeam("user-1", "team-1");
            expect(db.transaction).toHaveBeenCalledTimes(1);
            expect(txWhere).toHaveBeenCalledTimes(2);
            expect(result).toEqual({ message: "Equipe excluída com sucesso." });
        });
    });
});
//# sourceMappingURL=teams.service.spec.js.map