import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
/** Restringe la ruta a los roles indicados, ej.: @Roles('admin', 'editor') */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);