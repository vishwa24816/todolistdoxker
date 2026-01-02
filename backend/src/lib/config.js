export const getEnv = (key, fallback) => {
    return process.env[key] || fallback;
};
export const JWT_SECRET = getEnv('JWT_SECRET', 'secret');
export const PORT = Number(getEnv('PORT', '8080'));
//# sourceMappingURL=config.js.map