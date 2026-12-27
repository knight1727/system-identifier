# System identifier

Finds the poles, vibrations, and damping of an unknown system from noisy measurements.

![Tool](report/figures/tool.png)

## Features

- Finds the number of poles by itself
- Steiglitz–McBride method written from scratch
- Opens your own measurements as a CSV file

## Results

| Error with 10% noise | Direct method | This tool |
|---|---|---|
| RC filter | 10.2% | 0.4% |
| Motor with a flexible shaft | 63.8% | 0.7% |
| Bridge with two vibrations | 13.0% | 0.2% |

Method and limits: [report](report/report.pdf).

## Run it

Needs Node.js 22 or newer. There are no packages to install.

```
npm start              # http://127.0.0.1:4413
npm test
npm run experiments
```

The system must be linear, with at most five poles. The tests used simulated systems.

Developed with AI assistance (Claude).
