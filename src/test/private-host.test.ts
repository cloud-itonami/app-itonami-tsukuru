import { expect, it } from "vitest";
import { isPrivateOrLoopbackHost } from "../lib/private-host";
import { assertSafeYataverseBaseUrl } from "../lib/yataverse-sql-adapter";
import hosts from "./fixtures/private-hosts.json";

const goes = (host: string, options?: { allowLoopbackHttp: boolean }) => {
  try {
    return assertSafeYataverseBaseUrl(`https://${host}`, options) === `https://${host}`;
  } catch {
    return false;
  }
};

it.each([...hosts.private, ...hosts.translated])("never goes to %s", (host) => {
  expect(isPrivateOrLoopbackHost(host)).toBe(true);
  expect(goes(host)).toBe(false);
});

it.each(hosts.public)("still goes to %s", (host) => {
  expect(isPrivateOrLoopbackHost(host)).toBe(false);
  expect(goes(host)).toBe(true);
});

it("opens loopback only, and only when asked", () => {
  const opened = [...hosts.private, ...hosts.translated].filter((host) => goes(host, { allowLoopbackHttp: true }));
  expect(opened).toEqual(["127.0.0.1", "localhost", "a.localhost", "[::1]", "[::]", "0.0.0.0", "0x7f.1", "2130706433"].sort((a, b) => hosts.private.indexOf(a) - hosts.private.indexOf(b)));
});
