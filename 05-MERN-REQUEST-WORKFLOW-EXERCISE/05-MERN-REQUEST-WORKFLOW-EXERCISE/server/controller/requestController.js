const requestService = require("../service/requestServices");

const send = (res, statusCode, message, data) => {
  const body = { success: true, message, data };
  if (Array.isArray(data)) body.count = data.length;
  res.status(statusCode).json(body);
};

const create = async (req, res) => {
  const data = await requestService.createDraft(req.body || {}, req.user);
  send(res, 201, "Draft created successfully", data);
};

const getMine = async (req, res) => {
  send(res, 200, "Requests fetched successfully", await requestService.listMine(req.user));
};

const getAll = async (req, res) => {
  send(res, 200, "Requests fetched successfully", await requestService.listAll());
};

const getOne = async (req, res) => {
  const data = await requestService.getOne(req.params.id, req.user);
  send(res, 200, "Request fetched successfully", data);
};

const edit = async (req, res) => {
  const data = await requestService.editDraft(req.params.id, req.body || {}, req.user);
  send(res, 200, "Draft updated successfully", data);
};

const submit = async (req, res) => {
  const data = await requestService.submitDraft(req.params.id, req.user);
  send(res, 200, "Request submitted successfully", data);
};

const discard = async (req, res) => {
  const data = await requestService.discardDraft(req.params.id, req.user);
  send(res, 200, "Draft discarded successfully", data);
};

const cancel = async (req, res) => {
  const data = await requestService.cancelRequest(req.params.id, req.user);
  send(res, 200, "Request cancelled successfully", data);
};

const decide = async (req, res) => {
  const data = await requestService.decideRequest(req.params.id, req.body || {}, req.user);
  const word = data.status === "APPROVED" ? "approved" : "rejected";
  send(res, 200, `Request ${word} successfully`, data);
};

module.exports = { create, getMine, getAll, getOne, edit, submit, discard, cancel, decide };
