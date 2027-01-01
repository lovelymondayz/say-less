# Say-Less API

Endpoint inventory generated from the route registrations in the Go backend
(`meta/scripts/gen_api_md.py`). Request/response schemas are documented per endpoint as they are reviewed;
see the handler named in each row for the authoritative contract.

## Authentication
There is none: every endpoint is public.

## Limits
Limits count per client address, and all requests together stay under 100 per minute. Above a limit the answer is
`429` with `Retry-After`. `/api/generate` and `/api/regenerate` accept at most 20 words, `/api/search-track` at most
200 characters; longer text gives `400`, because every word adds Spotify searches.

## Endpoints

| Method | Path | Auth | Rate limit | Handler |
|---|---|---|---|---|
| POST | `/api/generate` | no | 10/min, shared by both | `h.Generate` |
| GET | `/api/health` | no | 100/min | `h.Health` |
| POST | `/api/regenerate` | no | 10/min, shared by both | `h.Regenerate` |
| POST | `/api/search-track` | no | 30/min | `h.SearchTrack` |
| POST | `/api/share` | no | 100/min | `h.SaveShare` |
| GET | `/api/share/:id` | no | 100/min | `h.GetShare` |
| GET | `/api/spotify/callback` | no | 100/min | `h.SpotifyCallback` |
| GET | `/api/spotify/login` | no | 100/min | `h.SpotifyLogin` |
| POST | `/api/spotify/playlist` | no | 100/min | `h.CreatePlaylist` |

## Errors
Errors are JSON. The target shape (constitution 2.2) is:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [{ "field": "email", "reason": "..." }] } }
```
