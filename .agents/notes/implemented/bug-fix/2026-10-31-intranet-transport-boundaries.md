# Agent Note: Preserve intranet transport boundaries across v2.1.9

Status: implemented

English | [中文](2026-10-31-intranet-transport-boundaries.zh.md)

## Problem

The v2.1.9 transport and session changes introduce paths that can bypass the fork's central network policy. Node without a proxy, caller-owned fetch dispatchers, restricted Agent sessions, and native external links need independent checks.

## Decision

Install Node guards before migration and lifecycle startup. Apply the central allowlist to HTTP requests and each Undici dispatch, including redirects and caller-owned global fetch dispatchers. Initialize these guards even without a proxy. Compose restricted session policies with the allowlist and restore the central guard after disposal.

Route native external URL dispatch through one helper. The external-link flag remains independent of the network flag. Intranet tool installation does not probe the region or automatically choose public China mirrors. Explicit enterprise registry settings remain available.

## Alternatives considered

- Guarding only configured proxies leaves direct requests unprotected.
- Checking only the initial fetch URL allows redirects to escape the policy.
- Replacing restricted session policies with the central guard would widen existing restrictions.
- Proxy environment variables do not constrain arbitrary child-process or socket traffic.

## Consequences

The application policy is not an operating-system network sandbox. CLI, git, npm, Python, Agent subprocesses, custom transports, and raw sockets require verified enterprise egress controls. Optional model packages are not all bundled. An empty allowlist denies network access; administrators must provision local assets or explicitly authorize internal sources.

## Verification

- Regression — Network boundary regressions cover no-proxy Node requests, caller-owned fetch dispatchers, redirects, effective ports, Agent sessions, and media sessions.
- Regression — External dispatch regressions cover HTTP, editor links, and OS settings links with the independent disable flag.
- Regression — BinaryManager regressions preserve enterprise registries without public region-based fallback.
- Regression — Populated migration coverage exercises the released 2.0.9 baseline and preserves enterprise provider settings and conversation rows after reopening.

These source tests do not certify enterprise firewall configuration or packaged installation acceptance.
