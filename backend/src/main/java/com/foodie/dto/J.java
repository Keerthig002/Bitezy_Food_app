package com.foodie.dto;

import java.util.LinkedHashMap;
import java.util.Map;

/** Null-safe map builder (Map.of rejects nulls). */
public final class J {
  private J() {}
  public static Map<String, Object> of(Object... kv) {
    Map<String, Object> m = new LinkedHashMap<>();
    for (int i = 0; i < kv.length; i += 2) m.put((String) kv[i], kv[i + 1]);
    return m;
  }
}
