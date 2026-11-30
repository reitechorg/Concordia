import { Permissions } from '../../generated/enums';
import type { Role } from '@concordia/core/schema/roleSchema';

export const user: { roles: Role[] } = { roles: [] };

export function hasPermission(checkPerm: Permissions): boolean {
	return user.roles.some(role =>
		role.permissions.some(permission => permission.permission === checkPerm && permission.state === 'ALLOW'),
	);
}
