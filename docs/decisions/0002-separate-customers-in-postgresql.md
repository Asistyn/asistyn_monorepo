# 0002: Separate customers inside PostgreSQL

**Date:** 30 December 2026  
**Decided by:** Vansh, Bhadresh  
**Status:** Accepted

## Problem

One customer must never see another's data, even when our code has a mistake.

## Choice

One PostgreSQL database. Every business table has a `workspace_id` with forced row-level security. The API uses a limited role that cannot skip it.

## What we accept because of it

Every query runs inside a workspace. Large customers who need their own database get a private installation.
