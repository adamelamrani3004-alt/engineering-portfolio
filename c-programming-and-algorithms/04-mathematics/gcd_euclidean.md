# GCD Using Euclidean Algorithm

## 1. Overview

This program calculates the Greatest Common Divisor (GCD), known in French as PGCD (*Plus Grand Commun Diviseur*), of two integers using Euclid's algorithm.

The GCD of two integers is the largest positive integer that divides both numbers without leaving a remainder.

For example:

- GCD(48, 18) = 6
- GCD(24, 36) = 12
- GCD(7, 3) = 1

## 2. Mathematical Principle

The algorithm is based on the following mathematical property:

**GCD(a, b) = GCD(b, a % b)**

This means that the GCD of two integers is equal to the GCD of the second integer and the remainder of their division.

The process is repeated until the remainder becomes zero. At that point, the last nonzero remainder is the GCD.

### Example: GCD(48, 18)

| Step | a | b | Remainder (a % b) |
|---|---:|---:|---:|
| 1 | 48 | 18 | 12 |
| 2 | 18 | 12 | 6 |
| 3 | 12 | 6 | 0 |

When the remainder reaches zero, the algorithm stops.

The GCD is **6**.

## 3. Algorithm

The algorithm follows these steps:

1. Read two integers, a and b.
2. Check whether one or both integers are zero.
3. If exactly one integer is zero, the GCD is the absolute value of the other integer.
4. If both integers are zero, the GCD is undefined.
5. Otherwise, calculate the remainder of a divided by b.
6. Repeat the following operations while the remainder is not zero:
   - Assign b to a.
   - Assign the remainder to b.
   - Calculate the new remainder.
7. Display the absolute value of b as the GCD.

### Pseudocode

```text
Algorithm GCD

Variables:
    a, b, R : Integer

Begin
    Read(a, b)

    If a = 0 AND b = 0 Then
        Write("GCD is undefined")

    Else If a = 0 Then
        Write(abs(b))

    Else If b = 0 Then
        Write(abs(a))

    Else
        R <-- a % b

        While R != 0 Do
            a <-- b
            b <-- R
            R <-- a % b
        EndWhile

        Write(abs(b))
    EndIf

End
```

## 4. Special Cases

The program also handles the following situations:

| Input | Result | Explanation |
|---|---:|---|
| GCD(48, 18) | 6 | Two positive integers |
| GCD(18, 48) | 6 | The first integer is smaller |
| GCD(-48, 18) | 6 | Negative input |
| GCD(0, 18) | 18 | GCD(0, b) = \|b\| |
| GCD(48, 0) | 48 | GCD(a, 0) = \|a\| |
| GCD(0, 0) | Undefined | No greatest positive common divisor |

The `abs()` function is used to ensure that the displayed GCD is nonnegative.

## 5. Complexity Analysis

Euclid's algorithm is efficient because the remainder decreases as the algorithm progresses.

- **Time Complexity: O(log(min(|a|, |b|))):** The number of iterations grows logarithmically with the smaller absolute input.
- **Space Complexity: O(1):** The algorithm uses only three integer variables, regardless of the input size.

## 6. C Concepts Practiced

This exercise demonstrates the use of:

- `if`, `else if` and `else` for conditional execution.
- `while` loops for repetition.
- The modulo operator (`%`) to calculate remainders.
- The `abs()` function to obtain the absolute value of an integer.
- Variable assignments to update values during an algorithm.

## 7. Compilation and Execution

Compile the program using GCC:

```bash
gcc gcd_euclidean.c -o gcd
```

Run it:

```bash
./gcd
```

### Sample Execution

```text
Entrez un entier : 48
Entrez un entier : 18
Le PGCD est 6.
```

---

**Author:** ADAM EL AMRANI  
**Language:** C  
**Category:** Mathematics and Algorithms  
**Algorithm:** Euclidean Algorithm
