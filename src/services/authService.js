import { login, register } from "../api/client";

export function loginUser(payload) {
  return login(payload);
}

export function registerUser(payload) {
  return register(payload);
}
