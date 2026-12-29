// Where each role lands after sign-in
export const homePath = (role) => ({ admin: '/admin', facility: '/facility' }[role] ?? '/home')
