import { jest, describe, it, expect, beforeEach } from "@jest/globals";

const mockLoginUser = jest.fn();

jest.unstable_mockModule("../services/authService.js", () => ({
  default: mockLoginUser,
}));

const { login } = await import("../controllers/authController.js");

describe("Auth Controller - Login", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    next = jest.fn();
  });

  it("should return 400 if password is missing", async () => {
    req.body = {
      email: "test@example.com",
    };

    await login(req, res, next);

    expect(res.status).toHaveBeenCalledWith(400);

    expect(res.json).toHaveBeenCalledWith({
      message: "email and password are required",
    });

    expect(mockLoginUser).not.toHaveBeenCalled();
  });

  it("should return 200 if login is successful", async () => {
    req.body = {
      email: "test@example.com",
      password: "password123",
    };

    mockLoginUser.mockResolvedValue({
      token: "fake-jwt-token",
      user: {
        id: "123",
        name: "Test User",
        email: "test@example.com",
        role: "client",
      },
    });

    await login(req, res, next);

    expect(mockLoginUser).toHaveBeenCalledWith(
      "test@example.com",
      "password123",
    );

    expect(res.status).toHaveBeenCalledWith(200);

    expect(res.json).toHaveBeenCalledWith({
      message: "login successful",
      token: "fake-jwt-token",
      user: {
        id: "123",
        name: "Test User",
        email: "test@example.com",
        role: "client",
      },
    });

    expect(next).not.toHaveBeenCalled();
  });

  it("should call next with error if login fails", async () => {
    req.body = {
      email: "test@example.com",
      password: "wrong-password",
    };

    const error = new Error("Invalid credentials");

    mockLoginUser.mockRejectedValue(error);

    await login(req, res, next);

    expect(mockLoginUser).toHaveBeenCalledWith(
      "test@example.com",
      "wrong-password",
    );

    expect(next).toHaveBeenCalledWith(error);

    expect(res.status).not.toHaveBeenCalled();
  });
});
