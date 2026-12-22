# Say-Less API

Endpoint inventory generated from the route registrations in the Go backend
(`meta/scripts/gen_api_md.py`). Request/response schemas are documented per endpoint as they are reviewed;
see the handler named in each row for the authoritative contract.

## Authentication
Authenticated endpoints require `Authorization: Bearer <token>`.

## Endpoints

| Method | Path | Auth | Rate limit | Handler |
|---|---|---|---|---|
| POST | `/api/generate` | no | none | `h.Generate` |
| GET | `/api/health` | no | none | `h.Health` |
| POST | `/api/regenerate` | no | none | `h.Regenerate` |
| POST | `/api/search-track` | no | none | `h.SearchTrack` |
| POST | `/api/share` | no | none | `h.SaveShare` |
| GET | `/api/share/:id` | no | none | `h.GetShare` |
| GET | `/api/spotify/callback` | no | none | `h.SpotifyCallback` |
| GET | `/api/spotify/login` | no | none | `h.SpotifyLogin` |
| POST | `/api/spotify/playlist` | no | none | `h.CreatePlaylist` |

## Errors
Errors are JSON. The target shape (constitution 2.2) is:
```json
{ "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [{ "field": "email", "reason": "..." }] } }
```
