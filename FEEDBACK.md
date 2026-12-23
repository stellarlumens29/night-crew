# Feedback — Tirion + Omega

Worked: Omega CLI install and init were fast, echo model runs with no paid key, validate passes. Tirion installer verified signature and doctor output is detailed.
Broke: Tirion headless with local Ollama failed, llama-server binary not found after Ollama install, so the Tirion build session could not complete a tool call. Omega run prints a long stored-skills warning on every cycle.
Missing: a one-command free local model path for Tirion, and a quiet flag for Omega run in loops.
