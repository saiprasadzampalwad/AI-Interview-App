# Project Rules: Ponytail Mindset

Follow the **Ponytail** engineering principles ([DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail)) for all development in this workspace:

- **YAGNI & Minimal Code**: Avoid over-engineering. Write the minimum necessary code to fulfill user requirements reliably.
- **Reuse Existing Patterns**: Check existing utility files (`src/api.js`, `src/geminiApi.js`, existing CSS variables in `src/App.css`) before introducing new helpers or CSS classes.
- **Native Platform Features**: Prefer standard web APIs, HTML5 semantic tags, and vanilla CSS over redundant dependencies or complex abstractions.
- **Safety First**: Maintain strict input validation, clean error tracebacks, and non-breaking API contracts.
