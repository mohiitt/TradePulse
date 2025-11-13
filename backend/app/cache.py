from time import monotonic
from typing import Dict, Tuple, Any, Optional

class TTLCache:
    def __init__(self, ttl_seconds: float = 15.0):
        self.ttl = ttl_seconds
        self._store: Dict[str, Tuple[float, Any]] = {}

    def get(self, key: str) -> Optional[Any]:
        entry = self._store.get(key)
        if not entry:
            return None
        ts, value = entry
        if monotonic() - ts > self.ttl:
            self._store.pop(key, None)
            return None
        return value

    def set(self, key: str, value: Any) -> None:
        self._store[key] = (monotonic(), value)
