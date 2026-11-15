import { SetMetadata } from '@nestjs/common';

export const IS_OPTIONAL_AUTH_KEY = 'isOptionalAuth';

/**
 * Route works for anonymous callers, but when a valid Bearer token is sent
 * the JWT payload is still attached (`@CurrentUser()` returns it, otherwise undefined).
 */
export const OptionalAuth = () => SetMetadata(IS_OPTIONAL_AUTH_KEY, true);
