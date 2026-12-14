"""Load local environment settings without evaluating them as shell code."""

import os
import re
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured


_ENV_KEY = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")


def load_env_file(path: Path) -> None:
    """Load KEY=VALUE entries while preserving literal characters like '$'."""
    if not path.is_file():
        return

    for line_number, raw_line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = raw_line.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[len("export "):].lstrip()

        key, separator, raw_value = line.partition("=")
        key = key.strip()
        if not separator or not _ENV_KEY.fullmatch(key):
            raise ImproperlyConfigured(
                f"Invalid environment entry in {path.name} on line {line_number}; "
                "expected KEY=VALUE."
            )

        value = raw_value.strip()
        if value.startswith(("'", '"')):
            quote = value[0]
            closing_quote = None
            escaped = False
            for index, character in enumerate(value[1:], 1):
                if quote == '"' and character == "\\" and not escaped:
                    escaped = True
                    continue
                if character == quote and not escaped:
                    closing_quote = index
                    break
                escaped = False

            if closing_quote is None:
                raise ImproperlyConfigured(
                    f"Unclosed quoted value in {path.name} on line {line_number}."
                )

            trailing = value[closing_quote + 1:].strip()
            if trailing and not trailing.startswith("#"):
                raise ImproperlyConfigured(
                    f"Unexpected text after a quoted value in {path.name} "
                    f"on line {line_number}."
                )
            value = value[1:closing_quote]
            if quote == '"':
                value = value.replace('\\"', '"').replace("\\\\", "\\")
        else:
            value = re.split(r"\s+#", value, maxsplit=1)[0].rstrip()

        os.environ.setdefault(key, value)
