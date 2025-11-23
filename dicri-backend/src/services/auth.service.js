import { getPool } from "../db.js";

export const loginUsuario = async (username) => {
  const pool = await getPool();

  const result = await pool
    .request()
    .input("Username", username)
    .execute("dicri.sp_UsuarioLogin");

  if (result.recordset.length === 0) {
    return null;
  }

  return result.recordset[0];
};

export const crearUsuario = async ({ nombre, rol, username, password }) => {
  const pool = await getPool();

  const result = await pool
    .request()
    .input("Nombre", nombre)
    .input("Rol", rol)
    .input("Username", username)
    .input("PasswordHash", password)
    .execute("dicri.sp_UsuarioCrear");

  return result.recordset[0];
};
