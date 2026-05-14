import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Login from "../components/Login";
import { loginUser } from "../services/authService";

jest.mock("../services/authService", () => ({
  loginUser: jest.fn(),
}));

describe("Login component", () => {
  beforeEach(() => {
    loginUser.mockResolvedValue({ id: 1, name: "Test User" });
  });

  test("renders login form", () => {
    render(<Login />);

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign In" })).toBeInTheDocument();
  });

  test("updates email input", async () => {
    const user = userEvent.setup();

    render(<Login />);

    const emailInput = screen.getByLabelText("Email");
    await user.type(emailInput, "test@example.com");

    expect(emailInput).toHaveValue("test@example.com");
  });

  test("updates password input", async () => {
    const user = userEvent.setup();

    render(<Login />);

    const passwordInput = screen.getByLabelText("Password");
    await user.type(passwordInput, "secret123");

    expect(passwordInput).toHaveValue("secret123");
  });

  test("submits login form", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.type(screen.getByLabelText("Email"), "test@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(loginUser).toHaveBeenCalledWith({
      email: "test@example.com",
      password: "secret123",
    });
  });

  test("shows validation error when fields empty", async () => {
    const user = userEvent.setup();

    render(<Login />);

    await user.click(screen.getByRole("button", { name: "Sign In" }));

    expect(screen.getByText("Please enter email and password")).toBeInTheDocument();
    expect(loginUser).not.toHaveBeenCalled();
  });
});
