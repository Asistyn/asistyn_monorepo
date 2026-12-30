# 0001: One repository with Nx

**Date:** 30 December 2026  
**Decided by:** Vansh, Bhadresh  
**Status:** Accepted

## Problem

Web, API, worker, admin and phone share the same rules. In separate repositories they would drift apart.

## Choice

One repository with pnpm and Nx. Every app and package has a tag, and `eslint.config.mjs` says which tag may use which. Only Nx's free, local parts are used.

## What we accept because of it

Everyone works in one place, so branches must stay small. Nx needs regular updates.
