import { describe, it, expect, vi, beforeEach } from "vitest";
import type { NextFunction, Request, Response } from "express";
import errorMiddleware from "../src/middlewares/errorMiddleware.js";
import { HttpException } from "../src/core/errorHandler.js";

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

describe("errorMiddleware", () => {
  const req = {} as Request;
  const next = vi.fn() as unknown as NextFunction;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("deve serializar statusCode e message de uma HttpException", () => {
    const res = createRes();
    const error = new HttpException(
      "Você não tem permissão para excluir esta equipe.",
      403,
    );

    errorMiddleware(error, req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      statusCode: 403,
      message: "Você não tem permissão para excluir esta equipe.",
    });
  });

  it("deve serializar 404 com a mensagem de recurso não encontrado", () => {
    const res = createRes();

    errorMiddleware(
      new HttpException("Equipe não encontrada.", 404),
      req,
      res,
      next,
    );

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      statusCode: 404,
      message: "Equipe não encontrada.",
    });
  });

  it("deve retornar 500 genérico para erros inesperados", () => {
    const res = createRes();

    errorMiddleware(new Error("boom") as HttpException, req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({
      status: "error",
      statusCode: 500,
      message: "Internal server error",
    });
  });
});
