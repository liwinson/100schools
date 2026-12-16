<a id="section-036"></a>

## Humanpower cost assumptions and tariff snapshots

Public section: https://hundred-schools-system-zero.wnsn.chatgpt.site#benchmarks/humanpower

Illustrative defaults in nominal USD: learner time $30/hour, electricity $0.15/kWh, and 0 minutes of paid teacher feedback at $50/hour. Local PC prices are illustrative and spread over 4 years at 1000 active hours each. Hosted tariffs are snapshots, not measured costs.

| Checkpoint | Model | Input | Output | Cached input | Cache writes | Tariff date | Source and scope |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2021 | GPT-3 Davinci | 60 | 60 | — | — | 2022-08-22 | Published pre-cut Davinci rate; billed together. https://community.openai.com/t/the-openai-api-is-now-more-affordable/20432 |
| 2022 | GPT-3.5 Turbo | 2 | 2 | — | — | 2023-03-01 | Later API launch rate as a proxy for the 2022 ChatGPT checkpoint, not a 2022 API price. https://openai.com/index/introducing-chatgpt-and-whisper-apis/ |
| 2023 | GPT-4 Turbo | 10 | 30 | — | — | 2023-11-06 | DevDay launch tariff. https://openai.com/index/new-models-and-developer-products-announced-at-devday/ |
| 2024 | OpenAI o1 pro | 150 | 600 | — | — | 2026-11-25 | Later o1-pro API tariff as a proxy for the 2024 ChatGPT checkpoint, not a 2024 API price. https://developers.openai.com/api/docs/models/o1-pro |
| 2025 | Claude Opus 4.5 | 5 | 25 | 0.5 | 6.25 | 2026-11-25 | Standard API with 5-minute cache writes. https://platform.claude.com/docs/en/build-with-claude/prompt-caching |
| 2026 | GPT-6.2 Astra | 8 | 40 | 0.4 | 10 | 2026-11-25 | Standard short-context API with 30-minute cache writes. https://developers.openai.com/api/docs/models/gpt-6.2-astra |

All tariffs above are USD per million tokens. Assumed whole-PC prices: 2019 $3800; 2020 $3000; 2021 $3000; 2022 $3500; 2023 $3500; 2024 $3500; 2025 $4400; 2026 $4400.
