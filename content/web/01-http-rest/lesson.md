# HTTP and REST

Your Angular app and your Spring Boot API talk over HTTP. Understanding it makes debugging much faster (open the browser's **Network** tab), and it's a guaranteed interview topic.

## What happens when you type a URL and press Enter

1. **DNS:** the browser resolves `shop.com` to an IP address (from caches, then DNS servers).
2. **TCP connection:** to that IP on port 443 (HTTPS) or 80 (HTTP).
3. **TLS handshake** (HTTPS): agree on encryption and verify the server's certificate.
4. **HTTP request:** `GET / HTTP/1.1` with headers (Host, cookies, Accept…).
5. **Server:** load balancer → app server (e.g. Spring Boot) → database → builds the response.
6. **HTTP response:** a status code, headers and a body (HTML/JSON).
7. **Browser renders:** parses HTML, fetches CSS/JS/images (more requests), runs JS (e.g. Angular boots).

## Anatomy of a request and a response

```
POST /api/orders HTTP/1.1                    ← method, path, version
Host: shop.com
Content-Type: application/json               ← format of the body I'm sending
Authorization: Bearer eyJhbGciOi...          ← who I am

{"productId": 42, "qty": 2}                  ← body
```

```
HTTP/1.1 201 Created                         ← status
Content-Type: application/json
Location: /api/orders/981

{"id": 981, "status": "PLACED"}
```

## Methods

| Method | Meaning | Safe? | Idempotent? | Has a body? |
|---|---|---|---|---|
| `GET` | Read | Yes | Yes | No |
| `POST` | Create / trigger an action | No | **No** | Yes |
| `PUT` | Replace the whole resource | No | Yes | Yes |
| `PATCH` | Update part of a resource | No | Not guaranteed | Yes |
| `DELETE` | Remove | No | Yes | Usually no |

- **Safe:** doesn't change anything on the server.
- **Idempotent:** doing it once or 10 times leaves the server in the same state. Sending the same `POST /orders` twice creates **two** orders, which is why payment buttons get disabled after one click.

## Status codes

| Range | Meaning | Common ones |
|---|---|---|
| 2xx | Success | `200 OK`, `201 Created`, `204 No Content` |
| 3xx | Redirect | `301 Moved Permanently`, `304 Not Modified` |
| 4xx | **Client** error | `400 Bad Request`, `401 Unauthorized` (not logged in), `403 Forbidden` (logged in, not allowed), `404 Not Found`, `409 Conflict`, `422 Unprocessable` |
| 5xx | **Server** error | `500 Internal Server Error`, `502 Bad Gateway`, `503 Service Unavailable` |

> **Interview:** 401 vs 403: **401** = "I don't know who you are" (missing or invalid token). **403** = "I know who you are, but you're not allowed".

## REST URL design

Use **nouns** for resources; the HTTP method is the verb.

| Good | Bad |
|---|---|
| `GET /api/employees` | `GET /api/getAllEmployees` |
| `GET /api/employees/7` | `GET /api/employee?id=7&action=get` |
| `POST /api/employees` | `POST /api/createEmployee` |
| `GET /api/departments/10/employees` | |
| `GET /api/employees?dept=10&page=2&size=20` | filters and paging in query parameters |

In Spring Boot:

```java
@RestController
@RequestMapping("/api/employees")
class EmployeeController {
    @GetMapping("/{id}")
    Employee get(@PathVariable long id) { ... }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    Employee create(@RequestBody @Valid EmployeeDto dto) { ... }
}
```

## Statelessness, cookies and CORS

- **REST is stateless:** every request carries everything needed (for example a JWT in the `Authorization` header), so any server instance can handle it.
- **CORS:** when Angular on `localhost:4200` calls Spring on `localhost:8080`, the browser blocks it unless the server sends `Access-Control-Allow-Origin`. For non-simple requests the browser first sends an `OPTIONS` **preflight**. The server must allow the origin; changing the Angular code can't fix it.
