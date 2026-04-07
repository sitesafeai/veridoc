import { cookies } from "next/headers";

const ADMIN_COOKIE = "veridoc_admin";

export async function isAdminRequest(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value ?? "";
  const expected = process.env.ADMIN_TOKEN?.trim() ?? "";
  return Boolean(expected && token && token === expected);
}

