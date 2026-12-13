"""B站/抖音收藏夹知识库.

Importing the package installs credential redaction (A10) on the global logging
record factory. It has to happen this early: a filter on a logger or handler only
covers what is already configured, while uvicorn, rq and httpx all attach their own
handlers and loggers after import. See app/redact.py.
"""
from .redact import install as _install_redaction

_install_redaction()
