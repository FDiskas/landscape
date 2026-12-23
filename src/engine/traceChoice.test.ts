import { beforeEach, describe, expect, test } from "bun:test";
import type { Frame } from "./frame";
import { TraceChoice, type TraceScope } from "./traceChoice";

const at = (altitude: number) => ({ scene: { crowns: "solid" }, camera: { altitude } }) as Frame;
const GROUND = at(1);
const DESCENDING = at(50);
const SPACE = at(20_000);

let started: TraceScope[];
let finished: Set<TraceScope>;

function choice(compilesAhead: boolean): TraceChoice<TraceScope> {
  return new TraceChoice<TraceScope>({
    build: (scope) => {
      started.push(scope);
      return scope;
    },
    isReady: (scope) => finished.has(scope),
    compilesAhead,
  });
}

beforeEach(() => {
  started = [];
  finished = new Set();
});

describe("TraceChoice", () => {
  test("compiles only the small shader for a view from space on a phone or headset", () => {
    const trace = choice(false);
    expect(trace.find(SPACE)).toBeNull();
    finished.add("planet");
    expect(trace.find(SPACE)).toBe("planet");
    expect(started).toEqual(["planet"]);
  });

  test("starts on the shader for the ground before a descent needs it", () => {
    const trace = choice(false);
    finished.add("planet");
    trace.find(DESCENDING);
    expect(started).toEqual(["planet", "everything"]);
  });

  test("draws space with the shader that is there already", () => {
    const trace = choice(false);
    finished.add("everything");
    trace.find(GROUND);
    expect(trace.find(SPACE)).toBe("everything");
    expect(started).toEqual(["everything"]);
  });

  test("has the shader for the ground ready early on a desktop, but after the one in need", () => {
    const trace = choice(true);
    trace.find(SPACE);
    expect(started).toEqual(["planet"]);
    finished.add("planet");
    trace.find(SPACE);
    expect(started).toEqual(["planet", "everything"]);
  });

  test("never draws the ground with the small shader", () => {
    const trace = choice(true);
    finished.add("planet");
    expect(trace.find(GROUND)).toBeNull();
  });

  test("offers a desktop a draft of the ground while the full shader compiles", () => {
    const trace = choice(true);
    finished.add("draft");
    expect(trace.find(GROUND)).toBeNull();
    expect(trace.findDraft(GROUND)).toBe("draft");
  });

  test("has no draft before its shader is there", () => {
    expect(choice(true).findDraft(GROUND)).toBeNull();
  });

  test("spares a phone or headset the shader for drafts", () => {
    const trace = choice(false);
    finished.add("draft");
    expect(trace.findDraft(GROUND)).toBeNull();
    expect(started).toEqual([]);
  });

  test("has no draft of a view from space, whose own shader is small", () => {
    const trace = choice(true);
    finished.add("draft");
    expect(trace.findDraft(SPACE)).toBeNull();
    expect(started).toEqual([]);
  });

  test("shares the draft between all crown models", () => {
    const trace = choice(true);
    trace.findDraft(GROUND);
    trace.findDraft({ ...GROUND, scene: { ...GROUND.scene, crowns: "volume" } });
    expect(started).toEqual(["draft"]);
  });
});
