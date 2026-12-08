import {
  curpBirthDate,
  curpCheckDigit,
  isValidCurp,
  isValidRfc,
  rfcMatchesBirthDate,
} from "./mexican-ids";

describe("CURP", () => {
  it.each([
    "HEGG560427MVZRRL04",
    "GOMC900115HDFRRL01",
    "LOPA050320MJCPRNA1",
    " gomc900115hdfrrl01 ",
  ])("acepta %s", (curp) => {
    expect(isValidCurp(curp)).toBe(true);
  });

  it.each([
    ["dígito verificador incorrecto", "GOMC900115HDFRRL02"],
    ["31 de febrero", "GOMC900231HDFRRL01"],
    ["entidad inexistente", "GOMC900115HXXRRL01"],
    ["incompleta", "GOMC900115"],
  ])("rechaza: %s", (_, curp) => {
    expect(isValidCurp(curp)).toBe(false);
  });

  it("calcula el dígito verificador igual que el backend", () => {
    expect(curpCheckDigit("HEGG560427MVZRRL0")).toBe(4);
  });

  it("obtiene la fecha con el siglo correcto", () => {
    expect(curpBirthDate("GOMC900115HDFRRL01")).toBe("1990-01-15");
    expect(curpBirthDate("LOPA050320MJCPRNA1")).toBe("2005-03-20");
    expect(curpBirthDate("NO-ES-CURP")).toBeNull();
  });
});

describe("RFC", () => {
  it("valida formato de persona física", () => {
    expect(isValidRfc("GOMC900115RL9")).toBe(true);
    expect(isValidRfc("gomc900115rla")).toBe(true);
    expect(isValidRfc("GOM900115RL9")).toBe(false);
  });

  it("compara su fecha con la de nacimiento", () => {
    expect(rfcMatchesBirthDate("GOMC900115RL9", "1990-01-15")).toBe(true);
    expect(rfcMatchesBirthDate("GOMC900115RL9", "1990-01-16")).toBe(false);
  });
});
