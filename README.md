# CSE 3811 Artificial Intelligence: study guide

**An interactive guide to the first half of the AI course: agents, search, local search, constraint satisfaction and games. Every algorithm runs step by step on any graph you draw, and the real exam questions from four midterms and two class tests are solved with the question exactly as printed.**

### [Open the guide: spicyfalcon619.github.io/cse3811-ai-guide](https://spicyfalcon619.github.io/cse3811-ai-guide/)

[![Live site](https://img.shields.io/badge/live%20site-open%20the%20guide-2F5BD3)](https://spicyfalcon619.github.io/cse3811-ai-guide/)
[![Test and deploy](https://github.com/SpicyFalcon619/cse3811-ai-guide/actions/workflows/pages.yml/badge.svg)](https://github.com/SpicyFalcon619/cse3811-ai-guide/actions/workflows/pages.yml)
![Algorithms](https://img.shields.io/badge/algorithms-10-8EADFF)
![Midterms solved](https://img.shields.io/badge/midterms%20solved-4-2D766E)
![Class tests](https://img.shields.io/badge/class%20tests-2-A4640A)

Nothing to install and nothing to sign up for: open the link and follow the pages in order.

![The start page of the AI guide](docs/screenshots/start.png)

## Quick links for the exam

| I want to&hellip; | Go to |
| --- | --- |
| Learn search from zero | [The one loop](https://spicyfalcon619.github.io/cse3811-ai-guide/#loop), then [breadth-first search](https://spicyfalcon619.github.io/cse3811-ai-guide/#bfs) |
| Draw my own graph, tree or constraint problem | [Simulator lab](https://spicyfalcon619.github.io/cse3811-ai-guide/#lab) |
| See the real exam questions solved | [Past paper answers](https://spicyfalcon619.github.io/cse3811-ai-guide/#papers) |
| Know what kinds of question to expect | [What gets asked](https://spicyfalcon619.github.io/cse3811-ai-guide/#qtypes) |
| Revise the short written questions | [Theory questions](https://spicyfalcon619.github.io/cse3811-ai-guide/#th-map) |
| Test myself quickly | [Quick check](https://spicyfalcon619.github.io/cse3811-ai-guide/#quiz) and [pairs to double-check](https://spicyfalcon619.github.io/cse3811-ai-guide/#pairs) |

## Start studying

- **New to search?** Follow [the search loop](https://spicyfalcon619.github.io/cse3811-ai-guide/#loop), then step through [breadth-first search](https://spicyfalcon619.github.io/cse3811-ai-guide/#bfs) and watch how the queue changes.
- **Trying an example of your own?** Draw a graph or tree in the [simulator lab](https://spicyfalcon619.github.io/cse3811-ai-guide/#lab), set the costs and heuristics, and step through the resulting trace.
- **Preparing for the midterm?** Practise [Q1–Q5 from Fall 2025, Spring 2026 and Summer 2026](https://spicyfalcon619.github.io/cse3811-ai-guide/#papers), then check your understanding with the [quiz](https://spicyfalcon619.github.io/cse3811-ai-guide/#quiz).

## Course coverage

| Topic | What you can learn and practise |
| --- | --- |
| [Intelligent agents](https://spicyfalcon619.github.io/cse3811-ai-guide/#agents) | Describe an agent’s environment, apply PEAS, and formulate a search problem. |
| [Uninformed search](https://spicyfalcon619.github.io/cse3811-ai-guide/#bfs) | Trace BFS, DFS, uniform-cost, depth-limited, iterative deepening and bidirectional search. Compare tree search with graph search. |
| [Informed search](https://spicyfalcon619.github.io/cse3811-ai-guide/#heuristic) | Check heuristics for admissibility and consistency. Compare greedy best-first search, A\*, IDA\*, RBFS and SMA\*. |
| [Local search](https://spicyfalcon619.github.io/cse3811-ai-guide/#local) | Follow hill climbing on an 8-queens board and explore how simulated annealing accepts moves. |
| [Constraint satisfaction](https://spicyfalcon619.github.io/cse3811-ai-guide/#csp) | Trace map colouring with backtracking, forward checking, arc consistency, and the MRV and LCV heuristics. |
| [Games](https://spicyfalcon619.github.io/cse3811-ai-guide/#games) | Evaluate a game tree with minimax and watch alpha-beta pruning skip branches. |

Every topic page has a quick lesson and a full lesson with diagrams, worked traces and the reasoning behind each result. A separate [Theory section](https://spicyfalcon619.github.io/cse3811-ai-guide/#th-map) has model answers for the short written questions, including every past theory question word for word. The [past paper answers](https://spicyfalcon619.github.io/cse3811-ai-guide/#papers) show the question exactly as printed, for all four midterms (Summer 2025, Fall 2025, Spring 2026 and Summer 2026) and both class tests.

The simulator lab runs all ten algorithms (BFS, DFS, UCS, DLS, IDS, Greedy, A\*, IDA\*, RBFS and SMA\*) on any example graph or one you draw, and has click-to-build editors for your own game trees (minimax and alpha-beta) and your own constraint problems, and SMA\* adds a memory limit you choose, with the memory slots and the values each parent remembers. The visualisers let you step forward and back to see which path the algorithm expands, how the queue or stack changes, and how to write the final path, cost and expansion order. The guide saves your progress and theme choice in your browser.

![A lesson page with a step-by-step visualiser](docs/screenshots/lesson.png)

![The simulator lab: any algorithm on any graph](docs/screenshots/simulator.png)

![A past paper question as printed, with the answer underneath](docs/screenshots/past-papers.png)

## Build and test locally

Use Python 3.12 or later and Node.js. The build and tests use their standard libraries.

```sh
node tests/engine.test.js
node tests/beyond.test.js
python build.py
```

Open `dist/index.html` in your browser. The build bundles the lessons, styles and scripts into that one file.

## Repository layout

| Path | Purpose |
| --- | --- |
| `src/pages.html`, `src/data.js` | Pages, worked past papers, quiz and walkthrough data |
| `src/lessons/`, `src/theory.txt` | The full lessons (one block per page) and the theory questions and model answers |
| `visuals.py`, `theorygen.py` | The SVG diagrams in the lessons and the generator for the theory pages |
| `src/engine.js`, `src/ui.js` | Path search, navigation and search visualisers |
| `src/beyond-engine.js`, `src/beyond-ui.js` | Games, constraint satisfaction and local-search visualisers |
| `src/editor.js` | Graph and tree editor |
| `src/style.css`, `src/dropdown.js` | Themes, layout and form controls |
| `tests/`, `build.py` | Checks against worked examples and the static HTML build |

The tests compare algorithm results with examples worked by hand from the course slides and past papers. For Fall 2025 Q3, for example, A\* returns cost 6 in tree-search mode and 7 in graph-search mode with the question’s inconsistent heuristic.

## GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) tests, builds and deploys the guide on pushes to `main`. It can also be run manually. [Deployment history](https://github.com/SpicyFalcon619/cse3811-ai-guide/actions/workflows/pages.yml)

## Related

- [CSE 3421 Software Engineering guide](https://spicyfalcon619.github.io/cse3421-se-guide/): every idea in everyday words, comparisons and the real midterm questions.
- [CSE 3313 Computer Architecture guide](https://spicyfalcon619.github.io/cse3313-ca-guide/): MIPS, performance and arithmetic, with runnable listings.

## Author

Made by Ahmad Maruf Hossain ([@SpicyFalcon619](https://github.com/SpicyFalcon619)), CSE, United International University.
