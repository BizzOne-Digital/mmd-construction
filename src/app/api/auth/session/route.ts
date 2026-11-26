import { route, ok } from "@/lib/api";
import { getSessionUser } from "@/lib/session";

export const GET = route(async () => {
  const user = await getSessionUser();
  return ok({ user });
});
