# MCP Authorization in 2026: What the 2026-07-28 Spec Changes and How to Secure Your Server

The Model Context Protocol started as a way for a desktop app to launch a local tool. It is now how agents reach remote servers that read databases, send messages and change records on behalf of real users. Once an MCP server can *do* things, "who is calling, and what are they allowed to do" stops being a detail and becomes the whole security story.

The **2026-07-28 revision** of the MCP specification is the biggest authorization update so far. This post explains the model, what changed according to the coverage I could find, and a concrete checklist for building a server you would trust with real data. **A note on sources:** I am working from secondary coverage (vendor, security-press and engineering blogs) and the earlier spec revisions I know, not from the final spec text. Where details matter for your implementation, check the specification itself.

> [!SUMMARY]
> - An MCP server is an **OAuth resource server**: it validates access tokens, it does not issue them.
> - The 2026-07-28 revision reportedly makes the protocol **stateless**, aligns auth more closely with **OAuth 2.1 and OpenID Connect**, deprecates **Dynamic Client Registration** in favour of **Client ID Metadata Documents**, and requires clients to validate the **`iss` parameter** to stop mix-up attacks.
> - Security-press coverage notes that more security decisions now fall to **server developers and platform operators** rather than the protocol.
> - The biggest wins for you: **validate token audience, never pass tokens through, scope per tool, and treat tool output as untrusted.**

## The mental model: three parties

- **MCP client** (inside the agent or host app) that wants to call tools.
- **MCP server** that exposes tools and **protects** them. In OAuth terms it is the *resource server*.
- **Authorization server** that authenticates the user and issues tokens. It may be your identity provider (Entra ID, Okta, Auth0, Keycloak and similar) and is usually *not* the MCP server itself.

The flow, in the form the spec has been converging on since the 2025 revisions:

```mermaid title="MCP authorization flow: discovery, consent, token, call"
sequenceDiagram
  participant C as MCP client
  participant S as MCP server (resource server)
  participant A as Authorization server
  C->>S: Call a tool, no token
  S-->>C: 401 with pointer to protected-resource metadata
  C->>S: Fetch protected-resource metadata
  S-->>C: Which authorization server to use, supported scopes
  C->>A: Fetch authorization-server metadata
  Note over C,A: Client identifies itself (previously Dynamic Client Registration)
  C->>A: Authorization request with PKCE and the target resource
  A-->>C: User consents, code returned (with iss for mix-up protection)
  C->>A: Exchange code for an access token bound to this server
  A-->>C: Access token
  C->>S: Call the tool with the access token
  S->>S: Validate signature, expiry, audience and scopes
  S-->>C: Tool result
```

The pieces that make this work are standard OAuth building blocks: **protected-resource metadata** so a client can discover which authorization server protects a server, **PKCE** so a stolen authorization code is useless, and **resource indicators** so a token is issued for one specific MCP server and not for "anything".

## What changed in 2026-07-28

Coverage from several sources agrees on the headline items. Treat the details as "reported" until you have read the spec:

- **A stateless core.** Protocol-level sessions are gone, which makes remote servers much easier to scale horizontally behind a load balancer. For security this means **every request must carry its own proof of authorization**: you cannot rely on "this connection was authenticated earlier".
- **Closer alignment with OAuth 2.1 and OpenID Connect.** Less MCP-specific auth invention, more reuse of what identity providers already support.
- **Dynamic Client Registration (DCR) deprecated in favour of Client ID Metadata Documents.** Under DCR, every client instance could register itself with an authorization server, which is operationally messy and a source of abuse. The metadata-document approach has a client identify itself with a URL that points to a document describing it.
- **`iss` validation.** Clients must validate the `iss` (issuer) parameter in authorization responses when it is present. This closes a class of **mix-up attacks**, where a client talking to several authorization servers is tricked into sending a code or token to the wrong one. It matters a lot for agents, which routinely talk to many servers.
- **A shift of responsibility.** SecurityWeek's coverage observes that decisions the protocol used to enforce are increasingly delegated to MCP server developers and platform operators. In other words, the spec gives you the building blocks, and **your implementation choices determine your actual security posture.**

One more caveat: sources disagree on release-candidate dates (the final revision is dated 28 July 2026, but I saw conflicting dates for the RC), which is a good reason to read the changelog directly.

## What this means for people building servers

### 1. Validate the audience, every time

A valid token is not enough: it must be valid *for your server*. Check the signature, the expiry, the issuer you expect, and the **audience** (`aud`) claim equal to your server's identifier. A token issued for some other service must be rejected, even if it is perfectly well-formed.

```python
def authorize(request, required_scope):
    token = bearer_token(request)                       # 401 if missing
    claims = jwt_decode(
        token,
        key=jwks_for(ISSUER),                           # keys from your authorization server
        algorithms=["RS256"],
        issuer=ISSUER,
        audience=THIS_SERVER_ID,                        # reject tokens meant for other servers
    )
    if required_scope not in claims.get("scope", "").split():
        raise Forbidden(required_scope)                 # 403 with the scope needed
    return claims
```

### 2. Never pass the client's token through

If your MCP server calls a downstream API on the user's behalf, do not forward the token you received. That is the classic **confused deputy** problem: you would be presenting a credential that was never issued for that downstream service. Use a token exchange or your own service credential, and enforce the user's permissions yourself.

### 3. Scope per tool, not per server

A single `mcp:all` scope turns every tool into an all-or-nothing grant. Design scopes around **capabilities** (`tickets:read`, `tickets:write`, `refunds:create`) and check them per tool. Read tools and destructive tools should not share a scope.

### 4. Treat tool output and tool input as untrusted

An agent reads whatever your tools return, and that content can carry **prompt injection** (an email or web page telling the model to call another tool). Defences:

- Do not return secrets or tokens in results.
- Keep destructive actions behind **explicit confirmation** or a separate high-privilege scope.
- Validate and constrain tool inputs (parameterised queries, allow-lists), never string-concatenate into SQL or shell.
- Limit what any single tool can reach: a "run SQL" tool should connect as a read-only database role.

### 5. Short-lived tokens, rate limits and an audit trail

Short token lifetimes limit the damage of a leak. Per-user and per-tool rate limits blunt abuse. And log **who called which tool with what arguments** (redacting sensitive values), because when an agent does something surprising, that log is the only way to reconstruct why.

### 6. Statelessness cuts both ways

Without sessions, you scale easily and avoid session-fixation style bugs. But anything you used to keep in session state, such as the authenticated user, granted scopes and confirmation state, must now be carried in the token or looked up per request. Design for it up front.

## The enterprise layer: a gateway and a registry

Once a company has more than a handful of MCP servers, the questions change from "is this server secure?" to "which servers can this team use, with whose credentials, and who approved them?". The pattern that is emerging is a **gateway or management layer** in front of servers: a central registry of approved connectors, per-user or per-tenant credentials, policy and logging in one place, and the ability to rotate or revoke access centrally.

> [!EXPERIENCE]
> In my work on agent platforms I built **connector and MCP management** layers, including the integration of bring-your-own-key for the model providers. That experience points at the same conclusion as the spec: the protocol gives you transport and a standard way to authorise, but a real deployment needs a management layer that decides *which* servers are reachable, with *whose* credentials, and what gets logged.

## A checklist for your next MCP server

- Treat the server as an **OAuth resource server**: validate signature, expiry, issuer and **audience** on every request.
- **Never forward** the incoming token to downstream services.
- Define **fine-grained scopes** and check them **per tool**.
- Put **destructive tools** behind confirmation or a distinct scope.
- Run tools with the **least privileges** the underlying system allows (read-only roles, narrow API keys).
- **Never return secrets** in tool results; treat results as untrusted input to the model.
- Use **short-lived tokens**, **rate limits** and **audit logs**.
- Re-read the **spec changelog** for the revision you target, and test against more than one MCP client.

## Frequently asked questions

### What is the MCP 2026-07-28 specification?

It is the July 2026 revision of the Model Context Protocol specification. Coverage describes a stateless core, stronger OAuth 2.1 and OpenID Connect alignment, Client ID Metadata Documents replacing Dynamic Client Registration, and mandatory issuer validation to prevent mix-up attacks.

### Is an MCP server an OAuth authorization server?

No. It is a resource server that validates tokens. An authorization server, often your existing identity provider, authenticates users and issues them.

### What is a mix-up attack?

A client that works with several authorization servers is tricked into sending an authorization code or token to the wrong one. Validating the `iss` parameter in authorization responses lets the client detect that.

### Do I need OAuth for a local MCP server?

Local servers that run on the user's own machine and are not exposed over the network have different threat models, and the spec's authorization flow targets HTTP-based remote servers. Even locally, follow least privilege for the tools you expose.

## Sources and further reading

- [MCP Authorization Spec 2026-07-28: what changed](https://ssojet.com/blog/mcp-authorization-spec-2026-07-28-what-changed.md) (SSOJet)
- [How MCP authorization actually works: OAuth 2.1, resource servers and resource indicators](https://mojoauth.com/blog/how-mcp-authorization-actually-works-oauth-2-1-resource-servers-and-resource-indicators.md) (MojoAuth)
- [New enterprise-ready MCP specification brings new security challenges](https://securityweek.com/new-enterprise-ready-mcp-specification-brings-new-security-challenges) (SecurityWeek)
- [Authorization in MCP 2026-07-28: clarifying trust relationships](https://aaif.io/blog/authorization-in-mcp-2026-07-28-clarifying-trust-relationships-for-agentic-systems) (Agentic AI Foundation)
- [Model Context Protocol specification](https://modelcontextprotocol.io/specification)
