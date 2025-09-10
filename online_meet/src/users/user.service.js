import userModel from "./user.model.js"

async function listUsers() {
  return await userModel.getAllUsers();
}

async function getUser(id) {
  return await userModel.getUserById(id);
}

export default { listUsers, getUser };