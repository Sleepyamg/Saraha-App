import userModel from "./user.model.js";

export const findOne = async (model, filter = {}) => {
  const doc = await model.findOne(filter);
  return doc;
};

export const findById = async (model, id) => {
  const doc = await model.findById(id);
  return doc;
};

export const create = async (model, data = {}) => {
  const doc = await model.create(data);
  return doc;
};

export const findOneAndUpdate = async (model, filter = {}, data = {}) => {
  const doc = await model.findOneAndUpdate(data, filter, { new: true });
  return doc;
};
