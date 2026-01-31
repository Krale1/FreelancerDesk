import { validateRegister } from "../src/pages/RegisterPage/logic";
import { validateLogin } from "../src/pages/LoginPage/logic";

describe("Auth validation", () => {
  test("register: requires full name, valid email, password length, confirm match", () => {
    const errors = validateRegister({
      role: "client",
      fullName: "",
      email: "not-an-email",
      password: "123",
      confirmPassword: "456",
    });

    expect(errors.fullName).toBeTruthy();
    expect(errors.email).toBeTruthy();
    expect(errors.password).toBeTruthy();
    expect(errors.confirmPassword).toBeTruthy();
  });

  test("register: no errors for a valid payload", () => {
    const errors = validateRegister({
      role: "freelancer",
      fullName: "Ada Lovelace",
      email: "ada@example.com",
      password: "secret123",
      confirmPassword: "secret123",
    });

    expect(Object.values(errors).filter(Boolean)).toHaveLength(0);
  });

  test("login: requires email and password + validates email format", () => {
    expect(
      validateLogin({
        email: "",
        password: "",
      })
    ).toMatchObject({
      email: expect.any(String),
      password: expect.any(String),
    });

    expect(
      validateLogin({
        email: "bad-email",
        password: "pw",
      })
    ).toMatchObject({
      email: expect.any(String),
    });
  });
});

