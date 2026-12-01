import { describe, expect, it } from "vitest";
import { activeFilterCount, buildApiQuery, formatComparison, parseComparison, raceOptionsFor } from "./filters.js";

describe("parseComparison / formatComparison", () => {
    it("reads the API comparison syntax", () => {
        expect(parseComparison("gte2500")).toEqual({ op: "gte", value: "2500" });
        expect(parseComparison("lte0")).toEqual({ op: "lte", value: "0" });
        expect(parseComparison("1800")).toEqual({ op: "eq", value: "1800" });
        expect(parseComparison(null)).toEqual({ op: "gte", value: "" });
    });

    it("writes it back, or nothing without a value", () => {
        expect(formatComparison("gte", "2500")).toBe("gte2500");
        expect(formatComparison("eq", "1800")).toBe("1800");
        expect(formatComparison("lte", "")).toBe("");
        expect(formatComparison("gte", "abc")).toBe("");
    });
});

describe("buildApiQuery", () => {
    it("turns 'legal' into the API format of the chosen format", () => {
        expect(buildApiQuery("fname=ash&legal=1", "goat")).toBe("fname=ash&format=goat");
    });

    it("drops pagination and UI-only params and sorts the rest", () => {
        expect(buildApiQuery("type=Spell+Card&num=48&offset=96&fname=pot", "tcg")).toBe("fname=pot&type=Spell+Card");
    });

    it("returns an empty query when only UI params are set", () => {
        expect(buildApiQuery("sort=new", "tcg")).toBe("");
        expect(buildApiQuery("in=desc", "tcg")).toBe("");
        expect(buildApiQuery("legal=1", "tcg")).toBe("");
    });
});

describe("activeFilterCount", () => {
    it("counts the filters other than the search text and sort", () => {
        expect(activeFilterCount(new URLSearchParams("fname=ash&type=Spell+Card&atk=gte100&sort=new"))).toBe(2);
    });
});

describe("raceOptionsFor", () => {
    it("lists the subtypes that match the card type", () => {
        expect(raceOptionsFor("Spell Card")).toContain("Quick-Play");
        expect(raceOptionsFor("Trap Card")).toEqual(["Normal", "Continuous", "Counter"]);
        expect(raceOptionsFor("Effect Monster")).toContain("Dragon");
        expect(raceOptionsFor("")).toContain("Dragon");
    });
});
