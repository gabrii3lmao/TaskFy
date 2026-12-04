import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";
import { TeamsController } from "../src/modules/teams/teams.controller.js";
import { TeamsService } from "../src/modules/teams/teams.service.js";
import { HttpException } from "../src/core/errorHandler.js";

vi.mock("../src/modules/teams/teams.service", () => ({
  TeamsService: {
    removeMember: vi.fn(),
    deleteTeam: vi.fn(),
  },
}));

const mockService = TeamsService as unknown as {
  removeMember: ReturnType<typeof vi.fn>;
  deleteTeam: ReturnType<typeof vi.fn>;
};

function createRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  };
  return res as unknown as Response & {
    status: ReturnType<typeof vi.fn>;
    json: ReturnType<typeof vi.fn>;
  };
}

function createReq(params: Record<string, string>, userId?: string) {
  return {
    params,
    user: userId ? { id: userId } : undefined,
  } as unknown as Request;
}

describe("TeamsController", () => {
  const next = vi.fn() as unknown as NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("removeMember", () => {
    it("deve retornar 200 com a mensagem de sucesso", async () => {
      mockService.removeMember.mockResolvedValueOnce({
        message: "Membro removido com sucesso.",
      });
      const req = createReq({ teamId: "team-1", userId: "user-2" }, "user-1");
      const res = createRes();

      await TeamsController.removeMember(req, res, next);

      expect(mockService.removeMember).toHaveBeenCalledWith(
        "user-1",
        "team-1",
        "user-2",
      );
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        data: { message: "Membro removido com sucesso." },
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("deve encaminhar erro 403 do serviço para o middleware", async () => {
      const error = new HttpException(
        "Você não tem permissão para remover membros desta equipe.",
        403,
      );
      mockService.removeMember.mockRejectedValueOnce(error);
      const req = createReq({ teamId: "team-1", userId: "user-2" }, "user-3");
      const res = createRes();

      await TeamsController.removeMember(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
    });

    it("deve encaminhar erro 401 quando não houver usuário autenticado", async () => {
      const req = createReq({ teamId: "team-1", userId: "user-2" });
      const res = createRes();

      await TeamsController.removeMember(req, res, next);

      expect(next).toHaveBeenCalledWith(expect.any(HttpException));
      const forwarded = (next as unknown as ReturnType<typeof vi.fn>).mock
        .calls[0][0] as HttpException;
      expect(forwarded.statusCode).toBe(401);
      expect(mockService.removeMember).not.toHaveBeenCalled();
    });
  });

  describe("delete", () => {
    it("deve retornar 200 ao excluir a equipe", async () => {
      mockService.deleteTeam.mockResolvedValueOnce({
        message: "Equipe excluída com sucesso.",
      });
      const req = createReq({ teamId: "team-1" }, "user-1");
      const res = createRes();

      await TeamsController.delete(req, res, next);

      expect(mockService.deleteTeam).toHaveBeenCalledWith("user-1", "team-1");
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        status: "success",
        data: { message: "Equipe excluída com sucesso." },
      });
      expect(next).not.toHaveBeenCalled();
    });

    it("deve encaminhar erro 403 do serviço para o middleware", async () => {
      const error = new HttpException(
        "Você não tem permissão para excluir esta equipe.",
        403,
      );
      mockService.deleteTeam.mockRejectedValueOnce(error);
      const req = createReq({ teamId: "team-1" }, "user-2");
      const res = createRes();

      await TeamsController.delete(req, res, next);

      expect(next).toHaveBeenCalledWith(error);
      expect(res.status).not.toHaveBeenCalled();
    });
  });
});
