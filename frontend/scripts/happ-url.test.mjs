import assert from "node:assert/strict";
import test from "node:test";
import { happUrl } from "../src/lib/happUrl.ts";

const base = "hysteria2://test:example%21@host.invalid:443?insecure=1&sni=test.invalid";
const key = base + "#VPN";

for (const [country, city, expected] of [
  ["Германия", "Франкфурт", "🇩🇪 Германия · Франкфурт"],
  ["Германия2", "Франкфурт", "🇩🇪 Германия2 · Франкфурт"],
  ["Польша", "Варшава", "🇵🇱 Польша · Варшава"],
  ["🇸🇪 Швеция", "Стокгольм", "🇸🇪 Швеция · Стокгольм"],
  ["Germany", "Frankfurt #1", "🇩🇪 Germany · Frankfurt #1"],
  ["NL", "Amsterdam", "🇳🇱 NL · Amsterdam"],
  ["США", "", "🇺🇸 США"],
]) {
  test(country, () => {
    const url = happUrl(key, { country, city });
    assert.equal(url, base + "#" + encodeURIComponent(expected));
    assert.equal(happUrl(url, { country, city }), url);
  });
}

test("Неизвестная страна или другой протокол сохраняют исходную ссылку", () => {
  assert.equal(happUrl(key, null), key);
  assert.equal(happUrl(key, { country: "Тест", city: "Москва" }), key);
  assert.equal(happUrl("other://test#VPN", { country: "DE", city: "" }), "other://test#VPN");
});
