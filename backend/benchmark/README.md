# Benchmark

This folder has 120 small JavaScript cases to measure how well the 12 detectors work.
Each category has 10 cases: 5 vulnerable and 5 safe.

The cases are vulnerable code on purpose. The runner only reads them as text and parses them. Never run them with node, eval or anything similar.

## Run it

From the repo root:

```
npm run benchmark --workspace=backend
```

It prints, for each category, the true positives (VP), false negatives (FN), false positives (FP), true negatives (VN), precision, recall and F1. For the total precision and recall it also prints the 95 % Wilson interval: the range where the real value probably is, given the number of cases.

The full result, case by case, is saved in `backend/benchmark/resultados.json`. Git ignores this file.

## How a case is scored

- A vulnerable case is a VP if at least one finding has the type of its folder. If not, it is a FN.
- A safe case is a VN only if it produces no findings at all. Any finding, of any type, makes it a FP.

## Add a case

1. Add a `.js` file in `casos/<TYPE>/`, for example `casos/SQL_INJECTION/11-vulnerable.js` or `casos/SQL_INJECTION/12-seguro.js`. Use the next free number.
2. The first line must be `// caso: <short description>`.
3. If you know the detectors can not see the problem today, add a second line: `// limitacion: <why>`. The case still counts as a miss. The line only marks it.
4. Keep the case short and realistic (Express code, 5 to 20 lines).

The runner stops with an error if a file name or the first line is wrong, or if a case has a syntax error.

## Check for regressions

```
npm run benchmark:check --workspace=backend
```

It compares the results with `baseline.json`. It fails if, in any category, the VP go down or the FP go up. Improvements are only reported. Run it before you commit changes to the detectors or to the cases.

## Update the baseline

Only on purpose, for example after a detector gets better or after you add cases:

```
npm run benchmark --workspace=backend -- --actualizar-baseline
```

Then check the diff of `baseline.json` and commit it together with the change that explains it.
