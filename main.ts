// Shadow-price ceiling bidder for the BotArena sealed-bid delivery duel.
//
// Short note on how the bid is chosen
// -----------------------------------
// Capacity, not orders, is the scarce resource: a bot holds 24 units for
// 30 orders whose sizes average three units, so roughly three quarters of
// the units on offer can never be carried. Every unit spent early is a
// unit that cannot take a later order, and later orders are just as likely
// to carry a fat ceiling on a small size. So this strategy prices its own
// capacity before it prices the order.
//
// For each moment it computes a shadow price lambda, in points per
// capacity unit: lambda = 6.0 * max(0, 1 - capacity / (3 * ordersLeft))^1.5,
// where ordersLeft counts the current order. When capacity is plentiful
// against the orders that remain, lambda collapses toward zero and almost
// any profitable order is worth taking. When capacity is scarce, lambda
// rises toward 6.0 points a unit, on top of the 3 points a unit the arena
// charges, and only orders whose ceiling clears (3 + lambda) * size earn
// a bid at all. On the final order there is no future to save capacity
// for, so lambda is exactly zero and any ceiling above cost is taken.
//
// Orders that clear the gate are bid at the ceiling from seat 1, where the
// fixed seat priority wins equal bids, and at one point under the ceiling
// from seat 2, where an equal bid would lose. The sweep behind these
// constants (a local duel simulator against eight opponent archetypes:
// cost-plus-one, ceiling, midpoint, uniform-random, big-orders-only,
// capacity-aware, ceiling-minus-two, and pass-half) found that shading
// further only surrendered margin: the gate, not the shade, is what
// protects profit, because the orders worth winning are the ones whose
// ceiling per unit is far above cost, and those are won at the ceiling
// against every archetype except the ones bidding near cost, which no
// profitable shade beats anyway.
//
// Validity is guarded before any of that arithmetic: if the size exceeds
// the capacity left, or the ceiling is not above 3 * size, no valid bid
// exists and the answer is pass. Every bid emitted is clamped into
// [3 * size + 1, ceiling], a whole number, so no answer can be invalid.
// The strategy is a pure function of the five numbers on the line: no
// clock, no randomness, no state carried between moments, so two runs on
// the same input write the same bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LAMBDA_MAX = 6.0;
const LAMBDA_EXPONENT = 1.5;
const COST_PER_UNIT = 3;
const ORDERS_PER_DUEL = 30;
const MEAN_ORDER_SIZE = 3;

interface Moment {
  order: number;
  size: number;
  ceiling: number;
  capacity: number;
  seat: number;
}

// Points per capacity unit that keeping the unit is worth, given how much
// capacity remains against how many orders are still to come.
function shadowPrice(order: number, capacity: number): number {
  const ordersLeft = ORDERS_PER_DUEL + 1 - order;
  if (ordersLeft <= 1) return 0;
  const cover = capacity / (MEAN_ORDER_SIZE * ordersLeft);
  const scarcity = Math.max(0, 1 - cover);
  return LAMBDA_MAX * Math.pow(scarcity, LAMBDA_EXPONENT);
}

function decide(m: Moment): string {
  const floor = COST_PER_UNIT * m.size + 1;
  // No valid bid exists: the order does not fit, or its ceiling does not
  // clear the cost of carrying it. Passing is the only right answer.
  if (m.size > m.capacity || m.ceiling < floor) return "pass";
  // The gate: the ceiling must beat cost plus the shadow price of the
  // capacity this order would consume. Otherwise the units are worth
  // more kept for a later order than spent here.
  const gate = (COST_PER_UNIT + shadowPrice(m.order, m.capacity)) * m.size;
  if (m.ceiling <= gate) return "pass";
  // Seat 1 wins equal bids, so it can ask the full ceiling; seat 2 must
  // come one point under to win the same tie.
  const ask = m.seat === 1 ? m.ceiling : m.ceiling - 1;
  const bid = Math.max(floor, Math.min(m.ceiling, ask));
  return String(bid);
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const files = readdirSync(inputDir).filter((f) => f.endsWith(".in"));
  if (files.length !== 1) throw new Error("expected exactly one input file");
  const id = files[0].slice(0, -3);
  const lines = readFileSync(join(inputDir, files[0]), "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "");
  const n = parseInt(lines[0], 10);
  const answers: string[] = [];
  for (let i = 0; i < n; i++) {
    const [order, size, ceiling, capacity, seat] = lines[i + 1]
      .trim()
      .split(/\s+/)
      .map((x) => parseInt(x, 10));
    answers.push(decide({ order, size, ceiling, capacity, seat }));
  }
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(process.env.MAKEFUN_OUTPUT_DIR || "/output", id + ".out"), answers.join("\n") + "\n");
}

main();
