# Prime Number Checker in C

## Overview

A C program that determines whether a positive integer is a prime number using trial division.

The program uses loops, conditional statements, the modulo operator, and an optimized divisor search.

## Mathematical Principle

A prime number is a natural number greater than 1 that has exactly two distinct positive divisors: 1 and itself.

Examples:
- 2, 3, 5, 7, 11, 13 are prime numbers.
- 4, 6, 8, 9, 10, 12 are not prime numbers.

## How It Works

The program follows these steps:

1. Ask the user to enter a positive integer.
2. Reject the input if it is less than or equal to zero.
3. Handle the special cases:
   - 1 is not prime.
   - 2 is prime.
4. Test whether the number is divisible by any integer starting from 2.
5. If a divisor is found, the number is not prime.
6. Otherwise, the number is prime.

## Algorithm Optimization

Instead of testing every integer from 2 to N-1, the program only checks divisors while:

`i * i <= N`

This is based on the mathematical property that if a number N has a divisor greater than its square root, it must also have a corresponding divisor smaller than its square root.

Therefore, checking divisors up to the square root is sufficient.

The program also uses `break` to exit the loop immediately when a divisor is found.

## Time and Space Complexity

- **Time Complexity:** O(√N) — in the worst case, the program checks divisors up to the square root of N.
- **Space Complexity:** O(1) — the program uses a fixed number of variables.

## Example Executions

**Example 1:**
```text
Entrez un entier : 7
Le nombre 7 est premier.
```

**Example 2:**
```text
Entrez un entier : 9
Le nombre 9 n'est pas premier.
```

**Example 3:**
```text
Entrez un entier : 1
Le nombre 1 n'est pas premier.
```

## Concepts Practiced

- C programming fundamentals
- Variables and data types
- `do...while` loops
- `for` loops
- `switch...case`
- `if...else` statements
- Modulo operator (`%`)
- Loop optimization
- Basic number theory

## Author

**ADAM EL AMRANI**

Computer Engineering Student

[GitHub Profile](https://github.com/adamelamrani3004-alt)
