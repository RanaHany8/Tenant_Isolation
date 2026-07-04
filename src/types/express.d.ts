import 'express-serve-static-core';

declare module 'express-serve-static-core' {
  interface Request {
    requestId?: string;
    user?: {
      id: string;
      sub: string;
      email: string;
      roles: string[];
      tenantId?: string;
    };
  }
}
