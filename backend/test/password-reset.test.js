const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { test } = require("node:test");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { forgotPassword, resetPassword } = require("../controllers/auth.controller");

const resetToken = "a".repeat(64);
const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

function requestReset(password = "NewPassword123!", token = resetToken) {
  return { body: { password }, params: { token } };
}

test("forgot password rejects missing, malformed, and non-string emails", async (t) => {
  const update = t.mock.method(User, "findOneAndUpdate", async () => null);

  for (const email of [undefined, null, "", "   ", 42, [], {}, "invalid", "a@", "a @example.com"]) {
    const res = response();
    await forgotPassword({ body: { email } }, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  }

  const res = response();
  await forgotPassword({}, res);
  assert.equal(res.statusCode, 400);
  assert.equal(update.mock.callCount(), 0);
});

test("forgot password normalizes email, stores only a token hash, and keeps responses private", async (t) => {
  const logs = [];
  t.mock.method(console, "log", (...args) => logs.push(args.join(" ")));
  const writes = [];
  t.mock.method(User, "findOneAndUpdate", async (filter, update) => {
    writes.push({ filter, update });
    return filter.email === "member@example.com" ? { _id: "test-user" } : null;
  });

  const before = Date.now();
  const known = response();
  await forgotPassword({ body: { email: "  MEMBER@EXAMPLE.COM  " } }, known);
  const after = Date.now();
  const unknown = response();
  await forgotPassword({ body: { email: "unknown@example.com" } }, unknown);

  assert.equal(known.statusCode, 200);
  assert.equal(unknown.statusCode, 200);
  assert.deepEqual(known.body, unknown.body);
  assert.equal(known.body.success, true);
  assert.deepEqual(Object.keys(known.body).sort(), ["message", "success"]);
  assert.deepEqual(writes[0].filter, { email: "member@example.com" });

  const linkMatch = logs.join("\n").match(/\/reset-password\/([a-f0-9]{64})/);
  assert.ok(linkMatch, "The lab terminal should contain the reset link");
  const rawToken = linkMatch[1];
  const stored = writes[0].update.$set;
  assert.equal(stored.resetPasswordTokenHash, crypto.createHash("sha256").update(rawToken).digest("hex"));
  assert.notEqual(stored.resetPasswordTokenHash, rawToken);
  assert.ok(new Date(stored.resetPasswordExpires).getTime() >= before + 15 * 60 * 1000);
  assert.ok(new Date(stored.resetPasswordExpires).getTime() <= after + 15 * 60 * 1000);
  assert.equal(JSON.stringify(writes[0].update).includes(rawToken), false);
  assert.equal(JSON.stringify(known.body).includes(rawToken), false);
  assert.equal((logs.join("\n").match(/\/reset-password\//g) || []).length, 1);
});

test("requesting another reset replaces the previous random token", async (t) => {
  t.mock.method(console, "log", () => {});
  const hashes = [];
  t.mock.method(User, "findOneAndUpdate", async (_filter, update) => {
    hashes.push(update.$set.resetPasswordTokenHash);
    return { _id: "test-user" };
  });

  await forgotPassword({ body: { email: "member@example.com" } }, response());
  await forgotPassword({ body: { email: "member@example.com" } }, response());

  assert.equal(hashes.length, 2);
  assert.match(hashes[0], /^[a-f0-9]{64}$/);
  assert.match(hashes[1], /^[a-f0-9]{64}$/);
  assert.notEqual(hashes[0], hashes[1]);
});

test("reset rejects missing, short, and non-string passwords before touching storage", async (t) => {
  const update = t.mock.method(User, "findOneAndUpdate", async () => null);

  for (const password of [null, "", "short", 12345678, [], {}]) {
    const res = response();
    await resetPassword(requestReset(password), res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  }

  const res = response();
  await resetPassword({ params: { token: resetToken } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(update.mock.callCount(), 0);
});

test("reset rejects malformed tokens before touching storage", async (t) => {
  const update = t.mock.method(User, "findOneAndUpdate", async () => null);

  for (const token of [null, "", "short-token", "g".repeat(64), "a".repeat(63), "a".repeat(65)]) {
    const res = response();
    await resetPassword(requestReset("NewPassword123!", token), res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  }

  assert.equal(update.mock.callCount(), 0);
});

test("successful reset hashes the password and atomically consumes the token and revokes sessions", async (t) => {
  let write;
  t.mock.method(User, "findOneAndUpdate", async (filter, update) => {
    write = { filter, update };
    return { _id: "test-user" };
  });

  const before = Date.now();
  const res = response();
  const password = "NewPassword123!";
  await resetPassword(requestReset(password), res);
  const after = Date.now();

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(write.filter.resetPasswordTokenHash, resetTokenHash);
  const cutoff = new Date(write.filter.resetPasswordExpires.$gt).getTime();
  assert.ok(cutoff >= before && cutoff <= after);
  assert.notEqual(write.update.$set.password, password);
  assert.equal(await bcrypt.compare(password, write.update.$set.password), true);
  assert.equal(bcrypt.getRounds(write.update.$set.password), 12);
  assert.deepEqual(write.update.$unset, { resetPasswordTokenHash: 1, resetPasswordExpires: 1 });
  assert.deepEqual(write.update.$inc, { tokenVersion: 1 });
  assert.deepEqual(Object.keys(res.body).sort(), ["message", "success"]);
});

test("two simultaneous uses of one reset link allow only one password update", async (t) => {
  let storedHash = resetTokenHash;
  const expires = Date.now() + 60000;
  let accepted = 0;
  t.mock.method(User, "findOneAndUpdate", async (filter, update) => {
    if (storedHash !== filter.resetPasswordTokenHash || expires <= new Date(filter.resetPasswordExpires.$gt).getTime()) {
      return null;
    }
    assert.ok(update.$unset.resetPasswordTokenHash);
    storedHash = null;
    accepted += 1;
    return { _id: "test-user" };
  });

  const first = response();
  const second = response();
  await Promise.all([
    resetPassword(requestReset("FirstPassword123!"), first),
    resetPassword(requestReset("SecondPassword123!"), second),
  ]);

  assert.deepEqual([first.statusCode, second.statusCode].sort(), [200, 400]);
  assert.equal(accepted, 1);
});

test("expired reset links cannot update the password", async (t) => {
  const expires = Date.now() - 1000;
  t.mock.method(User, "findOneAndUpdate", async (filter) => {
    assert.equal(filter.resetPasswordTokenHash, resetTokenHash);
    assert.ok(new Date(filter.resetPasswordExpires.$gt).getTime() > expires);
    return null;
  });

  const res = response();
  await resetPassword(requestReset(), res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("storage errors return a safe error without leaking database details", async (t) => {
  t.mock.method(console, "error", () => {});
  t.mock.method(User, "findOneAndUpdate", async () => {
    throw new Error("private-database-error");
  });

  const forgot = response();
  await forgotPassword({ body: { email: "member@example.com" } }, forgot);
  const reset = response();
  await resetPassword(requestReset(), reset);

  for (const res of [forgot, reset]) {
    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
    assert.equal(JSON.stringify(res.body).includes("private-database-error"), false);
  }
});
