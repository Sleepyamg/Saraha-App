export class NotFoundError extends Error {
  constructor() {
    super("not found", { cause: 404 });
  }
}

export class ExpiredError extends Error {
  constructor() {
    super("Otp expired", { cause: 400 });
  }
}
