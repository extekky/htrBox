import type { ServerPublicResponse } from "../api/types";

// ISO 3166-1 alpha-2. Названия стран берём из локальных словарей браузера.
const regions = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ
BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ
DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR
GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY
HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP
KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY
MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ
NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY
QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ
TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ
VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`.trim().split(/\s+/);

function normalize(name: string) {
  return name.trim().toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ");
}

function regionIndex() {
  const index = new Map<string, string>([
    ["uk", "GB"], ["usa", "US"], ["сша", "US"], ["рф", "RU"],
    ["голландия", "NL"], ["великобритания", "GB"], ["turkey", "TR"],
  ]);
  for (const code of regions) index.set(code.toLowerCase(), code);
  if (typeof Intl.DisplayNames === "function") {
    for (const locale of ["ru", "en"]) {
      const names = new Intl.DisplayNames(locale, { type: "region" });
      for (const code of regions) {
        const name = names.of(code);
        if (name) index.set(normalize(name), code);
      }
    }
  }
  return index;
}

let countryCodes: Map<string, string> | undefined;

export function happUrl(
  url: string,
  server: Pick<ServerPublicResponse, "country" | "city"> | null,
) {
  if (!server || !/^(?:hysteria2|hy2):\/\//i.test(url)) return url;

  const country = server.country.replace(/^(?:\p{Regional_Indicator}{2}\s*)+/u, "").trim();
  // Номер узла (например, «Германия2») нужен в названии, но не для поиска страны.
  const name = normalize(country.replace(/[\s#№_-]*\d+$/, ""));
  countryCodes ??= regionIndex();
  const code = countryCodes.get(name);
  if (!code) return url;

  const flag = String.fromCodePoint(
    ...Array.from(code, (letter) => 0x1f1e6 + letter.charCodeAt(0) - 65),
  );
  const location = [country, server.city.trim()].filter(Boolean).join(" · ");
  // Не пересобираем URL: учётные данные и параметры подключения остаются как есть.
  return url.split("#", 1)[0] + "#" + encodeURIComponent(`${flag} ${location}`);
}
