import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addToLine,
  compactCart,
  MAX_QUANTITY_PER_LINE,
  mergeCarts,
  setLine,
  subtractLines,
  toLines,
} from "../src/lib/cart.js";

// Cart keys are product ObjectIds
const A = "64b7f0c2a1b2c3d4e5f60001";
const B = "64b7f0c2a1b2c3d4e5f60002";
const C = "64b7f0c2a1b2c3d4e5f60003";

describe("cart helpers", () => {
  it("drops empty lines and clamps quantities", () => {
    assert.deepEqual(compactCart({ [A]: { M: 0, L: 2 }, [B]: { S: 0 }, [C]: { XL: 99 } }), {
      [A]: { L: 2 },
      [C]: { XL: MAX_QUANTITY_PER_LINE },
    });
  });

  it("ignores empty product ids and sizes", () => {
    assert.deepEqual(compactCart({ "": { M: 1 }, [A]: { "": 2 } }), {});
  });

  it("drops keys that aren't product ids or size codes", () => {
    assert.deepEqual(
      compactCart({ $where: { M: 1 }, "a.b": { M: 1 }, nope: { M: 1 }, [A]: { $gt: 1, "M.L": 1, XXL: 1 }, [B]: 5 }),
      { [A]: { XXL: 1 } },
    );
    assert.deepEqual(compactCart(null), {});
  });

  it("adds to and sets a line", () => {
    const cart = addToLine({}, A, "M", 2);
    assert.deepEqual(addToLine(cart, A, "M", 1), { [A]: { M: 3 } });
    assert.deepEqual(setLine(cart, A, "M", 0), {});
  });

  it("merges a guest cart into a user cart by summing lines", () => {
    assert.deepEqual(mergeCarts({ [A]: { M: 1 } }, { [A]: { M: 2, L: 1 }, [B]: { S: 1 } }), {
      [A]: { M: 3, L: 1 },
      [B]: { S: 1 },
    });
  });

  it("subtracts purchased lines and keeps items added since", () => {
    const cart = { [A]: { M: 3, L: 1 }, [B]: { S: 1 } };
    const bought = [
      { productId: A, size: "M", quantity: 2 },
      { productId: B, size: "S", quantity: 4 },
      { productId: C, size: "S", quantity: 1 },
    ];
    assert.deepEqual(subtractLines(cart, bought), { [A]: { M: 1, L: 1 } });
    // Settling the same order twice can't take more than the cart holds
    assert.deepEqual(subtractLines(subtractLines(cart, bought), bought), { [A]: { L: 1 } });
  });

  it("flattens to lines", () => {
    assert.deepEqual(toLines({ [A]: { M: 1, L: 2 } }), [
      { productId: A, size: "M", quantity: 1 },
      { productId: A, size: "L", quantity: 2 },
    ]);
  });
});
