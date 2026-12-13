# Global-Proof — Admin dashboard

The administration site for Global-Proof. Only accounts with the **admin** role can sign in.

| Section | What it does |
|---|---|
| Overview | Accounts, reports, devices, open messages; pages, words and errors checked; errors by level and severity; reports per month |
| Users | Search; disable / enable an account (disabling signs it out everywhere); grant or remove admin |
| Reports | Every registered report (details only — documents are never stored); open its verification page; withdraw or restore it |
| Messages | Support messages from the app: reply by email, internal note, answered / closed / reopen |

Arabic, English and Turkish; light and dark; works on phones.

It talks to the same API as the apps (`global-proof-api`), at `/api/` on its own address.

## Development

```bash
npm install
API_DEV_URL=http://127.0.0.1:8000 npm run dev     # /api is forwarded to a running API
```

## Deployment

See [DEPLOY.md](DEPLOY.md).
