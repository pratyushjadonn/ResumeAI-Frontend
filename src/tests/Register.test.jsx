import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Register from "../components/Register";
import { registerUser } from "../services/authService";

jest.mock("../services/authService", () => ({
  registerUser: jest.fn(),
}));

describe("Register component", () => {
  beforeEach(() => {
    registerUser.mockResolvedValue({ message: "Account created" });
  });

  test("renders register form", () => {
    render(<Register />);

    expect(screen.getByLabelText("Full Name")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirm Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Account" })).toBeInTheDocument();
  });

  test("updates form inputs", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.type(screen.getByLabelText("Confirm Password"), "secret123");

    expect(screen.getByLabelText("Full Name")).toHaveValue("Jane Doe");
    expect(screen.getByLabelText("Email")).toHaveValue("jane@example.com");
    expect(screen.getByLabelText("Password")).toHaveValue("secret123");
    expect(screen.getByLabelText("Confirm Password")).toHaveValue("secret123");
  });

  test("password mismatch validation", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.type(screen.getByLabelText("Confirm Password"), "different123");
    await user.click(screen.getByRole("button", { name: "Create Account" }));

    expect(screen.getByText("Passwords do not match")).toBeInTheDocument();
    expect(registerUser).not.toHaveBeenCalled();
  });

  test("successful form submit", async () => {
    const user = userEvent.setup();

    render(<Register />);

    await user.type(screen.getByLabelText("Full Name"), "Jane Doe");
    await user.type(screen.getByLabelText("Email"), "jane@example.com");
    await user.type(screen.getByLabelText("Password"), "secret123");
    await user.type(screen.getByLabelText("Confirm Password"), "secret123");
    await user.click(screen.getByRole("button", { name: "Create Account" }));

    expect(registerUser).toHaveBeenCalledWith({
      fullName: "Jane Doe",
      email: "jane@example.com",
      password: "secret123",
    });
  });
});
