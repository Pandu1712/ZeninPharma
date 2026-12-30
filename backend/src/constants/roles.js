export const ROLES = Object.freeze({
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  PRODUCT_MANAGER: 'PRODUCT_MANAGER',
  INVENTORY_MANAGER: 'INVENTORY_MANAGER',
  ORDER_MANAGER: 'ORDER_MANAGER',
  CUSTOMER_SUPPORT: 'CUSTOMER_SUPPORT',
  CUSTOMER: 'CUSTOMER',
});

export const ALL_ROLES = Object.values(ROLES);

export const STAFF_ROLES = Object.freeze([
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN,
  ROLES.PRODUCT_MANAGER,
  ROLES.INVENTORY_MANAGER,
  ROLES.ORDER_MANAGER,
  ROLES.CUSTOMER_SUPPORT,
]);

export const ROLE_PERMISSIONS = Object.freeze({
  [ROLES.SUPER_ADMIN]: ['*'],
  [ROLES.ADMIN]: [
    'users:read',
    'users:manage_staff',
    'users:manage_status',
    'products:manage',
    'inventory:manage',
    'orders:manage',
    'support:manage',
    'settings:read',
  ],
  [ROLES.PRODUCT_MANAGER]: ['products:manage', 'categories:manage'],
  [ROLES.INVENTORY_MANAGER]: ['inventory:manage', 'products:read'],
  [ROLES.ORDER_MANAGER]: ['orders:manage', 'shipments:manage'],
  [ROLES.CUSTOMER_SUPPORT]: ['orders:read', 'users:read', 'support:manage'],
  [ROLES.CUSTOMER]: ['profile:self', 'addresses:self', 'orders:self', 'cart:self'],
});

export function hasPermission(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes('*') || perms.includes(permission);
}
