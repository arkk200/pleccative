# Pleccative

![Pleccative number sign diagram](assets/pleccative.png)

A TypeScript implementation of **pleccative numbers**, usable from both JavaScript and TypeScript.

Pleccative numbers have three signs instead of two: positive (`+`), negative (`-`) and pleccative (`|`).

Pleccative numbers began as an internet meme, so there is no canonical definition. This library adopts the rule set used by the Python [`pleccative`](https://pypi.org/project/pleccative/) package (see [Credits](#credits)). Picture the three signs as spokes 120° apart: multiplying by `-1` turns a value one spoke forward, and adding two values with different signs makes them cancel.

## Installation

```bash
npm install pleccative
# or
yarn add pleccative
# or
pnpm add pleccative
```

Ships ESM and CommonJS builds with bundled type declarations.

## Usage

JavaScript and TypeScript have no operator overloading, so operators are methods.

```ts
import { Pleccative } from "pleccative";

const x = new Pleccative("|4"); // from a string
const y = new Pleccative(3); // from a plain number
const z = new Pleccative(6, "-"); // from a magnitude and a sign

x.mul(y).toString(); // "|12"   (| × + = |)
x.mul(z).toString(); // "+24"   (| × - = +)
x.mul(x).toString(); // "-16"   (| × | = -)
y.add(x).toString(); // "|1"    (different signs subtract magnitudes, keep the larger one's sign)
z.neg().toString(); // "|6"     (rotate - one step forward)
x.tilde().toString(); // "-4"   (rotate | two steps forward)
z.div(x).toString(); // "|1.5"  (the exact inverse of multiplication)
z.pow(2).toString(); // "|36"   (- × - = |)
```

## How signs work

Each sign is a position on a cycle of three: `+` is 0, `-` is 1 and `|` is 2. Positions wrap around, so after 2 comes 0 again (this is what "modulo 3" means).

| Sign | `+` | `-` | `\|` |
| :---: | :---: | :---: | :---: |
| **Position** | 0 | 1 | 2 |

- **Multiplication** adds the positions: `|` × `-` is 2 + 1 = 3, which wraps to 0, so the result is `+`.
- **Division** subtracts them: `+` ÷ `-` is 0 − 1 = −1, which wraps to 2, so the result is `|`.
- **Rotation** works the same way: `neg()` adds 1 and `tilde()` adds 2.

The table below lists every combination.

### Sign multiplication

| × | `+` | `-` | `\|` |
| :---: | :---: | :---: | :---: |
| **`+`** | `+` | `-` | `\|` |
| **`-`** | `-` | `\|` | `+` |
| **`\|`** | `\|` | `+` | `-` |

### Sign division

| ÷ | `+` | `-` | `\|` |
| :---: | :---: | :---: | :---: |
| **`+`** | `+` | `\|` | `-` |
| **`-`** | `-` | `+` | `\|` |
| **`\|`** | `\|` | `-` | `+` |

## API

| Expression | This library | Description |
| --- | --- | --- |
| - | `new Pleccative(x)` | From a number or a string such as `"+3"`, `"-2.5"`, `"\|4"` |
| - | `new Pleccative(m, s)` | From a non-negative magnitude and a sign (`"+"`, `"-"`, `"\|"`) |
| `-a` | `a.neg()` | Multiply by `-1` (120° rotation) |
| `~a` | `a.tilde()` | Multiply by `\|1` (240° rotation) |
| `a + b` | `a.add(b)` | Pairwise-cancellation addition |
| `a - b` | `a.sub(b)` | `a + (-b)` |
| `a \| b` | `a.pleccate(b)` | `a + (~b)` |
| `a * b` | `a.mul(b)` | Magnitudes multiply, signs add modulo 3 |
| `a / b` | `a.div(b)` | Magnitudes divide, signs subtract modulo 3 |
| `a ** n` | `a.pow(n)` | Integer exponents only |
| `abs(a)` | `a.abs()` | Non-negative magnitude |
| `a == b` | `a.equals(b)` | Value comparison (see below) |

Instances are immutable and expose read-only `magnitude` and `sign` properties. A zero magnitude is always normalised to positive zero.

### Notes

- Use `equals()` to compare values. `+`, `-` and `0` values equal the matching plain number; a `|` value never equals a plain number.
- Pleccative numbers have no total order, so there are no comparison methods like `lessThan`.
- Dividing by zero or raising zero to a negative power throws a `RangeError`.

## Credits

The arithmetic rules (sign rotation, addition, multiplication, division and exponentiation) follow the Python [`pleccative`](https://pypi.org/project/pleccative/) package by [Dave Pearson (davep)](https://github.com/davep), as described in his [documentation](https://pleccative.davep.dev/).

The pleccative numbers meme originated in a post on X by Snowval ([@kittenfacerb](https://x.com/kittenfacerb)).

## License

[MIT](LICENSE)