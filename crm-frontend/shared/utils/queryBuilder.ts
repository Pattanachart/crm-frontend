/**
 * Utility to build query strings from search params objects.
 * Handles cleaning up empty values and formatting arrays.
 */
export function buildQueryString(params: Record<string, any>): Record<string, string> {
  const query: Record<string, string> = {};

  Object.entries(params).forEach(([key, value]) => {
    // Skip null, undefined, and empty strings
    if (value === null || value === undefined || value === '') return;

    // Format strings
    if (typeof value === 'string') {
      query[key] = value.trim();
    } 
    // Format numbers
    else if (typeof value === 'number') {
      query[key] = value.toString();
    }
    // Format booleans
    else if (typeof value === 'boolean') {
      query[key] = value.toString();
    }
    // Format arrays (e.g., tags=1&tags=2 or tags=1,2 depending on backend)
    else if (Array.isArray(value)) {
      if (value.length > 0) {
        query[key] = value.join(',');
      }
    }
  });

  return query;
}

/**
 * Common pagination helper
 */
export function getPaginationParams(page: number = 1, limit: number = 20) {
  return {
    page: page.toString(),
    limit: limit.toString(),
  };
}
