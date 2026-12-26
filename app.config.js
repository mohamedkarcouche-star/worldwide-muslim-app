// Complète app.json : adresse de base de la version web (ex. /worldwide-muslim-app sur GitHub Pages).
module.exports = ({ config }) => ({ ...config, experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE ?? '' } });
