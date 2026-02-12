import { describe, it, expect, afterEach } from "vitest";
import fs from "fs";
import path from "path";

describe("Build Cache Encoding", () => {
  const testFilePath = path.resolve(__dirname, "../.build-cache.test");

  afterEach(() => {
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  it("should encode message in base64 format", () => {
    const message = "Hello Wave";
    const encoded = Buffer.from(message).toString("base64");

    expect(encoded).toBe("SGVsbG8gV2F2ZQ==");
  });
});
