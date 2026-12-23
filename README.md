# Night Crew — Night Shift Hackathon

A small Omega agent crew that does the boring docs-drift chore overnight, unattended.

- Scout agent scans the repo every 5 minutes for TODO/FIXME markers, scaffold placeholder text, and broken local links.
- Each cycle hands off through the Omega agent spec (`omega.agent.json`, echo model, no paid API key).
- Reporter agent writes `runs/morning-report.md` and saves crash-safe state to `runs/state.json`.
- Pull-the-plug test: kill the process mid-run, restart `node crew.mjs`, it logs RESUMED and continues from the saved cycle without repeating finished work.
- Timestamped log: `runs/night-shift.log`.

Built with Tirion (Sonar coding agent) and run on Omega (Future AGI). SonarQube Cloud quality gate on main.

## Run
```bash
npm install
node crew.mjs
```
