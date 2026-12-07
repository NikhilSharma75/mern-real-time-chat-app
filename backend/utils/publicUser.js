// The only user fields that ever leave the server.
export const toPublicUser = (user) => ({
	_id: user._id,
	fullName: user.fullName,
	username: user.username,
});
