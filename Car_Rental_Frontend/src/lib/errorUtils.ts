/**
 * Sanitize error messages for user display.
 *
 * Apollo GraphQL errors from our backend (AppError) contain safe,
 * human-readable messages. Other errors may contain stack traces,
 * internal paths, or system details that should NOT be exposed.
 *
 * This utility checks if the error originates from Apollo (graphQLErrors)
 * and returns the message. For all other errors, it returns a generic fallback.
 */

interface ApolloLikeError {
  graphQLErrors?: Array<{ message: string; extensions?: { code?: string; requestId?: string } }>;
  networkError?: Error | null;
  message?: string;
}

export interface ErrorMetadata {
  code?: string;
  requestId?: string;
}

export function getErrorMetadata(error: unknown): ErrorMetadata {
  const first = (error as ApolloLikeError | undefined)?.graphQLErrors?.[0];
  return {
    code: first?.extensions?.code,
    requestId: first?.extensions?.requestId,
  };
}

const STANDARD_MESSAGES: Record<string, string> = {
  UNAUTHENTICATED: 'Votre session a expiré. Veuillez vous reconnecter.',
  FORBIDDEN: 'Vous n’êtes pas autorisé à effectuer cette action.',
  RATE_LIMIT_EXCEEDED: 'Trop de tentatives. Veuillez réessayer dans quelques instants.',
  SERVICE_UNAVAILABLE: 'Ce service est temporairement indisponible. Veuillez réessayer plus tard.',
  INTERNAL_SERVER_ERROR: 'Une erreur inattendue est survenue. Veuillez réessayer.',
};

/**
 * Extract a user-safe error message.
 *
 * @param error    - The caught error object
 * @param fallback - A translated fallback string (e.g. t('errors.generic'))
 * @returns A safe string to display to the user
 */
export function getSafeErrorMessage(error: unknown, fallback: string): string {
  if (!error) return fallback;

  // Apollo GraphQL errors — messages come from our backend AppError (safe)
  const apolloErr = error as ApolloLikeError;
  if (apolloErr.graphQLErrors && apolloErr.graphQLErrors.length > 0) {
    const first = apolloErr.graphQLErrors[0];
    const standardMessage = first.extensions?.code
      ? STANDARD_MESSAGES[first.extensions.code]
      : undefined;
    return standardMessage || first.message || fallback;
  }

  // Network errors — don't expose internals
  if (apolloErr.networkError) {
    return fallback;
  }

  // Generic Error with a message — only show if it looks like a user-facing message
  // (no stack traces, no file paths, no "Cannot read property" etc.)
  if (error instanceof Error && error.message) {
    const msg = error.message;
    // Block messages that leak internals
    const unsafeKeywords = [
      'cannot read prop',
      'undefined is not',
      'is not a function',
      'unexpected token',
      'syntax error',
      'econnrefused',
      'etimedout',
      'node_modules',
      'webpack',
    ];
    const lowerMsg = msg.toLowerCase();
    const hasStackTrace = /at\s+\S+\s+\(/.test(msg);
    const hasFilePath = /\.\w+:\d+/.test(msg);
    if (unsafeKeywords.some((kw) => lowerMsg.includes(kw)) || hasStackTrace || hasFilePath) {
      return fallback;
    }
    return msg;
  }

  return fallback;
}
