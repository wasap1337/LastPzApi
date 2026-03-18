const s = require("../services/orderService");
exports.getAll = async (req, res, next) => { try { res.json(s.getAll()); } catch(e) { next(e); } };
exports.getById = async (req, res, next) => { try { res.json(s.getById(req.params.id)); } catch(e) { next(e); } };
exports.create = async (req, res, next) => { try { res.status(201).json(s.create(req.body)); } catch(e) { next(e); } };
exports.update = async (req, res, next) => { try { res.json(s.update(req.params.id, req.body)); } catch(e) { next(e); } };
exports.delete = async (req, res, next) => { try { s.delete(req.params.id); res.status(204).send(); } catch(e) { next(e); } };
exports.getStats = async (req, res, next) => { try { res.json(s.getStats()); } catch(e) { next(e); } };