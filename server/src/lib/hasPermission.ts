import { Permissions, PermissionState } from '@concordia/core/generated/enums';
import { SafeUser } from '../types/RequestWithUser.js';

export default function hasPermission(user: SafeUser, lookupPermission: Permissions) {
	return user.roles.some(role =>
		role.permissions.some(permission => permission.permission === lookupPermission && permission.state === PermissionState.ALLOW),
	);
}
